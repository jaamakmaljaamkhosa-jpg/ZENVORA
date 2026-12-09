"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CartLine } from "@/types/marketplace";

type Address = {
  id: string;
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postalCode: string | null;
  country: string;
  phone: string | null;
  isDefault: boolean;
};

export function CheckoutForm({ items }: { items: CartLine[] }) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadAddresses() {
    const response = await fetch("/api/addresses");
    const result = await response.json() as { addresses?: Address[]; error?: string };
    if (response.status === 401) {
      setSignedIn(false);
      return;
    }
    if (!response.ok) throw new Error(result.error ?? "Could not load saved addresses.");
    setSignedIn(true);
    setAddresses(result.addresses ?? []);
    setSelectedAddress((current) => current || result.addresses?.find((address) => address.isDefault)?.id || result.addresses?.[0]?.id || "");
  }

  useEffect(() => {
    let active = true;
    fetch("/api/addresses")
      .then(async (response) => {
        const result = await response.json() as { addresses?: Address[]; error?: string };
        if (response.status === 401) return { signedIn: false as const };
        if (!response.ok) throw new Error(result.error ?? "Could not load saved addresses.");
        return { signedIn: true as const, addresses: result.addresses ?? [] };
      })
      .then((result) => {
        if (!active) return;
        if (!result.signedIn) {
          setSignedIn(false);
          return;
        }
        setSignedIn(true);
        setAddresses(result.addresses);
        setSelectedAddress(result.addresses.find((address) => address.isDefault)?.id ?? result.addresses[0]?.id ?? "");
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : "Could not load saved addresses.");
      });
    return () => { active = false; };
  }, []);

  async function saveAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setMessage("");
    const form = new FormData(formElement);
    const payload = { ...Object.fromEntries(form.entries()), isDefault: form.get("isDefault") === "on" };
    try {
      const response = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { address?: Address; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Address could not be saved.");
      await loadAddresses();
      if (result.address) setSelectedAddress(result.address.id);
      setShowAddressForm(false);
      formElement.reset();
      setMessage("Shipping address saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Address could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function validateCheckout() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddress,
          items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        }),
      });
      const result = await response.json() as { error?: string };
      setMessage(result.error ?? (response.ok ? "Checkout details validated." : "Checkout could not be validated."));
    } catch {
      setMessage("Checkout could not be validated. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="mt-6 border-t border-stone-100 pt-5">
    <h3 className="font-semibold">Shipping address</h3>
    {signedIn === false ? <p className="mt-3 text-sm text-stone-500">Sign in to save an address and validate checkout. <Link className="font-semibold text-forest underline" href="/auth/sign-in">Sign in</Link></p> : <>
      {addresses.length > 0 && <select aria-label="Shipping address" value={selectedAddress} onChange={(event) => setSelectedAddress(event.target.value)} className="form-input mt-3">
        {addresses.map((address) => <option key={address.id} value={address.id}>{address.fullName} · {address.line1}, {address.city}, {address.country}</option>)}
      </select>}
      <button type="button" onClick={() => setShowAddressForm(!showAddressForm)} className="mt-3 text-xs font-semibold text-forest underline">
        {showAddressForm ? "Cancel" : addresses.length ? "Add another address" : "Add a shipping address"}
      </button>
      {showAddressForm && <form onSubmit={saveAddress} className="mt-4 space-y-3">
        <input name="fullName" required minLength={2} maxLength={120} placeholder="Full name" autoComplete="name" className="form-input" />
        <input name="line1" required minLength={3} maxLength={200} placeholder="Address line 1" autoComplete="address-line1" className="form-input" />
        <input name="line2" maxLength={200} placeholder="Address line 2 (optional)" autoComplete="address-line2" className="form-input" />
        <div className="grid grid-cols-2 gap-2">
          <input name="city" required minLength={2} maxLength={100} placeholder="City" autoComplete="address-level2" className="form-input" />
          <input name="region" maxLength={100} placeholder="State / region" autoComplete="address-level1" className="form-input" />
          <input name="postalCode" maxLength={30} placeholder="Postal code" autoComplete="postal-code" className="form-input" />
          <input name="country" required minLength={2} maxLength={100} placeholder="Country" autoComplete="country-name" className="form-input" />
        </div>
        <input name="phone" type="tel" maxLength={40} placeholder="Phone (optional)" autoComplete="tel" className="form-input" />
        <label className="flex items-center gap-2 text-xs text-stone-600"><input name="isDefault" type="checkbox" /> Make this my default address</label>
        <button disabled={busy} className="w-full rounded-full border border-stone-200 px-4 py-2.5 text-sm font-semibold disabled:opacity-60">{busy ? "Saving..." : "Save address"}</button>
      </form>}
      {signedIn && <button type="button" onClick={validateCheckout} disabled={busy || !selectedAddress || !items.length} className="mt-4 w-full rounded-full bg-forest px-5 py-3.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
        {busy ? "Checking..." : "Validate checkout"}
      </button>}
    </>}
    {message && <p role="status" className="mt-3 text-xs leading-5 text-stone-600">{message}</p>}
    <p className="mt-3 text-xs leading-5 text-stone-400">Payment processing is not connected. Validation never creates an order or takes payment.</p>
  </section>;
}
