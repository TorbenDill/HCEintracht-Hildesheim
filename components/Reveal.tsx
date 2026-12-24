import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Sanftes Aufsteigen beim Scrollen, rein per CSS (Klasse „reveal“ in
 * globals.css). Kein JavaScript: Der Inhalt ist immer sichtbar, auch wenn
 * Skripte fehlen, und Browser ohne Scroll-Animationen zeigen ihn einfach still.
 */
export default function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("reveal", className)}>{children}</div>;
}
