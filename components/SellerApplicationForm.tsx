"use client";

import { useState } from "react";

export function SellerApplicationForm({ countries }: { countries: { code: string; name: string }[] }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const response = await fetch("/api/seller/apply", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
      });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error ?? "Application could not be submitted.");
      setMessage(result.message ?? "Application submitted for review.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }
  return <><h2 className="text-xl font-semibold">Apply to become a seller</h2><p className="mt-2 text-sm text-stone-500">Tell us the basics about your independent shop. Applications are reviewed before access is granted.</p><form onSubmit={submit} className="mt-6 space-y-4">
    <label className="block text-sm font-medium">Shop name<input required minLength={2} maxLength={100} name="shopName" className="form-input" /></label>
    <label className="block text-sm font-medium">Country<select required name="country" className="form-input"><option value="">Choose a country</option>{countries.map((country) => <option key={country.code} value={country.name}>{country.name}</option>)}</select></label>
    <label className="block text-sm font-medium">Tell us about your shop<textarea required minLength={30} maxLength={2000} name="description" rows={4} className="form-input" /></label>
    {message && <p role="status" className="text-sm text-forest">{message}</p>}
    <button disabled={busy} className="rounded-full bg-forest px-6 py-3 text-sm font-bold text-white disabled:opacity-60">{busy ? "Submitting..." : "Submit for review"}</button>
  </form></>;
}
