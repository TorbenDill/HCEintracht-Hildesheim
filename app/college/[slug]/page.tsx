import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import {
  getColleges,
  getCollegeBySlug,
  getRelatedColleges,
  getCollegeSlugsWithoutPage,
} from "@/lib/colleges";
import { getBoardMeta, getPlayerSlug } from "@/lib/player-service";
import { absoluteUrl } from "@/lib/site";
import PlayerAvatar from "@/components/PlayerAvatar";
import Reveal from "@/components/Reveal";
import Breadcrumbs from "@/components/Breadcrumbs";
import { safeJsonLd } from "@/lib/security";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  // Umleitungen (siehe unten) gleich mit erzeugen, nicht erst beim ersten Aufruf.
  return [...getColleges().map((c) => c.slug), ...getCollegeSlugsWithoutPage()].map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const college = getCollegeBySlug(slug);
  const meta = getBoardMeta();
  if (!college) return { title: "College nicht gefunden" };
  const title = `${college.name}: NFL Draft ${meta.draftYear} Prospects`;
  return pageMetadata({
    title,
    description: `Alle NFL-Draft-${meta.draftYear}-Prospects von ${college.name} in unserem Big Board: ${college.players
      .slice(0, 4)
      .map((p) => p.name)
      .join(", ")} und mehr, mit deutschem Scouting-Profil.`,
    path: `/college/${slug}`,
    type: "article",
    kicker: "Prospects nach College",
    // Aggregierte College-Uebersicht; bewusst nicht indexiert (duennes Aggregat).
    robots: { index: false, follow: true },
  });

}

export default async function CollegePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const college = getCollegeBySlug(slug);
  const meta = getBoardMeta();
  // Fällt ein College unter die Mindestzahl, führt seine alte Adresse zur
  // Übersicht. Steigt es wieder, gibt es die Seite von selbst zurück.
  // Bewusst vorläufig (307): Eine 308 merken sich Browser dauerhaft.
  if (!college && getCollegeSlugsWithoutPage().includes(slug)) redirect("/colleges");
  if (!college) notFound();

  const players = college.players;
  const positions = Array.from(new Set(players.map((p) => p.position)));
  const top = players[0];
  const relatedColleges = getRelatedColleges(slug, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${college.name} – NFL Draft ${meta.draftYear} Prospects`,
    itemListElement: players.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${p.name} (${p.position})`,
      url: absoluteUrl(`/player/${getPlayerSlug(p.name)}`),
    })),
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
            { name: "Colleges", href: "/colleges" },
            { name: college.name },
          ]}
        />
        <div className="mb-8">
          <h1 className="mb-4 font-display text-3xl font-semibold uppercase leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {college.name}
            <br className="hidden sm:block" />{" "}
            <span className="text-primary">
              NFL Draft {meta.draftYear}
            </span>
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-foreground/85">
            Die {college.name} stellt für den NFL Draft {meta.draftYear} aktuell{" "}
            {players.length} Prospects in unserem Big Board, angeführt von{" "}
            {top.name} ({top.position}
            {top.ranking_overall != null
              ? `, Consensus #${top.ranking_overall}`
              : ""}
            ). Vertreten sind die Positionen {positions.join(", ")}. Jedes Profil
            enthält einen deutschen Scouting-Report samt Best- und
            Worst-Case-Vergleich.
          </p>
        </div>

        <Reveal>
          <div className="flex flex-col gap-2">
            {players.map((p) => (
              <Link
                key={p.name}
                href={`/player/${getPlayerSlug(p.name)}`}
                className="group grid grid-cols-[44px_1fr_auto] items-center gap-3 rounded-xl border border-border bg-surface px-3 py-3 transition-all hover:border-primary/40 hover:bg-surface-light sm:px-4"
              >
                <div className="relative h-9 w-9 overflow-hidden rounded-full border border-border bg-surface-light">
                  <PlayerAvatar name={p.name} size="sm" />
                </div>
                <div className="min-w-0">
                  <p className="break-words leading-tight sm:truncate sm:leading-normal text-sm font-bold uppercase tracking-wide text-foreground group-hover:text-primary">
                    {p.name}
                  </p>
                  <p className="truncate text-[11px] text-muted">
                    {p.position}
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


        {relatedColleges.length > 0 && (
          <Reveal className="mb-10">
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-primary">
              Weitere Colleges
            </h2>
            <div className="flex flex-wrap gap-2">
              {relatedColleges.map((c) => (
                <Link
                  key={c.slug}
                  href={`/college/${c.slug}`}
                  className="group flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs transition-all hover:border-primary/50"
                >
                  <span className="font-bold text-foreground group-hover:text-primary">
                    {c.name}
                  </span>
                  <span className="rounded-full bg-primary-glow px-1.5 font-mono text-[10px] font-bold text-primary-dark">
                    {c.players.length}
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        )}

        <div className="flex flex-wrap gap-3 text-xs">
          <Link
            href="/colleges"
            className="rounded-full border border-border bg-surface px-4 py-2 font-bold text-muted hover:border-primary hover:text-primary"
          >
            Alle Colleges
          </Link>
          <Link
            href="/positionen"
            className="rounded-full border border-border bg-surface px-4 py-2 font-bold text-muted hover:border-primary hover:text-primary"
          >
            Positionsrankings
          </Link>
        </div>
      </div>
    </main>
  );
}
