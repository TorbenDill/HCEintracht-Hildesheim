"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AvatarView from "@/components/AvatarView";
import { cn } from "@/lib/utils";

type SearchIndex = typeof import("@/lib/search-index");

/**
 * Spielersuche der Kopfzeile. Der Index wird erst geladen, wenn das Feld den
 * Fokus bekommt. Bedienung nach dem ARIA-Muster „Combobox mit Liste“:
 * Pfeiltasten wählen, Enter öffnet das Profil, Escape schließt.
 */
export default function HeaderSearch({ id, autoFocus }: { id: string; autoFocus?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [active, setActive] = useState(-1);
  const [closed, setClosed] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    import("@/lib/search-index").then(setIndex, () => undefined);
  }, []);

  // Klick außerhalb schließt die Trefferliste.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setClosed(true);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const trimmed = query.trim();
  const results = index && trimmed ? index.searchPlayers(trimmed) : [];
  const searched = Boolean(index) && trimmed.length >= 2;
  const open = !closed && (results.length > 0 || searched);
  const listId = `${id}-treffer`;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setClosed(true);
      setActive(-1);
      return;
    }
    if (!results.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setClosed(false);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (a === -1 && step === -1 ? results.length - 1 : (a + step + results.length) % results.length));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      router.push(`/player/${results[active === -1 ? 0 : active].slug}`);
      setClosed(true);
    }
  };

  return (
    <div
      ref={boxRef}
      className="relative w-full"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setClosed(true);
      }}
    >
      <input
        id={id}
        type="search"
        autoFocus={autoFocus}
        value={query}
        onFocus={() => {
          load();
          setClosed(false);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(-1);
          setClosed(false);
        }}
        onKeyDown={onKeyDown}
        placeholder="Spieler suchen"
        aria-label="Spieler, College oder Position suchen"
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 && results[active] ? `${id}-${results[active].slug}` : undefined}
        autoComplete="off"
        enterKeyHint="go"
        className="w-full rounded-full border border-border bg-background py-2 pl-9 pr-2 text-base text-foreground placeholder-muted transition-colors focus:border-primary focus:outline-none md:text-sm xl:text-xs 2xl:text-sm"
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
      <span className="sr-only" role="status" aria-live="polite">
        {searched ? `${results.length} Treffer` : ""}
      </span>
      <div
        className={cn(
          "absolute left-0 right-0 top-full z-50 mt-1 min-w-64 overflow-hidden rounded-xl border border-border bg-surface shadow-2xl",
          !open && "hidden"
        )}
      >
        <div id={listId} role="listbox" aria-label="Treffer" className="max-h-96 overflow-y-auto">
          {results.map((p, i) => (
            <Link
              key={p.slug}
              id={`${id}-${p.slug}`}
              role="option"
              aria-selected={i === active}
              tabIndex={-1}
              href={`/player/${p.slug}`}
              onClick={() => setClosed(true)}
              className={cn(
                "flex items-center gap-3 border-b border-border px-4 py-2.5 last:border-0 hover:bg-surface-light",
                i === active && "bg-surface-light"
              )}
            >
              <span className="relative h-8 w-8 flex-shrink-0 overflow-hidden rounded-full border border-border">
                <AvatarView name={p.name} size="sm" data={p.avatar} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-foreground">{p.name}</span>
                <span className="block truncate text-[11px] text-muted">
                  {p.position} · {p.college}
                </span>
              </span>
              {p.ranking_overall != null && (
                <span className="font-mono text-xs font-bold text-primary-dark">#{p.ranking_overall}</span>
              )}
            </Link>
          ))}
        </div>
        {searched && results.length === 0 && (
          <p className="px-4 py-3 text-sm text-muted">Kein Spieler gefunden.</p>
        )}
      </div>
    </div>
  );
}
