import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address and password." }, { status: 400 });

  try {
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email.trim().toLowerCase() } });
    const now = new Date();
    if (user?.loginLockedUntil && user.loginLockedUntil > now) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }

    if (user?.loginLockedUntil && user.loginLockedUntil <= now) {
      await prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, loginLockedUntil: null },
      });
    }

    const passwordMatches = user ? await compare(parsed.data.password, user.passwordHash) : false;
    if (!user || !passwordMatches || user.status !== "ACTIVE") {
      if (user && user.status === "ACTIVE") {
        const updated = await prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: { increment: 1 } },
          select: { failedLoginAttempts: true },
        });
        if (updated.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
          await prisma.user.update({
            where: { id: user.id },
            data: { loginLockedUntil: new Date(Date.now() + LOCKOUT_DURATION_MS) },
          });
        }
      }
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    if (user.failedLoginAttempts > 0 || user.loginLockedUntil) {
      await prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, loginLockedUntil: null },
      });
    }
    await createSession({ id: user.id, email: user.email, name: user.name, role: user.role });
    return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    console.error("Sign-in request failed.", error);
    return NextResponse.json({ error: "Sign-in is temporarily unavailable." }, { status: 503 });
  }
}
