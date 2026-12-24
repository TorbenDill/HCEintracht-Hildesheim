import { getPlayers, byOverallRank, type Player } from "@/lib/player-service";

const MIN_FOR_PAGE = 2; // eigene Seite erst ab 2 Prospects (Qualität > Dünn-Content)

export function collegeSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export type College = { name: string; slug: string; players: Player[] };

// Einmalig gruppieren + sortieren (statt bei jedem Aufruf neu aufzubauen).
const colleges: College[] = (() => {
  const m = new Map<string, Player[]>();
  for (const p of getPlayers()) {
    // Die Seiten heißen „NFL Draft 2027 Prospects“: Spieler, die erst später
    // berechtigt sind oder ans College zurückkehren, zählen hier nicht mit.
    if (p.naechste_generation) continue;
    const c = (p.college || "").trim();
    if (!c) continue;
    (m.get(c) ?? m.set(c, []).get(c)!).push(p);
  }
  return [...m.entries()]
    .filter(([, arr]) => arr.length >= MIN_FOR_PAGE)
    .map(([name, list]) => ({
      name,
      slug: collegeSlug(name),
      players: [...list].sort(byOverallRank),
    }))
    .sort(
      (a, b) =>
        b.players.length - a.players.length || a.name.localeCompare(b.name)
    );
})();

const bySlug = new Map(colleges.map((c) => [c.slug, c]));
const byName = new Map(colleges.map((c) => [c.name, c]));

/** Colleges mit eigener Seite (>= MIN_FOR_PAGE Prospects), stärkste zuerst. */
export function getColleges(): College[] {
  return colleges;
}

export function getCollegeBySlug(slug: string): College | null {
  return bySlug.get(slug) ?? null;
}

const bekannt = new Set(getPlayers().map((p) => collegeSlug(p.college || "")).filter(Boolean));

/** Colleges mit Spielern im Bestand, aber (derzeit) ohne eigene Seite. */
export function getCollegeSlugsWithoutPage(): string[] {
  return [...bekannt].filter((slug) => !bySlug.has(slug));
}

/** Slug der College-Seite, falls es eine gibt (für Cross-Links). */
export function getCollegeLink(name: string): string | null {
  return byName.get((name || "").trim())?.slug ?? null;
}

/** Andere College-Seiten (stärkste zuerst) für interne Cross-Links. */
export function getRelatedColleges(currentSlug: string, limit = 8): College[] {
  return colleges.filter((c) => c.slug !== currentSlug).slice(0, limit);
}
