"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./RevealOnScroll.module.css";

export function RevealOnScroll({
  children,
  className = "",
  variant = "text",
}: {
  children: ReactNode;
  className?: string;
  variant?: "text" | "image";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -4% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${styles.reveal} ${styles[variant]} ${visible ? styles.visible : ""} ${className}`}
    >
      {children}
    </div>
  );
}
