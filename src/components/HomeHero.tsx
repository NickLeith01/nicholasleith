"use client";

import { useEffect, useRef, useState } from "react";
import { ARTIST } from "@/data/catalog";
import styles from "@/app/home.module.css";

export function HomeHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const revealed = useRef(false);
  const [titleIn, setTitleIn] = useState(false);
  const [videoIn, setVideoIn] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setTitleIn(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reveal = () => {
      if (revealed.current) return;
      revealed.current = true;
      setVideoIn(true);
      void video.play().catch(() => {
        /* autoplay can be blocked; still show the frame */
      });
    };

    if (video.readyState >= 2) {
      reveal();
      return;
    }

    video.addEventListener("canplay", reveal, { once: true });
    video.addEventListener("loadeddata", reveal, { once: true });
    video.addEventListener("error", reveal, { once: true });

    return () => {
      video.removeEventListener("canplay", reveal);
      video.removeEventListener("loadeddata", reveal);
      video.removeEventListener("error", reveal);
    };
  }, []);

  return (
    <section className={styles.hero}>
      <div className={styles.heroMedia}>
        <video
          ref={videoRef}
          className={videoIn ? styles.heroVideoReady : undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="Nicholas Leith header animation"
        >
          <source src="/art/hero-loop.mp4" type="video/mp4" />
        </video>
      </div>
      <h1
        className={`${styles.heroTitle} ${titleIn ? styles.heroTitleReady : ""}`}
      >
        {ARTIST.brandMark}
      </h1>
      <a
        className={`${styles.scrollCue} ${titleIn ? styles.scrollCueReady : ""}`}
        href="#selected"
      >
        <span aria-hidden>▾</span> View selected works
      </a>
    </section>
  );
}
