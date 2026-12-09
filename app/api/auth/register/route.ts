import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/session";
import { registrationSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = registrationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid name, email and password of at least 10 characters." }, { status: 400 });
  const email = parsed.data.email.trim().toLowerCase();

  try {
    const user = await prisma.user.create({
      data: { name: parsed.data.name, email, passwordHash: await hash(parsed.data.password, 12) },
      select: { id: true, email: true, name: true, role: true },
    });
    await createSession(user);
    return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    console.error("Account registration failed.", error);
    return NextResponse.json({ error: "Account registration is temporarily unavailable." }, { status: 503 });
  }
}
