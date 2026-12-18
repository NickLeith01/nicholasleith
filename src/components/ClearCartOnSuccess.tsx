"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";

/** Clears the bag after a paid checkout once storage has hydrated. */
export function ClearCartOnSuccess() {
  const { clear, hydrated } = useCart();

  useEffect(() => {
    if (!hydrated) return;
    clear();
  }, [clear, hydrated]);

  return null;
}
