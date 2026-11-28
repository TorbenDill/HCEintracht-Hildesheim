import {
  getEuropeTalents,
  getEuropeTalentsMeta,
  getEuropeTalentSlug,
  getEuropeRadar,
  getEuropeRadarMeta,
} from "@/lib/europe-talents";
import EuropeRadar from "@/components/EuropeRadar";
import Reveal from "@/components/Reveal";
import Breadcrumbs from "@/components/Breadcrumbs";
import PlayerAvatar from "@/components/PlayerAvatar";
import { safeJsonLd, safeExternalUrl } from "@/lib/security";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "D2/D3-Talente für Europa und die GFL",
  description:
    "Scouting-Radar für Europa: NCAA-Division-II- und -III-Spieler mit GFL-Star-Potenzial, mit Belegen, Verfügbarkeit und Status – getrennt vom NFL-Draft-Board.",
  path: "/europa-talente",
  type: "article",
  kicker: "Scouting-Radar Europa",
});

export default function EuropaTalentePage() {
  const talents = getEuropeTalents();
  const meta = getEuropeTalentsMeta();
  const radar = getEuropeRadar();
  const radarMeta = getEuropeRadarMeta();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Talente für Europa – D2/D3-Scouting",
    itemListElement: [...talents, ...radar].map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${p.name} (${p.position}, ${p.college})`,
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
            { name: "Talente für Europa" },
          ]}
        />

        <div className="mb-10">
          <h1 className="mb-3 font-display text-4xl font-semibold uppercase tracking-tight text-foreground lg:text-5xl">
            Talente für <span className="text-primary">Europa</span>
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            {meta.intro}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary-glow px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
            Kein NFL-Draft-Board – eigenständige Kategorie
          </div>
        </div>

        {/* Sprungnavigation: Die Seite ist durch die Zahl der Profile sehr lang.
            Ohne diese Leiste liegt das Scouting-Radar rund 30 Bildschirmhöhen
            unter dem Seitenanfang und ist praktisch nicht erreichbar. */}
        <nav
          aria-label="Abschnitte dieser Seite"
          className="sticky top-0 z-30 -mx-4 mb-8 flex flex-wrap gap-2 border-b border-border/60 bg-background/90 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6"
        >
          <a
            href="#detailprofile"
            className="rounded-full border border-border bg-surface px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-muted transition-colors hover:border-primary hover:text-primary"
          >
            Detailprofile ({talents.length})
          </a>
          <a
            href="#scouting-radar"
            className="rounded-full border border-border bg-surface px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-muted transition-colors hover:border-primary hover:text-primary"
          >
            Scouting-Radar ({radar.length})
          </a>
        </nav>

        <h2
          id="detailprofile"
          className="mb-4 scroll-mt-20 font-display text-2xl font-semibold uppercase tracking-tight text-foreground"
        >
          Detailprofile
        </h2>
        <p className="mb-5 max-w-2xl text-xs leading-relaxed text-muted">
          Ausführlich gescoutete Einzelfälle: Rekordhalter, Award-Gewinner und
          Spieler mit einer Geschichte, die über die Statistik hinausgeht. Die
          Reports sind eingeklappt – ein Klick öffnet den vollständigen Text.
        </p>

        <Reveal className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {talents.map((p) => (
            <div
              key={getEuropeTalentSlug(p.name)}
              /* min-w-0 + break-words: Grid-Items haben min-width:auto und
                 wachsen sonst auf die min-content-Breite des laengsten Worts,
                 wodurch die Karte auf Mobil breiter wird als ihre Spalte. */
              className="flex min-w-0 flex-col gap-3 break-words rounded-xl border border-border bg-surface p-5"
            >
              <div className="flex items-center gap-3">
                <span className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-full border border-border bg-surface-light">
                  <PlayerAvatar name={p.name} size="sm" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-bold text-foreground">
                    {p.name}
                  </h2>
                  <p className="truncate text-[11px] uppercase tracking-wider text-muted">
                    {p.position} · {p.college}
                  </p>
                </div>
                <span className="flex-shrink-0 rounded bg-surface-light px-2 py-1 text-xs font-bold uppercase text-primary">
                  {p.position}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
                <span className="rounded-full border border-border bg-background px-2.5 py-1 text-muted">
                  {p.division}
                </span>
                <span className="rounded-full border border-primary/30 bg-primary-glow px-2.5 py-1 text-primary">
                  {p.class_year}
                </span>
                <span className="rounded-full border border-accent/40 bg-accent-glow px-2.5 py-1 text-accent">
                  GFL-Star-Potenzial
                </span>
                {p.passport?.status === "europaeisch" && (
                  <span
                    title={p.passport.note}
                    className="rounded-full border border-foreground/40 bg-foreground/10 px-2.5 py-1 text-foreground"
                  >
                    Kein Importplatz
                  </span>
                )}
                {(p.passport?.status === "abstammung" || p.passport?.status === "pruefen") && (
                  <span
                    title={p.passport.note}
                    className="rounded-full border border-dashed border-foreground/40 px-2.5 py-1 text-foreground/80"
                  >
                    {p.passport.status === "abstammung" ? "EU-Pass möglich" : "Pass prüfen"}
                  </span>
                )}
              </div>

              {p.passport && (
                <p className="text-[11px] leading-relaxed text-foreground/70">
                  <span className="font-bold text-foreground">{p.passport.label}:</span>{" "}
                  {p.passport.note}
                  {p.passport.route && (
                    <>
                      {" "}
                      <span className="font-bold text-foreground">Weg:</span> {p.passport.route}
                    </>
                  )}
                </p>
              )}

              <p className="text-xs font-bold uppercase tracking-wide text-accent">
                {p.highlight}
              </p>

              {/* Natives details statt State: Der Report bleibt im
                  server-gerenderten HTML (Googlebot liest ihn), die Karte
                  ist im eingeklappten Zustand aber nur rund ein Drittel so
                  hoch. Bei 109 Karten macht das den Unterschied zwischen
                  einer benutzbaren und einer endlosen Seite. */}
              <details className="group">
                <summary className="cursor-pointer list-none text-[10px] font-bold uppercase tracking-widest text-primary transition-colors hover:text-accent">
                  <span className="group-open:hidden">Scouting-Report lesen +</span>
                  <span className="hidden group-open:inline">Report einklappen −</span>
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-foreground/80">
                  {p.report_de}
                </p>
              </details>

              <div className="mt-1 flex flex-wrap gap-2 border-t border-border pt-3">
                {p.sources.map((s) => (
                  <a
                    key={s}
                    href={safeExternalUrl(p.source_urls?.[s] ?? `https://${s}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-border bg-background px-2.5 py-1 text-[10px] text-muted transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {s}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </Reveal>

        <section id="scouting-radar" className="mt-14 scroll-mt-20">
          <h2 className="mb-4 font-display text-2xl font-semibold uppercase tracking-tight text-foreground">
            Scouting-Radar
          </h2>
          <p className="mb-5 max-w-2xl text-xs leading-relaxed text-muted">
            {radarMeta.note}
          </p>
          <div className="mb-6 flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-widest">
            <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-muted">
              {radarMeta.counts.total} Spieler
            </span>
            <span className="rounded-full border border-primary/30 bg-primary-glow px-2.5 py-1 text-primary">
              {radarMeta.counts.europlayers} mit Europlayers-Profil
            </span>
            <span className="rounded-full border border-accent/40 bg-accent-glow px-2.5 py-1 text-accent">
              {radarMeta.counts.hudl} mit Hudl-Profil
            </span>
            {radarMeta.counts.euPass > 0 && (
              <span className="rounded-full border border-foreground/30 bg-foreground/10 px-2.5 py-1 text-foreground">
                {radarMeta.counts.euPass} ohne A-Kennzeichnung
              </span>
            )}
          </div>
          <EuropeRadar players={radar} />
        </section>


        <div className="mt-10 space-y-2 text-[10px] leading-relaxed text-muted">
          <p>
            Diese Liste ist ein eigenständiges Scouting-Radar für europäische
            Ligen (allen voran die European League of Football) und folgt
            bewusst nicht der NFL-Draft-Eligibility-Logik unseres Big Boards.
            Aufgenommen wird nur, wer mit mindestens zwei unabhängigen Quellen
            belegt ist. Stand: {meta.updated}. Die Liste wächst laufend.
          </p>
          <p>
            <strong className="text-foreground/70">Zu den Profil-Links:</strong>{" "}
            Ein Europlayers- oder Hudl-Button erscheint ausschließlich dann, wenn
            das Profil dort wirklich existiert und sich eindeutig diesem Spieler
            zuordnen ließ – bei Hudl über den Abgleich der im Profil hinterlegten
            Hochschule, bei Europlayers über einen eindeutigen Namenstreffer im
            Spielerverzeichnis. Mehrdeutige Treffer werden verworfen statt geraten.
            Instagram-Accounts werden nur angezeigt, wenn sie sich belegen lassen.
            Hudl und Europlayers geben keine heraus – die ausführlichen Bios der
            Hochschulen nennen sie dagegen im Personal-Block unter dem Namen des
            Spielers, und nur von dort stammen die{" "}
            {radarMeta.counts.instagram} Accounts auf dieser Seite. Geraten wird
            keiner.
          </p>
          <p>
            <strong className="text-foreground/70">Wer ist überhaupt verfügbar?</strong>{" "}
            Rund ein Drittel der Liste hatte 2025 noch College-Eligibility und ist
            damit kein Kandidat für sofort – diese Spieler tragen einen Hinweis, ab
            wann sie frühestens zu haben sind, und lassen sich über den Filter
            ausblenden. Ebenfalls markiert: wer bereits in Europa unterschrieben hat,
            wer an eine FBS- oder FCS-Hochschule gewechselt ist und wer in der NFL
            unter Vertrag steht. Diese Spieler bleiben bewusst sichtbar, weil sie
            zeigen, welche Profile sich am Markt tatsächlich durchsetzen.
          </p>
          <p>
            <strong className="text-foreground/70">
              Europäischer Pass: der doppelte Wert eines Imports.
            </strong>{" "}
            Nach § 68 der Bundesspielordnung des AFVD (Fassung Stand 08.12.2024) ist
            Ausländer – und damit auf Spielerpass, Spielberichtsbogen und Trikot mit
            einem „A“ zu kennzeichnen – nur, wer nicht Staatsbürger eines
            EU-Mitgliedstaates oder eines mit der EU assoziierten Staates in Europa
            einschließlich Großbritannien, Israel oder Russland ist. § 69 begrenzt diese
            A-Spieler auf zehn Spielerpässe je Mannschaft und Saison, sechs pro
            Spielberichtsbogen und zwei gleichzeitig auf dem Feld. Ein Spieler mit
            europäischem Pass bringt also College-Produktion mit, ohne einen dieser
            knappen Plätze zu belegen – für einen GFL-Klub der wertvollste Fall
            überhaupt. Diese Spieler sind mit{" "}
            <span className="font-bold text-foreground/70">Kein Importplatz</span>{" "}
            markiert und im Radar filterbar. Markiert wird ausschließlich, wo die
            Staatsangehörigkeit belegt ist – über die Fachpresse, über ein
            Europlayers-Profil oder über die Hometown-Angabe des Colleges. Fehlt der
            Hinweis, heißt das nicht „US-Pass“, sondern „nicht belegt“.{" "}
            <a
              href={safeExternalUrl(
                "https://afvd.de/wp-content/uploads/2024/12/BSO-2025-Aenderungsansicht.pdf",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary"
            >
              Bundesspielordnung (PDF)
            </a>
          </p>
          <p>
            <strong className="text-foreground/70">
              Und wenn der Pass noch fehlt? Die europäische Großmutter zählt.
            </strong>{" "}
            Mehrere europäische Staaten geben ihre Staatsbürgerschaft über die
            Abstammung heraus – bis in die Großelterngeneration, ohne dass der Spieler
            je in Europa gelebt haben muss. Aus einem A-Spieler kann damit binnen
            eines Jahres ein Spieler ohne Kennzeichnung werden. Deshalb sind Spieler
            mit belegter europäischer Abstammung hier mit{" "}
            <span className="font-bold text-foreground/70">EU-Pass möglich</span> bzw.{" "}
            <span className="font-bold text-foreground/70">Pass prüfen</span> markiert
            und im Radar filterbar, jeweils mit dem konkreten Weg. Die wichtigsten
            Routen, Stand {meta.updated}:
          </p>
          <ul className="ml-4 list-disc space-y-1">
            <li>
              <strong className="text-foreground/70">Irland</strong> – ein in Irland
              geborener Großelternteil genügt für den Eintrag ins Foreign Births
              Register; ein Wohnsitz in Irland ist nicht nötig. Die offizielle
              Bearbeitungszeit liegt laut Citizens Information bei rund zwölf Monaten.
              Wer selbst vor dem 1. Januar 2005 in Irland geboren wurde, ist ohnehin
              irischer Staatsbürger.{" "}
              <a
                href={safeExternalUrl(
                  "https://www.citizensinformation.ie/en/moving-country/irish-citizenship/foreign-births-register/",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-primary"
              >
                Citizens Information
              </a>
            </li>
            <li>
              <strong className="text-foreground/70">Deutschland</strong> – § 5 StAG:
              Wer wegen der alten Mütter- und Väterregelungen nicht Deutscher wurde,
              kann die Staatsangehörigkeit durch Erklärung erwerben, und zwar auch als
              Abkömmling. Gebührenfrei, aber befristet: Die Erklärung muss bis zum
              19. August 2031 eingegangen sein.{" "}
              <a
                href={safeExternalUrl("https://www.gesetze-im-internet.de/stag/__5.html")}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-primary"
              >
                § 5 StAG
              </a>
            </li>
            <li>
              <strong className="text-foreground/70">Italien</strong> – seit dem Gesetz
              74/2025 deutlich enger als früher: Der Anspruch reicht nur noch bis zu
              Eltern oder Großeltern, und der Vorfahre muss zum maßgeblichen Zeitpunkt
              ausschließlich italienischer Staatsbürger gewesen sein. Eine
              Urgroßmutter genügt nicht mehr, und die Rechtslage ist weiter in
              Bewegung.{" "}
              <a
                href={safeExternalUrl(
                  "https://consadelaide.esteri.it/en/news/dal_consolato/2025/06/reform-of-citizenship-iure-sanguinis/",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-primary"
              >
                Italienisches Konsulat
              </a>
            </li>
            <li>
              <strong className="text-foreground/70">
                Polen, Ungarn, Litauen, Kroatien und weitere
              </strong>{" "}
              kennen ebenfalls Abstammungsrouten, teils ohne Generationsgrenze, teils
              mit Sprachnachweis. Die Bedingungen unterscheiden sich stark und ändern
              sich; sie gehören im Einzelfall beim zuständigen Konsulat geprüft, nicht
              aus einer Liste übernommen.
            </li>
            <li>
              <strong className="text-foreground/70">Kein Automatismus:</strong> Ein
              Geburtsort in Europa allein verschafft keinen Pass. Kinder von
              US-Soldaten kommen häufig in Deutschland oder Italien zur Welt – beide
              Staaten kennen kein Geburtsortsrecht für Kinder ausländischer Eltern.
              Solche Fälle sind hier als „Pass prüfen“ markiert, nicht als
              Importplatz-frei.
            </li>
          </ul>
          <p>
            Das ist eine Recherchehilfe, keine Rechtsberatung – und sie ersetzt die
            erste Frage im ersten Telefonat nicht, sondern begründet sie: Wo sind die
            Großeltern geboren, und gibt es Papiere darüber? Auf dieser Liste ist die
            Frage bei jedem Spieler offen, bei dem kein Pass-Status steht.
          </p>
          <p>
            <strong className="text-foreground/70">Wichtig vor der Kontaktaufnahme:</strong>{" "}
            Der Kader-Status wurde gegen den NFL Draft 2026 und gegen die Meldungen
            von American Football International geprüft. Undrafted-Free-Agent-Verträge,
            Practice-Squad-Wechsel und Transfers innerhalb des College-Footballs
            lassen sich nicht flächendeckend nachverfolgen – bekannte Fälle sind
            markiert, im Zweifel bitte tagesaktuell prüfen.
          </p>
        </div>
      </div>
    </main>
  );
}
