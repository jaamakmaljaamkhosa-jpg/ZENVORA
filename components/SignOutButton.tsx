"use client";

import { useRouter } from "next/navigation";

export function SignOutButton() {
  const router = useRouter();
  async function signOut() {
    await fetch("/api/auth/sign-out", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  return <button onClick={signOut} className="text-sm font-semibold text-stone-500 underline underline-offset-4 hover:text-forest">Sign out</button>;
}
