"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AnkerLink from "@/components/AnkerLink";
import HeaderSearch from "@/components/HeaderSearch";
import { useWatchlist } from "@/lib/useWatchlist";
import { cn } from "@/lib/utils";

const NAV = [
  // Direkt zum Board: Es beginnt erst weit unter dem Seitenanfang (das Logo führt dorthin).
  { href: "/#board", label: "Big Board" },
  { href: "/mock-draft", label: "Mock Draft" },
  { href: "/simulator", label: "Simulator" },
  { href: "/mein-board", label: "Mein Board" },
  { href: "/positionen", label: "Positionen" },
  { href: "/teams", label: "Teams" },
  { href: "/deutsche-prospects", label: "Deutsche" },
  { href: "/europa-talente", label: "Für Europa" },
  { href: "/lexikon", label: "Lexikon" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/#board") return pathname === "/";
  const base = href.replace(/s$/, "");
  return pathname === href || pathname.startsWith(`${href}/`) || pathname.startsWith(`${base}/`);
}

/** Jahr und Stand kommen vom Server, damit board-meta.json nicht ins Bundle wandert. */
export default function SiteHeader({ draftYear, stand }: { draftYear: number; stand: string }) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState<"menue" | "suche" | null>(null);
  const schalte = (was: "menue" | "suche") => setOpen((o) => (o === was ? null : was));
  const { list, ready } = useWatchlist();

  // Menü bei Seitenwechsel schließen (State-Anpassung beim Rendern statt
  // in einem Effekt, vgl. react.dev "Adjusting state when a prop changes").
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(null);
  }
  // Escape schließt Menü und Suchleiste.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Der Fokus soll nicht mit dem Suchfeld verschwinden.
      if (document.activeElement?.id === "suche-mobil") document.getElementById("suche-knopf")?.focus();
      setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const watchCount = ready ? list.length : 0;

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-background"
      >
        Zum Inhalt springen
      </a>
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 sm:gap-4 sm:px-6 xl:gap-2 2xl:gap-4">
        {/* Das Logo schrumpft nie (sonst wurde es neben der Navigation gekuerzt).
            Damit der Header auf schmalen Geraeten nicht ueber den Rand ragt,
            zeigt die Unterzeile das Datum nur dort, wo Platz ist: ab sm, und
            nicht neben der vollen Navigation (xl+). */}
        <Link href="/" className="shrink-0" title="Zur Startseite">
          <span className="block whitespace-nowrap font-display text-base font-semibold uppercase leading-tight tracking-wide text-foreground sm:text-lg">
            NFL Draft <span className="text-primary">Board {draftYear}</span>
          </span>
          <span className="block whitespace-nowrap text-[9px] uppercase tracking-[0.25em] text-muted">
            Forstner Scouting
            <span className="hidden sm:inline xl:hidden"> · Stand {stand}</span>
          </span>
        </Link>

        <nav aria-label="Hauptnavigation" className="ml-1 hidden items-center gap-0.5 xl:flex">
          {NAV.map((n) => (
            <AnkerLink
              key={n.href}
              href={n.href}
              aria-current={isActive(pathname, n.href) ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-full px-1.5 py-1.5 text-[11px] font-bold uppercase transition-colors 2xl:px-2 2xl:tracking-wider",
                isActive(pathname, n.href)
                  ? "bg-primary text-background"
                  : "text-muted hover:bg-surface hover:text-primary"
              )}
            >
              {n.label}
            </AnkerLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <div className="hidden w-56 md:block xl:w-36 2xl:w-64"><HeaderSearch key={pathname} id="suche-desktop" /></div>

        <button
          id="suche-knopf"
          type="button"
          onClick={() => schalte("suche")}
          aria-expanded={open === "suche"}
          aria-controls="mobile-suche"
          aria-label={open === "suche" ? "Suche schließen" : "Suche öffnen"}
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-border text-foreground md:hidden"
        >
          <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {open === "suche" ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16M21 21l-4.35-4.35" />}
          </svg>
        </button>

        <Link
          href="/merkliste"
          className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-primary hover:text-primary"
          aria-label={`Merkliste${watchCount ? ` (${watchCount} Spieler)` : ""}`}
        >
          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 17.3l-6.2 3.7 1.6-7L2 9.3l7.1-.6L12 2l2.9 6.7 7.1.6-5.4 4.7 1.6 7z" />
          </svg>
          {watchCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-black text-background">
              {watchCount}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={() => schalte("menue")}
          aria-expanded={open === "menue"}
          aria-controls="mobile-menu"
          aria-label={open === "menue" ? "Menü schließen" : "Menü öffnen"}
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-border text-foreground xl:hidden"
        >
          <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {open === "menue" ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        </div>
      </div>

      {open === "suche" && (
        <div id="mobile-suche" className="border-t border-border bg-background px-4 py-3 sm:px-6 md:hidden">
          <HeaderSearch id="suche-mobil" autoFocus />
        </div>
      )}

      {open === "menue" && (
        <div id="mobile-menu" className="border-t border-border bg-background xl:hidden">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
            <nav aria-label="Hauptnavigation mobil" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {NAV.map((n) => (
                <AnkerLink
                  key={n.href}
                  href={n.href}
                  onClick={() => setOpen(null)}
                  aria-current={isActive(pathname, n.href) ? "page" : undefined}
                  className={cn(
                    "rounded-xl border px-4 py-3 text-sm font-bold transition-colors",
                    isActive(pathname, n.href)
                      ? "border-primary bg-primary-glow text-primary-dark"
                      : "border-border bg-surface text-foreground hover:border-primary/50"
                  )}
                >
                  {n.label}
                </AnkerLink>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
