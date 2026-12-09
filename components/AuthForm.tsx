"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AuthForm({ mode }: { mode: "sign-in" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch(`/api/auth/${isRegister ? "register" : "sign-in"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Unable to complete your request.");
      router.push("/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {isRegister && <label className="block text-sm font-medium">Your name<input required minLength={2} maxLength={80} name="name" autoComplete="name" className="form-input" /></label>}
      <label className="block text-sm font-medium">Email address<input required type="email" name="email" autoComplete="email" className="form-input" /></label>
      <label className="block text-sm font-medium">Password<input required type="password" minLength={isRegister ? 10 : 1} maxLength={128} name="password" autoComplete={isRegister ? "new-password" : "current-password"} className="form-input" />{isRegister && <span className="mt-1 block text-xs font-normal text-stone-500">Use at least 10 characters.</span>}</label>
      {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      <button disabled={busy} className="w-full rounded-full bg-forest px-5 py-3.5 text-sm font-bold text-white transition hover:bg-ink disabled:opacity-60">{busy ? "Please wait..." : isRegister ? "Create your account" : "Sign in"}</button>
      <p className="text-center text-sm text-stone-600">{isRegister ? "Already have an account?" : "New to Zenvora?"} <Link className="font-semibold text-forest underline underline-offset-4" href={isRegister ? "/auth/sign-in" : "/auth/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
    </form>
  );
}
