import { deutschesDatum, getDraftOrder, getOrderMeta, getTeamRows, type TeamRow } from "@/lib/draft-order";
import {
  getMockDraft,
  getPlayersByPosition,
  byOverallRank,
  type MockPick,
  type Player,
} from "@/lib/player-service";

// Alle 32 NFL-Teams mit Bedarf, Bilanz und ihren Erstrundenpicks. Durch
// Trades kann ein Team mehrere Picks haben (Jets 2027: drei) oder keinen
// (sein Pick gehört dann einem anderen Team).

export type DraftTeam = TeamRow & {
  /** Erster eigener Erstrundenpick oder null, wenn der Pick getauscht wurde. */
  pick: number | null;
  /** Position in der Draft-Reihenfolge (eigener oder abgegebener Pick). */
  order: number;
};

const teams: DraftTeam[] = getTeamRows()
  .map((t) => {
    const own = [...t.picks].sort((a, b) => a - b);
    const order = own[0] ?? Math.min(...t.traded_away.map((x) => x.pick));
    return { ...t, picks: own, pick: own[0] ?? null, order };
  })
  .sort((a, b) => a.order - b.order);

// Team-Bedarf (Kürzel) -> Board-Positionen
const NEED_MAP: Record<string, string[]> = {
  QB: ["QB"],
  RB: ["RB"],
  WR: ["WR"],
  TE: ["TE"],
  OT: ["OT"],
  G: ["IOL"],
  C: ["IOL"],
  IOL: ["IOL"],
  OL: ["OT", "IOL"],
  EDGE: ["EDGE"],
  DT: ["DT"],
  DL: ["DT", "EDGE"],
  LB: ["LB"],
  CB: ["CB"],
  S: ["S"],
  P: ["P"],
  K: ["P"],
};

export function teamSlug(abbr: string): string {
  return abbr.toLowerCase();
}

/**
 * Stand des Mock Drafts. Solange seine Picks zur Reihenfolge passen, gilt deren
 * Stand. Ist die Reihenfolge neuer als der Mock, liefert `veraltet` true, und
 * die Seiten zeigen ihn mit eigenem Datum statt als Prognose zum jetzigen Stand.
 */
export function getMockMeta(): { veraltet: boolean; stand: string; datum: string } {
  const order = getDraftOrder();
  const meta = getOrderMeta();
  const veraltet = getMockDraft().some((m, i) => m.teamAbbr !== order[i]?.teamAbbr);
  const stand = (veraltet && meta.mockStand) || meta.stand;
  return { veraltet, stand, datum: deutschesDatum(stand) };
}

export function getTeams(): DraftTeam[] {
  return teams;
}

export function getTeamByAbbr(abbr: string): DraftTeam | null {
  return teams.find((t) => t.teamAbbr.toLowerCase() === abbr.toLowerCase()) ?? null;
}

/** Alle Mock-Picks eines Teams (0, 1 oder mehrere). */
export function getMockPicks(team: DraftTeam): MockPick[] {
  return getMockDraft().filter((m) => m.teamAbbr === team.teamAbbr);
}

/** Teams mit benachbarter Draft-Position (für interne Cross-Links). */
export function getPickNeighbors(team: DraftTeam, limit = 6): DraftTeam[] {
  return teams
    .filter((t) => t.teamAbbr !== team.teamAbbr)
    .sort((a, b) => Math.abs(a.order - team.order) - Math.abs(b.order - team.order))
    .slice(0, limit)
    .sort((a, b) => a.order - b.order);
}

/** Kürzel -> voller Teamname (für "via"-Angaben). */
export function teamName(abbr: string): string {
  return teams.find((t) => t.teamAbbr === abbr)?.team ?? abbr;
}

/** Pro Bedarf die besten verfügbaren Board-Prospects (dedupliziert). */
export function getFitsForNeeds(
  needs: string[]
): { need: string; players: Player[] }[] {
  const used = new Set<string>();
  return needs.map((need) => {
    const positions = NEED_MAP[need] ?? [need];
    const pool = positions.flatMap((pos) => getPlayersByPosition(pos));
    if (positions.length > 1) pool.sort(byOverallRank);
    const players: Player[] = [];
    for (const p of pool) {
      if (used.has(p.name)) continue;
      players.push(p);
      used.add(p.name);
      if (players.length >= 3) break;
    }
    return { need, players };
  });
}
