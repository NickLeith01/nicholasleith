"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { isAllowedCartImage } from "@/data/catalog";

export type CartLine = {
  productSlug: string;
  title: string;
  image: string;
  unitPriceGBP: number;
  quantity: number;
  kind: "original" | "print";
  optionId?: string;
  optionLabel?: string;
};

type CartContextValue = {
  lines: CartLine[];
  addLine: (line: Omit<CartLine, "quantity"> & { quantity?: number }) => void;
  removeLine: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  hydrated: boolean;
  itemCount: number;
  subtotalGBP: number;
  lineKey: (line: Pick<CartLine, "productSlug" | "optionId">) => string;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "nicholas-leith-cart-v1";

function lineKey(line: Pick<CartLine, "productSlug" | "optionId">) {
  return `${line.productSlug}::${line.optionId ?? "default"}`;
}

function sanitizeLines(lines: CartLine[]): CartLine[] {
  return lines
    .filter((l) => isAllowedCartImage(l.image))
    .map((l) => ({
      ...l,
      quantity: Math.max(1, Math.min(20, Number(l.quantity) || 1)),
      unitPriceGBP: Number(l.unitPriceGBP) || 0,
    }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Never restore a paid cart onto the thank-you page.
    const onSuccess =
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/checkout/success");
    if (onSuccess) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      setLines([]);
      setHydrated(true);
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) setLines(sanitizeLines(parsed as CartLine[]));
      }
    } catch {
      /* ignore corrupt cart data */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/checkout/success")
    ) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const addLine = useCallback(
    (incoming: Omit<CartLine, "quantity"> & { quantity?: number }) => {
      if (!isAllowedCartImage(incoming.image)) return;
      const qty = incoming.quantity ?? 1;
      setLines((prev) => {
        if (incoming.kind === "original") {
          const without = prev.filter((l) => l.productSlug !== incoming.productSlug);
          return [...without, { ...incoming, quantity: 1 }];
        }
        const key = lineKey(incoming);
        const existing = prev.find((l) => lineKey(l) === key);
        if (existing) {
          return prev.map((l) =>
            lineKey(l) === key ? { ...l, quantity: Math.min(20, l.quantity + qty) } : l,
          );
        }
        return [...prev, { ...incoming, quantity: qty }];
      });
    },
    [],
  );

  const removeLine = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => lineKey(l) !== key));
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setLines((prev) =>
      prev
        .map((l) =>
          lineKey(l) === key
            ? { ...l, quantity: Math.max(0, Math.min(20, quantity)) }
            : l,
        )
        .filter((l) => l.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => {
    setLines([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const itemCount = useMemo(
    () => lines.reduce((n, l) => n + l.quantity, 0),
    [lines],
  );
  const subtotalGBP = useMemo(
    () => lines.reduce((n, l) => n + l.unitPriceGBP * l.quantity, 0),
    [lines],
  );

  const value = useMemo(
    () => ({
      lines,
      addLine,
      removeLine,
      updateQuantity,
      clear,
      hydrated,
      itemCount,
      subtotalGBP,
      lineKey,
    }),
    [
      lines,
      addLine,
      removeLine,
      updateQuantity,
      clear,
      hydrated,
      itemCount,
      subtotalGBP,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
