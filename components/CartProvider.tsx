"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { addToCart, getCartSnapshot, getServerCartSnapshot, removeFromCart, setCartQuantity, subscribeCart } from "@/lib/cart-store";
import type { CartLine, Product } from "@/types/marketplace";

type CartContextValue = {
  items: CartLine[];
  count: number;
  subtotal: number;
  add: (product: Product) => void;
  remove: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);

  const value = useMemo<CartContextValue>(() => ({
    items,
    count: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.product.price * item.quantity, 0),
    add: addToCart,
    remove: removeFromCart,
    setQuantity: setCartQuantity,
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
