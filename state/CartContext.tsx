
import React, { createContext, useContext, useMemo, useState } from "react";

export type PaymentMethod = 'cash' | 'tokens' | 'tickets';

export type CartItem = {
  id: string;
  title: string;
  priceUsd: number;
  qty: number;
  tickets: number;
  multiplier: string; 
  image?: string;
  variant?: string;
  paymentMethod: PaymentMethod;
  costValue: number; // Value in the specific currency (USD, Tokens, or Tickets)
};

type CartCtx = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  removeItem: (id: string, paymentMethod: PaymentMethod) => void;
  setQty: (id: string, paymentMethod: PaymentMethod, qty: number) => void;
  clearCart: () => void;
  count: number;
  totalCash: number;
  totalTokens: number;
  totalTickets: number;
};

const CartContext = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem: CartCtx["addItem"] = (item, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((x) => x.id === item.id && x.paymentMethod === item.paymentMethod);
      if (existing) {
        return prev.map((x) =>
          x.id === item.id && x.paymentMethod === item.paymentMethod ? { ...x, qty: x.qty + qty } : x
        );
      }
      return [...prev, { ...item, qty }];
    });
  };

  const removeItem = (id: string, paymentMethod: PaymentMethod) => 
    setItems((prev) => prev.filter((x) => !(x.id === id && x.paymentMethod === paymentMethod)));
  
  const setQty = (id: string, paymentMethod: PaymentMethod, qty: number) =>
    setItems((prev) => prev.map((x) => (x.id === id && x.paymentMethod === paymentMethod ? { ...x, qty: Math.max(1, qty) } : x)));

  const clearCart = () => setItems([]);

  const count = items.reduce((sum, x) => sum + x.qty, 0);
  
  const totalCash = items.filter(i => i.paymentMethod === 'cash').reduce((sum, x) => sum + (x.priceUsd * x.qty), 0);
  const totalTokens = items.filter(i => i.paymentMethod === 'tokens').reduce((sum, x) => sum + (x.costValue * x.qty), 0);
  const totalTickets = items.filter(i => i.paymentMethod === 'tickets').reduce((sum, x) => sum + (x.costValue * x.qty), 0);

  const value = useMemo(() => ({ 
    items, addItem, removeItem, setQty, clearCart, count, totalCash, totalTokens, totalTickets 
  }), [items, count, totalCash, totalTokens, totalTickets]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
