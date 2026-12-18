"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ImgHTMLAttributes,
  type SyntheticEvent,
} from "react";
import styles from "./FadeImage.module.css";

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  /** Skip the fade (e.g. decorative underlays that must stay invisible until hover). */
  instant?: boolean;
  /** Marks a route hero so page transitions wait for it before fading in. */
  pageHero?: boolean;
};

export function FadeImage({
  className = "",
  instant = false,
  pageHero = false,
  onLoad,
  src,
  ...props
}: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    const node = ref.current;
    if (node?.complete && node.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  const handleLoad = useCallback(
    (event: SyntheticEvent<HTMLImageElement>) => {
      setLoaded(true);
      onLoad?.(event);
    },
    [onLoad],
  );

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      ref={ref}
      src={src}
      loading={pageHero ? "eager" : props.loading ?? "lazy"}
      decoding="async"
      fetchPriority={pageHero ? "high" : props.fetchPriority}
      data-page-hero={pageHero ? "" : undefined}
      className={`${instant ? "" : styles.img} ${!instant && loaded ? styles.loaded : ""} ${className}`}
      onLoad={handleLoad}
    />
  );
}
