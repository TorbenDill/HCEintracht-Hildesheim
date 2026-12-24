import { getMinPlayers, type MinPlayer } from "@/lib/players-min";
import { getAvatarData } from "@/components/PlayerAvatar";
import type { AvatarData } from "@/components/AvatarView";

// Suchindex der Kopfzeile. Enthält Spielerliste und Bilddaten (rund 80 KB) und
// wird deshalb nur per import() geladen, sobald jemand das Suchfeld benutzt –
// nie statisch importieren, sonst landet er auf jeder Seite im Bundle.

export type SearchHit = MinPlayer & { avatar: AvatarData };

/** Kleinschreibung ohne Akzente, Punkte und Apostrophe: „cj“ findet „C.J.“. */
function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f.'’]/g, "")
    .replace(/ß/g, "ss")
    .trim();
}

const INDEX = getMinPlayers().map((p) => ({
  p,
  name: norm(p.name),
  college: norm(p.college),
  position: p.position.toLowerCase(),
}));

export function searchPlayers(query: string, limit = 8): SearchHit[] {
  const q = norm(query);
  if (q.length < 2 && q !== "s" && q !== "p") return [];
  // „qb texas“: jedes Wort muss in Name, College oder Position vorkommen.
  const words = q.split(/\s+/);
  return INDEX.filter((e) =>
    words.every((w) =>
      e.position === w || (w.length > 1 && (e.name.includes(w) || e.college.includes(w)))
    )
  )
    .map((e) => e.p)
    .sort((a, b) => (a.ranking_overall ?? 999) - (b.ranking_overall ?? 999))
    .slice(0, limit)
    .map((p) => ({ ...p, avatar: getAvatarData(p.name) }));
}
