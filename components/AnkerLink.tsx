"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * Link, der auch beim zweiten Klick zum Abschnitt springt: Steht der Anker schon
 * in der Adresse, scrollt der Router nicht mehr. Das übernimmt dann der Klick.
 */
export default function AnkerLink({ onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        const { pathname, hash } = new URL(rest.href, window.location.href);
        if (!hash || hash !== window.location.hash || pathname !== window.location.pathname) return;
        // Nächster Frame: Ein offenes Menü ist dann schon zugeklappt.
        requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
      }}
    />
  );
}
