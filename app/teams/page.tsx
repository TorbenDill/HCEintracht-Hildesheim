import Link from "next/link";
import { getTeams, teamSlug } from "@/lib/teams";
import { getOrderMeta } from "@/lib/draft-order";
import { getBoardMeta } from "@/lib/player-service";
import Reveal from "@/components/Reveal";
import { pageMetadata } from "@/lib/seo";
import CollectionJsonLd from "@/components/CollectionJsonLd";

export const metadata = pageMetadata({
  title: "NFL Draft 2027: Bedarf aller 32 Teams",
  description:
    "Was braucht jedes NFL-Team im Draft 2027? Positionsbedarf, projizierter Erstrundenpick und passende Prospects aus unserem Big Board für alle 32 Franchises.",
  path: "/teams",
  kicker: "Team-Needs",
});

export default function TeamsPage() {
  const teams = getTeams();
  const meta = getBoardMeta();
  const order = getOrderMeta();

  return (
    <main className="min-h-screen bg-background">
      <CollectionJsonLd
        name="Team-Needs NFL Draft 2027"
        path="/teams"
        description="Bedarf, projizierter Erstrundenpick und passende Prospects aller 32 NFL-Teams."
        items={teams.map((t) => ({ name: t.team, path: `/team/${teamSlug(t.teamAbbr)}` }))}
      />

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-10">
          <h1 className="mb-3 font-display text-4xl font-semibold uppercase tracking-tight text-foreground lg:text-5xl">
            Team-<span className="text-primary">Needs</span> 2027
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            Was braucht jedes NFL-Team im Draft {meta.draftYear}? Zu jeder
            Franchise zeigen wir den projizierten Erstrundenpick, den größten
            Bedarf und die passenden verfügbaren Prospects aus unserem Big
            Board. Reihenfolge nach projizierter Draft-Position.
          </p>
          <p className="mt-3 text-xs text-muted">
            {order.vorlaeufig ? "Vorläufige Draft-Reihenfolge" : "Draft-Reihenfolge"} und
            Bilanzen: Stand {order.datum}, nach {order.label}
          </p>
        </div>

        <Reveal className="grid gap-3 sm:grid-cols-2">
          {teams.map((t) => (
            <Link
              key={t.teamAbbr}
              href={`/team/${teamSlug(t.teamAbbr)}`}
              /* min-w-0: sonst waechst die Karte als Grid-Item auf ihre
                 min-content-Breite und sprengt auf schmalen Geraeten die Spalte. */
              className="card-lift group flex min-w-0 items-center gap-4 rounded-xl border border-border bg-surface p-4 hover:border-primary/50"
            >
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-primary-glow font-display text-sm font-bold text-primary-dark">
                {t.teamAbbr}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground group-hover:text-primary">
                  {t.team}
                </p>
                <p className="truncate text-[11px] text-muted">
                  {t.record} · Bedarf: {t.needs.join(", ")}
                </p>
              </div>
              <span className="flex-shrink-0 text-right font-mono text-xs text-muted">
                {t.picks.length === 0
                  ? "kein R1-Pick"
                  : t.picks.length === 1
                    ? `Pick ${t.picks[0]}`
                    : `Picks ${t.picks.join(", ")}`}
              </span>
            </Link>
          ))}
        </Reveal>
      </div>
    </main>
  );
}
