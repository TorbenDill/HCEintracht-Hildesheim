"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";

/** Spielerfoto mit Rückfall auf die Trikot-Karte, falls das Laden scheitert. */
export default function AvatarPhoto({
  src,
  alt,
  sizes,
  preload,
  fallback,
}: {
  src: string;
  alt: string;
  sizes: string;
  preload: boolean;
  fallback: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  return (
    // Ueber die Next-Bildoptimierung: passende Groesse, AVIF/WebP, eigene
    // Domain (keine Drittanbieter-Cookies von Wikimedia), langes Caching.
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      // Grosses Profilfoto ist das LCP-Element der Spielerseite.
      preload={preload}
      onError={() => setFailed(true)}
      className="object-cover object-top"
    />
  );
}
