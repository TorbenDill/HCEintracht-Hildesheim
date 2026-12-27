import data from "@/data/nfl-teams.json";

// Draft-Reihenfolge und ihr Stand. data/nfl-teams.json ist die einzige Quelle
// für Mock-Draft-Seite, Simulator, Team-Seiten und Startseite. Bewusst ohne
// Import von player-service, damit der Simulator (Client) sie nutzen kann.

export type TeamRow = {
  team: string;
  teamAbbr: string;
  record: string;
  needs: string[];
  picks: number[];
  traded_away: { pick: number; to: string }[];
};

type Source = {
  stand: string;
  recordAfterWeek: number;
  /** Optional genauer Stand, z. B. "Woche 11 und den Thanksgiving-Spielen der Woche 12". */
  weekLabel?: string;
  /** true, solange Saison oder Playoffs laufen. */
  vorlaeufig?: boolean;
  /** Stand des Mock Drafts, falls er auf einer älteren Reihenfolge beruht. */
  mockStand?: string;
  quellen?: { name: string; url: string }[];
  teams: TeamRow[];
};

const source = data as Source;

export type DraftSlot = {
  pick: number;
  team: string;
  teamAbbr: string;
  needs: string[];
  /** Team, dessen Bilanz den Platz bestimmt, wenn der Pick getauscht wurde. */
  via?: TeamRow;
  /** Bilanz des Teams, das den Platz bestimmt. */
  record: string;
};

const slots: DraftSlot[] = source.teams
  .flatMap((t) =>
    t.picks.map((pick) => {
      const via = source.teams.find((o) => o.traded_away.some((x) => x.pick === pick && x.to === t.teamAbbr));
      return { pick, team: t.team, teamAbbr: t.teamAbbr, needs: t.needs, via, record: (via ?? t).record };
    })
  )
  .sort((a, b) => a.pick - b.pick);

export function getDraftOrder(): DraftSlot[] {
  return slots;
}

export function getTeamRows(): TeamRow[] {
  return source.teams;
}

export function deutschesDatum(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

/** Stand der Reihenfolge, z. B. { datum: "22.12.2026", label: "Woche 15", vorlaeufig: true }. */
export function getOrderMeta() {
  return {
    stand: source.stand,
    datum: deutschesDatum(source.stand),
    label: source.weekLabel ?? `Woche ${source.recordAfterWeek}`,
    vorlaeufig: source.vorlaeufig ?? true,
    quellen: source.quellen ?? [],
    mockStand: source.mockStand,
  };
}
