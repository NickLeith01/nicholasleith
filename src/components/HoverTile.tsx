"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./HoverTile.module.css";

type Props = {
  href: string;
  image: string;
  imageHover: string;
  title: string;
  lines: string[];
  sold?: boolean;
};

export function HoverTile({ href, image, imageHover, title, lines, sold }: Props) {
  const primaryRef = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);
  /** Defer room/hover shots until needed — grids were downloading 2× every tile. */
  const [hoverSrc, setHoverSrc] = useState<string | undefined>(undefined);
  const [hoverReady, setHoverReady] = useState(false);
  const hoverRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setReady(false);
    setHoverSrc(undefined);
    setHoverReady(false);
    const node = primaryRef.current;
    if (node?.complete && node.naturalWidth > 0) {
      setReady(true);
    }
  }, [image, imageHover]);

  useEffect(() => {
    const node = hoverRef.current;
    if (node?.complete && node.naturalWidth > 0) {
      setHoverReady(true);
    }
  }, [hoverSrc]);

  function ensureHover() {
    setHoverSrc((current) => current ?? imageHover);
  }

  return (
    <Link
      href={href}
      className={styles.tile}
      onMouseEnter={ensureHover}
      onFocus={ensureHover}
      onTouchStart={ensureHover}
    >
      <div className={`${styles.frame} ${ready ? styles.ready : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={primaryRef}
          className={styles.primary}
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setReady(true)}
        />
        {hoverSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={hoverRef}
            className={`${styles.secondary} ${hoverReady ? styles.secondaryReady : ""}`}
            src={hoverSrc}
            alt=""
            decoding="async"
            onLoad={() => setHoverReady(true)}
          />
        ) : null}
      </div>
      <div className={`${styles.meta} ${ready ? styles.metaReady : ""}`}>
        <h3 className={styles.title}>{title}</h3>
        <hr className={styles.rule} />
        {lines.map((line, index) => (
          <p key={`${index}-${line}`} className={styles.detail}>
            {line}
          </p>
        ))}
        {sold && (
          <p className={styles.soldRow}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.soldDot} src="/art/sold-dot.png" alt="" />
            <strong>SOLD</strong>
          </p>
        )}
      </div>
    </Link>
  );
}
