import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getPlayersByPosition, getBoardMeta, getDraftYear, getLaterDrafts } from "@/lib/player-service";
import { getAllPositionKeys, getPositionInfo } from "@/lib/positions";
import { getPlayerSlug } from "@/lib/player-service";
import { absoluteUrl } from "@/lib/site";
import PlayerAvatar from "@/components/PlayerAvatar";
import Reveal from "@/components/Reveal";
import Breadcrumbs from "@/components/Breadcrumbs";
import { safeJsonLd } from "@/lib/security";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getAllPositionKeys().map((pos) => ({ pos: pos.toLowerCase() }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pos: string }>;
}): Promise<Metadata> {
  const { pos } = await params;
  const info = getPositionInfo(pos);
  const meta = getBoardMeta();
  if (!info) return { title: "Position nicht gefunden" };
  const title = `Die besten ${info.label} im NFL Draft ${meta.draftYear}`;
  return pageMetadata({
    title,
    description: `${info.label} im NFL Draft ${meta.draftYear}: das Ranking der Top-Prospects mit deutschem Scouting-Profil. ${info.intro}`,
    path: `/position/${pos.toLowerCase()}`,
    type: "article",
    kicker: "Positionsranking",
  });

}

export default async function PositionPage({
  params,
}: {
  params: Promise<{ pos: string }>;
}) {
  const { pos } = await params;
  const info = getPositionInfo(pos);
  const meta = getBoardMeta();
  if (!info) notFound();

  const key = pos.toUpperCase();
  const players = getPlayersByPosition(key);
  const spaeter = getLaterDrafts(key);
  const andere = getAllPositionKeys().filter((k) => k !== key);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: `Beste ${info.label} – NFL Draft ${meta.draftYear}`,
        itemListElement: players.slice(0, 20).map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `${p.name} (${p.college})`,
          url: absoluteUrl(`/player/${getPlayerSlug(p.name)}`),
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: info.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <Breadcrumbs
          className="mb-6"
          items={[
            { name: "Draft Board", href: "/" },
            { name: "Positionen", href: "/positionen" },
            { name: info.label },
          ]}
        />
        <div className="mb-8">
          <h1 className="mb-4 font-display text-3xl font-semibold uppercase leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Die besten {info.label} <br className="hidden sm:block" />
            <span className="text-primary">NFL Draft {meta.draftYear}</span>
          </h1>
          <p className="max-w-2xl whitespace-pre-line text-sm leading-relaxed text-foreground/85">
            {info.longtext}
          </p>
        </div>

        {/* Ranking */}
        <Reveal>
          <div className="flex flex-col gap-2">
            {players.map((p) => (
              <Link
                key={p.name}
                href={`/player/${getPlayerSlug(p.name)}`}
                className="group grid grid-cols-[40px_44px_1fr_auto] items-center gap-3 rounded-xl border border-border bg-surface px-3 py-3 transition-all hover:border-primary/40 hover:bg-surface-light sm:px-4"
              >
                <span className="font-mono text-lg font-black text-primary sm:text-xl">
                  {p.ranking_pos}
                </span>
                <div className="relative h-9 w-9 overflow-hidden rounded-full border border-border bg-surface-light">
                  <PlayerAvatar name={p.name} size="sm" />
                </div>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-foreground group-hover:text-primary">
                    <span className="min-w-0 break-words leading-tight sm:truncate sm:leading-normal">{p.name}</span>
                    {p.deutsch && (
                      <span
                        title="Deutscher Prospect"
                        aria-label="Deutscher Prospect"
                        className="flex-shrink-0 text-xs"
                      >
                        🇩🇪
                      </span>
                    )}
                  </p>
                  <p className="truncate text-[11px] text-muted">
                    {p.college}
                    {p.projection ? ` · ${p.projection}` : ""}
                  </p>
                </div>
                {p.ranking_overall != null && (
                  <span className="font-mono text-[11px] text-muted">
                    OVR #{p.ranking_overall}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </Reveal>


        {spaeter.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-2 text-lg font-black tracking-tight text-foreground">
              Nicht im Draft {meta.draftYear}
            </h2>
            <p className="mb-3 max-w-2xl text-sm leading-relaxed text-muted">
              Diese Spieler kehren ans College zurück oder sind erst später draft-berechtigt. Sie stehen deshalb
              nicht im Ranking.
            </p>
            <ul className="flex flex-wrap gap-2">
              {spaeter.map((p) => (
                <li key={p.name}>
                  <Link
                    href={`/player/${getPlayerSlug(p.name)}`}
                    className="block rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-bold text-foreground hover:border-primary hover:text-primary"
                  >
                    {p.name}
                    <span className="block text-xs font-normal text-muted">
                      {p.college} · Draft {getDraftYear(p)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* FAQ */}
        <section className="mb-10 mt-10">
          <h2 className="mb-4 text-lg font-black tracking-tight text-foreground">
            Häufige Fragen zu {info.label}
          </h2>
          <div className="flex flex-col gap-2">
            {info.faq.map((f) => (
              <details
                key={f.q}
                className="group rounded-xl border border-border bg-surface px-4 py-3"
              >
                <summary className="cursor-pointer list-none text-sm font-bold text-foreground marker:hidden group-open:text-primary">
                  {f.q}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <nav aria-label="Weitere Positionsrankings" className="mb-6">
          <h2 className="mb-3 text-lg font-black tracking-tight text-foreground">Weitere Positionen</h2>
          <ul className="flex flex-wrap gap-2">
            {andere.map((k) => (
              <li key={k}>
                <Link
                  href={`/position/${k.toLowerCase()}`}
                  className="block rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-bold text-foreground hover:border-primary hover:text-primary"
                >
                  {getPositionInfo(k)?.label ?? k}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-wrap gap-3 text-xs">
          <Link
            href="/mock-draft"
            className="rounded-full border border-border bg-surface px-4 py-2 font-bold text-muted hover:border-primary hover:text-primary"
          >
            Mock Draft {meta.draftYear}
          </Link>
          <Link
            href="/"
            className="rounded-full border border-border bg-surface px-4 py-2 font-bold text-muted hover:border-primary hover:text-primary"
          >
            Zum Gesamt-Board
          </Link>
          {info.lexikon && (
            <Link
              href={`/lexikon/${info.lexikon}`}
              className="rounded-full border border-border bg-surface px-4 py-2 font-bold text-muted hover:border-primary hover:text-primary"
            >
              Begriff im Lexikon
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
