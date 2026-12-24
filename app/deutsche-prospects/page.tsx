import Link from "next/link";
import {
  getGermanProspects,
  getGermanNextGen,
  getPlayerSlug,
  getBoardMeta,
} from "@/lib/player-service";
import { absoluteUrl } from "@/lib/site";
import Reveal from "@/components/Reveal";
import Breadcrumbs from "@/components/Breadcrumbs";
import PlayerAvatar from "@/components/PlayerAvatar";
import { safeJsonLd } from "@/lib/security";
import { pageMetadata } from "@/lib/seo";
import { formatDateDe } from "@/lib/experts";

export const metadata = pageMetadata({
  title: "Deutsche Spieler im NFL Draft 2027: alle Prospects",
  description:
    "Welche deutschen Spieler haben Chancen im NFL Draft 2027? Alle deutschen D1-Prospects mit Position, College, Board-Rang und Draft-Prognose – Hero Kanu, Justin Okoronkwo, Alexander Honig, Issa Ouattara und weitere.",
  path: "/deutsche-prospects",
  type: "article",
  kicker: "Deutsche im College Football",
});

export default function DeutscheProspectsPage() {
  const prospects = getGermanProspects();
  // Direktantwort oben: dieselben Spieler in Board-Reihenfolge.
  const byBoard = [...prospects].sort(
    (a, b) => (a.ranking_overall ?? 999) - (b.ranking_overall ?? 999),
  );
  const nextGen = getGermanNextGen();
  const meta = getBoardMeta();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Deutsche NFL-Draft-Prospects ${meta.draftYear}`,
    itemListElement: prospects.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${p.name} (${p.position}, ${p.college})`,
      url: absoluteUrl(`/player/${getPlayerSlug(p.name)}`),
    })),
  };

  return (
    <main className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs
          className="mb-6"
          items={[
            { name: "Draft Board", href: "/" },
            { name: "Deutsche Prospects" },
          ]}
        />

        <div className="mb-10">
          <h1 className="mb-3 font-display text-4xl font-semibold uppercase tracking-tight text-foreground lg:text-5xl">
            Deutsche <span className="text-primary">Prospects</span> 2027
          </h1>
          <p className="mb-4 max-w-2xl text-base font-semibold leading-relaxed text-foreground">
            {prospects.length} deutsche Spieler stehen im Big Board für den NFL
            Draft {meta.draftYear}, Stand {formatDateDe(meta.updated)}.
            {nextGen.length > 0 &&
              ` Daneben führen wir ${nextGen.length} deutsche D1-Talente, die erst ab ${meta.draftYear + 1} draft-berechtigt sind.`}
          </p>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            So viele deutsche Spieler wie nie stehen in den Rostern der NCAA
            Division 1. Diese Kategorie bündelt die deutschen Talente mit dem
            realistischsten Kurs auf den NFL Draft {meta.draftYear} – mit
            Herkunft, Position, College und individuellem deutschen
            Scouting-Profil. Sie stehen als eigener Tier am Ende unseres Big
            Boards und sind hier zusätzlich gebündelt – von den großen
            US-Consensus-Rankings werden die meisten (noch) nicht geführt. Es
            gilt derselbe Qualitätsstandard wie im übrigen Board: aufgenommen
            wird nur, wer mit mindestens zwei unabhängigen Quellen belegt ist.
            Dieser Block führt die für {meta.draftYear} draft-berechtigten
            Spieler. Darunter steht mit der Nächsten Generation ein eigener
            Bereich für deutsche D1-Talente, die erst ab {meta.draftYear + 1} in
            Frage kommen – sie laufen bewusst außerhalb von Big Board und
            Positionsrankings, damit niemand sie für diesen Jahrgang hält.
          </p>
        </div>

        <section aria-labelledby="direktantwort" className="mb-12 overflow-hidden rounded-xl border border-border bg-surface">
          <h2 id="direktantwort" className="border-b border-border px-5 py-3 text-xs font-black uppercase tracking-widest text-primary">
            Deutsche Spieler mit Chancen im NFL Draft {meta.draftYear} – nach Board-Rang
          </h2>
          <ol className="divide-y divide-border">
            {byBoard.map((p) => (
              <li key={getPlayerSlug(p.name)} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-2.5 text-sm">
                <span className="w-12 flex-shrink-0 font-mono text-xs text-muted">
                  {p.ranking_overall != null ? `#${p.ranking_overall}` : "–"}
                </span>
                <Link
                  href={`/player/${getPlayerSlug(p.name)}`}
                  className="font-bold text-foreground hover:text-primary"
                >
                  {p.name}
                </Link>
                <span className="text-muted">
                  {p.position} · {p.college}
                </span>
                {p.projection && (
                  <span className="ml-auto text-xs text-foreground/75">{p.projection}</span>
                )}
              </li>
            ))}
          </ol>
          <p className="border-t border-border px-5 py-3 text-[11px] leading-relaxed text-muted">
            Rang = Platz im Big Board {meta.draftYear}, Stand {formatDateDe(meta.updated)}. Jeder
            Spieler ist mit mindestens zwei unabhängigen Quellen belegt; die Quellen stehen im
            jeweiligen Profil.
          </p>
        </section>

        <Reveal className="grid gap-4 sm:grid-cols-2">
          {prospects.map((p) => (
            <Link
              key={getPlayerSlug(p.name)}
              href={`/player/${getPlayerSlug(p.name)}`}
              className="card-lift group flex min-w-0 flex-col gap-3 break-words rounded-xl border border-border bg-surface p-5 hover:border-primary/50"
            >
              <div className="flex items-center gap-3">
                <span className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-full border border-border bg-surface-light">
                  <PlayerAvatar name={p.name} size="sm" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-bold text-foreground group-hover:text-primary">
                    {p.name}
                  </h2>
                  <p className="truncate text-[11px] uppercase tracking-wider text-muted">
                    {p.position} · {p.college}
                  </p>
                </div>
                <span className="flex-shrink-0 rounded bg-surface-light px-2 py-1 text-xs font-bold uppercase text-primary-dark">
                  {p.position}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
                {p.herkunft && (
                  <span className="rounded-full border border-border bg-background px-2.5 py-1 text-muted">
                    <span aria-hidden="true">🇩🇪</span> {p.herkunft}
                  </span>
                )}
                {p.projection && (
                  <span className="rounded-full border border-primary/30 bg-primary-glow px-2.5 py-1 text-primary-dark">
                    {p.projection}
                  </span>
                )}
              </div>

              {p.scouting_report_de && (
                <p className="line-clamp-3 text-xs leading-relaxed text-foreground/75">
                  {p.scouting_report_de}
                </p>
              )}
            </Link>
          ))}
        </Reveal>

        {nextGen.length > 0 && (
          <section className="mt-16">
            <div className="mb-6 border-t border-border pt-10">
              <h2 className="mb-3 font-display text-2xl font-semibold uppercase tracking-tight text-foreground lg:text-3xl">
                Nächste <span className="text-primary">Generation</span>
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-muted">
                Deutsche Spieler auf D1-Rostern, die für den Draft{" "}
                {meta.draftYear} noch nicht berechtigt sind – frühestens{" "}
                {meta.draftYear + 1}. Für den Standort ist dieser Block der
                eigentlich interessante: Hier stehen die höchstbewerteten
                deutschen Recruits, die es je an US-Colleges gab. Sie sind kein
                Teil des {meta.draftYear}er-Boards und tauchen deshalb weder in
                den Positionsrankings noch im Big Board auf.
              </p>
            </div>

            <Reveal className="grid gap-4 sm:grid-cols-2">
              {nextGen.map((p) => (
                <Link
                  key={getPlayerSlug(p.name)}
                  href={`/player/${getPlayerSlug(p.name)}`}
                  className="card-lift group flex min-w-0 flex-col gap-3 break-words rounded-xl border border-border bg-surface p-5 hover:border-primary/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-full border border-border bg-surface-light">
                      <PlayerAvatar name={p.name} size="sm" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-bold text-foreground group-hover:text-primary">
                        {p.name}
                      </h3>
                      <p className="truncate text-[11px] uppercase tracking-wider text-muted">
                        {p.position} · {p.college}
                      </p>
                    </div>
                    <span className="flex-shrink-0 rounded bg-surface-light px-2 py-1 text-xs font-bold uppercase text-primary-dark">
                      {p.position}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
                    {p.herkunft && (
                      <span className="rounded-full border border-border bg-background px-2.5 py-1 text-muted">
                        <span aria-hidden="true">🇩🇪</span> {p.herkunft}
                      </span>
                    )}
                    <span className="rounded-full border border-border bg-background px-2.5 py-1 text-muted">
                      Draft {meta.draftYear + 1}+
                    </span>
                    {p.class_year && (
                      <span className="rounded-full border border-primary/30 bg-primary-glow px-2.5 py-1 text-primary-dark">
                        {p.class_year}
                      </span>
                    )}
                  </div>

                  {p.scouting_report_de && (
                    <p className="line-clamp-3 text-xs leading-relaxed text-foreground/75">
                      {p.scouting_report_de}
                    </p>
                  )}
                </Link>
              ))}
            </Reveal>
          </section>
        )}


        <p className="mt-10 text-[10px] text-muted">
          Herkunftsangaben und Draft-Aussichten basieren auf öffentlichen
          College- und Scouting-Quellen (Stand: {meta.updated}). Die Kategorie
          wächst mit – belegte deutsche D1-Prospects werden laufend ergänzt.
        </p>
      </div>
    </main>
  );
}
