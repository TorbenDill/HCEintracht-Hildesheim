import type { DraftSlot } from "./draft-order";

// Laufender Draft im Simulator, nur im localStorage dieses Browsers.
// Alles Gelesene gilt als unzuverlässig: Ein beschädigter oder veralteter Stand
// wird verworfen und darf die Seite nie blockieren.

export const DRAFT_KEY = "nds-simulator-v1";

export type DraftMode = "team" | "gm" | "party";

/** Zustand des Simulators, der einen Neuladevorgang überstehen soll. */
export type DraftStand = {
  mode: DraftMode;
  /** Index des gewählten Teams in der Reihenfolge (nur Team-Modus). */
  yourTeam: number | null;
  /** Slugs der bisherigen Picks, lückenlos ab Pick 1. */
  picks: string[];
  humanCount: number;
  assignments: Record<number, number>;
  cpuMs: number;
  clockLen: number;
};

type Slot = Pick<DraftSlot, "pick" | "teamAbbr">;

/** Ändert sich, sobald ein Pick den Besitzer wechselt. */
function kennung(slots: readonly Slot[]): string {
  return slots.map((s) => `${s.pick}${s.teamAbbr}`).join(",");
}

export function packeDraft(stand: DraftStand, slots: readonly Slot[]): string {
  return JSON.stringify({ reihenfolge: kennung(slots), ...stand });
}

export type GelesenerDraft =
  | { art: "leer" }
  /** Lesbar, passt aber nicht mehr zu Reihenfolge oder Spielerliste. */
  | { art: "veraltet" }
  | { art: "ok"; stand: DraftStand };

const LEER: GelesenerDraft = { art: "leer" };
const ganz = (v: unknown, min: number, max: number): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

export function leseDraft(
  roh: string | null,
  slots: readonly Slot[],
  bekannt: (slug: string) => boolean
): GelesenerDraft {
  if (!roh) return LEER;
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(roh);
  } catch {
    return LEER;
  }
  if (!d || typeof d !== "object" || typeof d.reihenfolge !== "string") return LEER;

  const { mode, picks, yourTeam, humanCount, assignments, cpuMs, clockLen } = d;
  if (mode !== "team" && mode !== "gm" && mode !== "party") return LEER;
  if (!Array.isArray(picks) || !picks.length || !picks.every((p) => typeof p === "string")) return LEER;
  if (new Set(picks).size !== picks.length) return LEER;
  if (d.reihenfolge !== kennung(slots) || picks.length > slots.length || !picks.every(bekannt))
    return { art: "veraltet" };

  const last = slots.length - 1;
  if (mode === "team" && !ganz(yourTeam, 0, last)) return LEER;
  if (!ganz(humanCount, 2, 6) || !ganz(cpuMs, 0, 10_000) || !ganz(clockLen, 0, 3600)) return LEER;
  const zuordnung: Record<number, number> = {};
  if (mode === "party") {
    if (!assignments || typeof assignments !== "object") return LEER;
    for (const [i, n] of Object.entries(assignments)) {
      if (!ganz(Number(i), 0, last) || !ganz(n, 1, humanCount)) return LEER;
      zuordnung[Number(i)] = n;
    }
    // Sonst landete man in der Teamwahl statt im Draft.
    if (new Set(Object.values(zuordnung)).size < humanCount) return LEER;
  }
  return {
    art: "ok",
    stand: {
      mode,
      yourTeam: mode === "team" ? (yourTeam as number) : null,
      picks,
      humanCount,
      assignments: zuordnung,
      cpuMs,
      clockLen,
    },
  };
}

// ---------- Zugriff auf den Browser-Speicher ----------

export function ladeRoh(): string | null {
  try {
    return localStorage.getItem(DRAFT_KEY);
  } catch {
    return null; // Speicher gesperrt
  }
}

/** null löscht den Stand. */
export function speichereRoh(roh: string | null) {
  try {
    if (roh === null) localStorage.removeItem(DRAFT_KEY);
    else localStorage.setItem(DRAFT_KEY, roh);
  } catch {
    /* voller oder gesperrter Speicher: Draft läuft ohne Sicherung weiter */
  }
  window.dispatchEvent(new Event(DRAFT_KEY));
}

/** Für useSyncExternalStore: meldet Änderungen aus diesem und anderen Tabs. */
export function abonniereDraft(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(DRAFT_KEY, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(DRAFT_KEY, cb);
  };
}
