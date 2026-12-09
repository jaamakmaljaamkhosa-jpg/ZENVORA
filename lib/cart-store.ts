"use client";

import type { CartLine, Product } from "@/types/marketplace";

let items: CartLine[] = [];
let initialized = false;
const listeners = new Set<() => void>();
const EMPTY_CART: CartLine[] = [];

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<CartLine>;
  return typeof candidate.quantity === "number"
    && Number.isInteger(candidate.quantity)
    && candidate.quantity > 0
    && candidate.quantity <= 99
    && !!candidate.product
    && typeof candidate.product.id === "string"
    && typeof candidate.product.price === "number"
    && typeof candidate.product.name === "string";
}

function notify() {
  for (const listener of listeners) listener();
}

function initializeFromStorage() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    const saved = window.localStorage.getItem("zenvora-cart");
    const parsed: unknown = saved ? JSON.parse(saved) : [];
    if (Array.isArray(parsed)) items = parsed.filter(isCartLine);
  } catch {
    window.localStorage.removeItem("zenvora-cart");
  }
  notify();
}

export function subscribeCart(listener: () => void) {
  listeners.add(listener);
  initializeFromStorage();
  return () => listeners.delete(listener);
}

export function getCartSnapshot() {
  return items;
}

export function getServerCartSnapshot() {
  return EMPTY_CART;
}

function updateItems(updater: (current: CartLine[]) => CartLine[]) {
  initializeFromStorage();
  items = updater(items);
  if (typeof window !== "undefined") window.localStorage.setItem("zenvora-cart", JSON.stringify(items));
  notify();
}

export function addToCart(product: Product) {
  if (product.inventory === 0) return;
  updateItems((current) => {
    const existing = current.find((item) => item.product.id === product.id);
    return existing
      ? current.map((item) => item.product.id === product.id ? { ...item, product, quantity: Math.min(item.quantity + 1, 99, product.inventory ?? 99) } : item)
      : [...current, { product, quantity: 1 }];
  });
}

export function removeFromCart(productId: string) {
  updateItems((current) => current.filter((item) => item.product.id !== productId));
}

export function setCartQuantity(productId: string, quantity: number) {
  updateItems((current) => quantity < 1
    ? current.filter((item) => item.product.id !== productId)
    : current.flatMap((item) => {
      if (item.product.id !== productId) return [item];
      if (item.product.inventory === 0) return [];
      return [{ ...item, quantity: Math.min(quantity, 99, item.product.inventory ?? 99) }];
    }));
}
