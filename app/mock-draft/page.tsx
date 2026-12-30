import Link from "next/link";
import { getMockDraft, getBoardMeta, getPlayerSlug } from "@/lib/player-service";
import { deutschesDatum, getDraftOrder, getOrderMeta } from "@/lib/draft-order";
import { getMockMeta, getTeams, teamSlug } from "@/lib/teams";
import { absoluteUrl } from "@/lib/site";
import PlayerAvatar from "@/components/PlayerAvatar";
import Reveal from "@/components/Reveal";
import Breadcrumbs from "@/components/Breadcrumbs";
import { safeJsonLd } from "@/lib/security";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "NFL Mock Draft 2027 auf Deutsch: Runde 1",
  description:
    "NFL Mock Draft 2027: alle 32 Erstrunden-Picks aus mehreren Mock Drafts ausgewertet, mit deutscher Begründung, dazu die Draft-Reihenfolge mit Stand-Datum und getauschten Picks.",
  path: "/mock-draft",
  type: "article",
  kicker: "Mock Draft · Runde 1",
});

export default function MockDraftPage() {
  const picks = getMockDraft();
  const meta = getBoardMeta();
  const order = getOrderMeta();
  const mock = getMockMeta();
  const tage = mock.quellen.map((q) => q.datum).sort();
  const vorStand = mock.quellen.filter((q) => q.datum < mock.reihenfolgeStand).length;

  // Pick-Verteilung aus den Daten, damit sie nach jeder Aktualisierung stimmt.
  const teams = getTeams();
  const ohne = teams.filter((t) => t.picks.length === 0).map((t) => kurzname(t.team));
  const mehrere = teams.filter((t) => t.picks.length > 1);
  const verteilung = [
    mehrere.length
      ? `Mehrere Erstrundenpicks halten derzeit ${liste(
          mehrere.map((t) => `die ${kurzname(t.team)} (${t.picks.join(", ")})`)
        )}.`
      : "",
    ohne.length ? `Ohne eigenen Pick in Runde 1 stehen die ${liste(ohne)} da.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `NFL Mock Draft ${meta.draftYear} – Runde 1`,
    dateModified: mock.stand,
    itemListElement: picks.map((p) => ({
      "@type": "ListItem",
      position: p.pick,
      name: `Pick ${p.pick}: ${p.team} – ${p.player} (${p.position}, ${p.college})`,
      url: absoluteUrl(`/player/${getPlayerSlug(p.player)}`),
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
          items={[{ name: "Draft Board", href: "/" }, { name: "Mock Draft" }]}
        />
        <div className="mb-8">
          <h1 className="mb-3 font-display text-4xl font-semibold uppercase tracking-tight text-foreground lg:text-5xl">
            Mock Draft <span className="text-primary">{meta.draftYear}</span>
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-foreground/85">
            {mock.veraltet
              ? `Runde 1, Stand ${mock.datum}. Der Mock folgt der Draft-Reihenfolge vom ${mock.reihenfolge}; Bilanzen in den Begründungen sind ebenfalls von damals. Die neuere Reihenfolge nach ${order.label} steht unter dem Mock.`
              : `Runde 1 nach dem ${order.vorlaeufig ? "vorläufigen " : ""}NFL-Tabellenstand vom ${order.datum} (nach ${order.label}), inklusive aller getauschten Picks.`}{" "}
            Ausgewertet
            sind {mock.quellen.length} Mock Drafts vom {tagMonat(tage[0])} bis {deutschesDatum(tage[tage.length - 1])}.
            {vorStand > 0 && ` ${vorStand} davon ${vorStand === 1 ? "erschien" : "erschienen"} vor dem Tabellenstand vom ${mock.reihenfolge}.`}{" "}
            Wir gehen die Picks der Reihe nach durch: Es zählt, welchen noch freien
            Spieler die meisten Mocks zu diesem Team schicken. Bei Gleichstand
            entscheidet die niedrigere mittlere Position über alle Mocks, danach der
            Rang in unserem Board. Hat ein Team mehrere Picks, geht von seinen
            Favoriten zuerst der, den die Mocks im Schnitt früher sehen. Die Zahl am Pick zeigt, wie viele Mocks die Wahl
            stützen; bei nur einem ist sie farbig markiert.
          </p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-foreground/85">
            Noch nicht alle Spieler haben sich für den Draft angemeldet. Wer seine
            Rückkehr ans College erklärt hat, ist nicht berücksichtigt.
          </p>
          <p className="mt-3 text-xs text-muted">
            Mock Draft: Stand {mock.datum}, <a href="#quellen" className="underline underline-offset-2 hover:text-primary">{mock.quellen.length} Quellen</a> ·{" "}
            <a href="#reihenfolge" className="underline underline-offset-2 hover:text-primary">
              {order.vorlaeufig ? "Vorläufige Draft-Reihenfolge" : "Draft-Reihenfolge"}, Stand {order.datum}
            </a>
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/simulator"
              className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-background hover:brightness-110"
            >
              Eigenen Mock Draft im Simulator
            </Link>
            <Link
              href="/positionen"
              className="rounded-full border border-border bg-surface px-5 py-2.5 text-xs font-bold text-foreground hover:border-primary hover:text-primary"
            >
              Rankings nach Position
            </Link>
          </div>
        </div>

        <Reveal>
          <ol className="flex flex-col gap-3">
            {picks.map((pick) => (
              <li key={pick.pick} id={`pick-${pick.pick}`} className="scroll-mt-24">
                <PickRow pick={pick} />
              </li>
            ))}
          </ol>
        </Reveal>

        <section id="reihenfolge" className="mt-12 scroll-mt-24">
          <h2 className="font-display text-2xl font-semibold uppercase tracking-tight text-foreground">
            {order.vorlaeufig ? "Vorläufige Draft-Reihenfolge" : "Draft-Reihenfolge"}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-foreground/85">
            Stand {order.datum}, nach {order.label}. {verteilung}
            {order.vorlaeufig &&
              " Bei gleicher Bilanz pickt das Team mit dem leichteren Spielplan zuerst. Die Plätze 19 bis 32 entscheiden sich erst in den Playoffs und sind eine Projektion."}
          </p>
          <ol className="mt-4 grid gap-x-6 sm:grid-cols-2">
            {getDraftOrder().map((s) => (
              <li key={s.pick} className="flex items-baseline gap-3 border-b border-border py-2 text-sm">
                <span className="w-6 flex-shrink-0 text-right font-mono font-bold text-primary">{s.pick}</span>
                <span className="min-w-0 flex-1">
                  <Link href={`/team/${teamSlug(s.teamAbbr)}`} className="-my-0.5 inline-block py-0.5 font-bold text-foreground hover:text-primary">
                    {s.team}
                  </Link>
                  {s.via && <span className="block text-xs text-muted">Pick der {s.via.team}</span>}
                </span>
                <span className="font-mono text-xs text-muted">{s.record}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Quellen */}
        <div id="quellen" className="mt-10 scroll-mt-24 rounded border border-border bg-surface p-5">
          <h2 className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-muted">
            Quellen
          </h2>
          <ul className="flex flex-col gap-1 text-xs">
            {[...mock.quellen.map((q) => ({ ...q, name: `Mock Draft: ${q.name}` })), ...order.quellen].map((q) => (
              <li key={q.url}>
                <a
                  href={q.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-1 text-muted underline underline-offset-2 hover:text-primary"
                >
                  {q.name}
                </a>
              </li>
            ))}
            <li>
              <a
                href="https://cfbstats.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block py-1 text-muted underline underline-offset-2 hover:text-primary"
              >
                cfbstats.com – Saisonstatistiken 2026
              </a>
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}

/** "2026-12-21" -> "21.12." */
function tagMonat(iso: string): string {
  return deutschesDatum(iso).slice(0, 6);
}

/** „New York Jets“ -> „Jets“, „San Francisco 49ers“ -> „49ers“. */
function kurzname(team: string): string {
  return team.split(" ").pop() ?? team;
}

function liste(teile: string[]): string {
  return teile.length < 2 ? teile.join("") : `${teile.slice(0, -1).join(", ")} und ${teile[teile.length - 1]}`;
}

type Pick = ReturnType<typeof getMockDraft>[number];

function PickRow({ pick }: { pick: Pick }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/40">
      <div className="grid grid-cols-[44px_40px_1fr] items-center gap-3 sm:grid-cols-[52px_44px_1fr_auto]">
        <span className="font-mono text-2xl font-black text-primary">{pick.pick}</span>
        <div className="relative h-10 w-10 overflow-hidden rounded-full border border-border bg-surface-light">
          <PlayerAvatar name={pick.player} size="sm" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
            <Link href={`/team/${teamSlug(pick.teamAbbr)}`} className="inline-block py-1.5 hover:text-primary">
              {pick.team}
            </Link>
            {pick.viaTeam && <span className="normal-case tracking-normal"> · via {pick.viaTeam}</span>}
          </p>
          <Link
            href={`/player/${getPlayerSlug(pick.player)}`}
            className="block break-words text-sm font-black uppercase leading-6 sm:truncate tracking-wide text-foreground hover:text-primary sm:text-base"
          >
            {pick.player}
          </Link>
          <p className="truncate text-xs">
            <span className="font-bold text-primary">{pick.position}</span>
            <span className="ml-2 font-medium text-muted">{pick.college}</span>
          </p>
        </div>
        <span
          className={`col-span-3 justify-self-start rounded-full border px-2.5 py-1 text-[10px] font-bold sm:col-span-1 sm:justify-self-end ${
            pick.stuetzen > 1
              ? "border-border bg-background text-muted"
              : "border-amber-500/40 bg-amber-500/10 text-amber-800"
          }`}
        >
          {pick.stuetzen} von {pick.mocks} Mocks
        </span>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-foreground/80">{pick.reason_de}</p>
      {pick.uneinig && <p className="mt-2 text-xs leading-relaxed text-muted">{pick.uneinig}</p>}
    </div>
  );
}
