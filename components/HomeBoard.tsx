"use client";

import { useMemo } from "react";
import VerticalBoard, { POSITION_ORDER } from "@/components/VerticalBoard";
import HorizontalBoard from "@/components/HorizontalBoard";
import type { BoardRow } from "@/lib/board-rows";
import type { BoardView } from "@/lib/board-filter";
import { useBoardFilter } from "@/lib/useBoardFilter";
import { cn } from "@/lib/utils";

/** Board mit Umschalter Rangliste / Positions-Matrix; der Stand steht in der Adresse. */
export default function HomeBoard({ rows }: { rows: BoardRow[] }) {
  const positions = useMemo(() => {
    const present = new Set(rows.map((r) => r.position));
    return [
      ...POSITION_ORDER.filter((p) => present.has(p)),
      ...[...present].filter((p) => !POSITION_ORDER.includes(p)),
    ];
  }, [rows]);
  const { view, filter, setze } = useBoardFilter(positions);
  const board = { rows, positions, filter, onFilter: (f: string) => setze({ filter: f }) };
  const btn = (v: BoardView, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      onClick={() => setze({ view: v })}
      aria-pressed={view === v}
      className={cn(
        "flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all sm:px-6 sm:py-3 sm:text-sm",
        view === v
          ? "bg-primary text-background glow-primary"
          : "border border-border bg-surface text-muted hover:border-primary hover:text-primary"
      )}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-2 sm:gap-4">
        {btn(
          "vertical",
          "Rangliste",
          <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
        {btn(
          "horizontal",
          "Nach Position",
          <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M9 4v16M15 4v16M4 9h16M4 15h16" />
          </svg>
        )}
      </div>
      {view === "vertical" ? <VerticalBoard {...board} /> : <HorizontalBoard {...board} />}
    </div>
  );
}
