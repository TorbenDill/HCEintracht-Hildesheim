---
title: "Technische Architektur, CMS, Schnittstellen und Betrieb"
order: 4
---

# Technische Architektur, CMS, Schnittstellen und Betrieb

## 1. Technologie-Stack

| Ebene | Lösung | Begründung |
|---|---|---|
| Framework | **Astro 7.4.14**, TypeScript (strictest) | statische Generierung, kein Client-Framework, JavaScript nur wo nötig |
| Styles | eine CSS-Datei mit Tokens + komponentenweise Scoped CSS | keine CSS-Bibliothek |
| Interaktivität | kleine Vanilla-TS-Module (Navigation, Suche, Seminarfinder, Formulare, Consent, Tracking, Merkliste, Galerie, Einbettungen) | JavaScript übertragen: Startseite 8 KB, Seminarfinder 10 KB (Lighthouse, komprimiert) |
| Bilder | Astro Assets + sharp: AVIF/WebP/JPEG, responsive `srcset`, feste Seitenverhältnisse | Startseite 148 KB gesamt |
| Schrift | Source Sans 3 Variable, lokal, `preload`, metrischer Fallback | CLS 0, keine Drittanbieter |
| Hosting | Netlify (statisches CDN, Edge Functions, Functions, Blobs) | |
| Zugriffsschutz | Edge Function `netlify/edge-functions/gate.ts` | siehe Security-Report |
| Formulare (Test) | Netlify Function `netlify/functions/sandbox.mts` | serverseitige Validierung, keine Speicherung |
| CMS | Decap CMS (Open Source, Git-basiert) | siehe Abschnitt 4 |
| Tests | Playwright (E2E), axe-core, eigene Link-, Reflow- und CSP-Prüfungen | |

**Abhängigkeiten (Laufzeit/Build):** astro, sharp, @fontsource-variable/source-sans-3, @netlify/blobs. Keine Frontend-Bibliotheken. `npm audit`: 0 bekannte Schwachstellen (02.12.2026).

## 2. Projektstruktur

```
bkk-akademie-relaunch/
├─ src/
│  ├─ pages/            Seiten und Routen (URL = Dateipfad, Bestands-URLs erhalten)
│  ├─ layouts/          Base (Kopf, SEO, JSON-LD), Content (Inhaltsseite mit Seitenspalte)
│  ├─ components/       Header, Footer, Consent, Suche, Person, Galerie, FAQ, Photo …
│  ├─ content/          redaktionelle Sammlungen: aktuelles/*.md, speiseplan/*.json
│  ├─ data/             Stammdaten: seminars.json, rooms.json, team.json, faq.json, downloads.json, jobs.json, redirects.json …
│  ├─ legacy/           übernommene Rechtstexte (bereinigtes HTML)
│  ├─ lib/              Seminar-, Raum-, Bild-, Schema- und Such-Logik
│  ├─ scripts/          Client-Module
│  └─ styles/global.css Designsystem
├─ netlify/             edge-functions/gate.ts · functions/sandbox.mts · shared/session.ts
├─ public/              statische Dateien, Downloads (36 PDFs), CMS-Demo (/admin)
├─ scripts/             postbuild (Suchindex, Sitemap, llms.txt, Weiterleitungen, CSP-Prüfung), Link- und Reflow-Prüfung
├─ tests/               Playwright-Szenarien und Barrierefreiheitstests
└─ docs/                diese Dokumentation, URL-Inventar (CSV), Migrationstabelle
```

## 3. Build und Deployment

- `npm run build` = Astro-Build + Postbuild. Der Build **bricht ab**, wenn ein Inline-Skript nicht durch die Content-Security-Policy gedeckt ist.
- Umgebung über `PUBLIC_SITE_ENV`: `test` (Standard, noindex, Sandbox-Hinweise, robots „Disallow: /“) oder `production` (indexierbar, robots mit Sitemap).
- Deployment: Netlify-Projekt `bkk-akademie-relaunch` (Team-Tarif Pro). Empfehlung für den Betrieb: Git-Anbindung (jeder Commit = Deploy-Preview, Produktion nur aus `main`).
- Qualitätssicherung: `npm run typecheck`, `npm run test:links`, `npm run test:reflow`, `npm run test:a11y`, `npm run test:e2e`.

## 4. CMS und redaktionelle Pflege

**Auswahl:** Decap CMS (Open Source, keine Lizenzkosten, Inhalte als Dateien im Git-Repository, Netlify-kompatibel, Freigabe-Workflow „Entwurf → In Prüfung → Bereit“). Alternativen geprüft: TinaCMS (Cloud-Abhängigkeit), Storyblok/Contentful (Lizenzkosten, US-Hosting), Weiterbetrieb TYPO3 headless (hoher Betriebsaufwand).

| Pflegbar ohne Entwickler | Ort | Rolle |
|---|---|---|
| Aktuelles (Text, Datum, Kategorie, PDF, Link) | `src/content/aktuelles` | Redaktion |
| Speiseplan je Kalenderwoche (strukturiert, mobil als HTML) | `src/content/speiseplan` | Gastronomie |
| Team, Funktionen, Telefon, E-Mail | `src/data/team.json` | Personalabteilung |
| Tagungsräume und Ausstattung | `src/data/rooms.json` | Veranstaltungsmanagement |
| FAQ | `src/data/faq.json` | Redaktion |
| Stellenangebote (mit automatischem JobPosting-Markup) | `src/data/jobs.json` | Personalabteilung |
| SEO-Metadaten | Titel/Anreißer der Einträge | Redaktion |

**Seminare werden bewusst nicht im CMS gepflegt** (keine doppelte Datenpflege): Quelle bleibt die Seminarverwaltung Antrago; produktiv werden die Daten per Schnittstelle importiert (Abschnitt 5).

**Rollen und Freigabe (Produktion):** Git-Backend mit Benutzerverwaltung (z. B. GitHub-Organisation oder DecapBridge), Rollen über Repository-Rechte bzw. Verzeichnis-Schutz (CODEOWNERS): Administration (alles), Redaktion (aktuelles, faq), Bildungsbereich (Texte Bildung), Veranstaltungsmanagement (rooms), Gastronomie (speiseplan), Personalabteilung (team, jobs). Veröffentlichung nur über Freigabe (Pull Request) mit automatischen Prüfungen.

**Demo:** `/admin` in der Testumgebung, Backend `test-repo` – Änderungen bleiben im Browser-Tab, keine produktiven Systeme betroffen.

## 5. Schnittstellen und externe Systeme

| System | Heute | In der Testumgebung | Für Produktion benötigt |
|---|---|---|---|
| Antrago Cloud (Seminarverwaltung, Seminar-/Firmenportal) | Verlinkung; Deep-Links je Seminar vorhanden (`Course/Details/Index/RI-cid(…)`) | Seminardaten aus dem veröffentlichten Programm (Stand 12.11.2026); Buchung simuliert; Portal-Links echt | API-Zugang oder regelmäßiger Export (JSON/CSV/XML) mit Seminar-ID, Terminen, freien Plätzen, Buchungs-Deep-Link; Klärung Lizenz/Datenschutz mit dem Anbieter. Ohne API: Übergabe per Deep-Link an das Seminarportal (`seminar_booking_redirect`) |
| Lernplattform KV@kademie (Moodle) | Login-Link | Link | – |
| Newsletter (sendcockpit) | Formular des Anbieters | simuliert (Double-Opt-in-Text) | API-Schlüssel serverseitig, Double-Opt-in beim Anbieter |
| Kontakt-/Tagungsanfragen | E-Mail/Formular | Netlify Function, keine Speicherung | Zustellung per E-Mail (SMTP der Akademie) oder Ticketsystem; Aufbewahrung nach Löschkonzept |
| Microsoft Forms (Schaden, Fehlzeit, Mittagessen) | Links | Links (unverändert) | ggf. Ablösung durch eigene Formulare |
| Hinweisgebersystem (vispato) | Link | Link | – |
| Vimeo/Livid | eingebettet | Zwei-Klick-Lösung nach Einwilligung | – |
| Google Maps | eingebettet (mit Consent) | ersetzt durch Routenlink (kein Datentransfer) | – |

## 6. Umgebungsvariablen (ohne Werte)

| Name | Zweck | Ort |
|---|---|---|
| `SITE_PASSWORD` | Passwort der Projektvorschau | Netlify, als Secret, Scope Functions/Runtime |
| `SESSION_SECRET` | HMAC-Schlüssel für Sitzungscookies | Netlify, Secret |
| `PUBLIC_SITE_ENV` | `test` / `production` | netlify.toml bzw. Build-Kontext |
| `PUBLIC_GA4_ID` | GA4-Mess-ID (nur Produktion) | Netlify (öffentlich, kein Geheimnis) |

## 7. Tracking-Architektur

- Eigene Tracking-Schicht `src/scripts/analytics.ts`; GA4 wird **nur** in Produktion **und** nach Einwilligung „Statistik“ geladen; IP-Kürzung, Signals/Werbefunktionen aus.
- Allowlist für Parameter – Formularinhalte, Namen, E-Mails gelangen nie in Ereignisse.
- Testumgebung: kein Versand; Ereignisse sichtbar mit `?debug=analytics`.
- Ereignisse: `seminar_search`, `seminar_filter`, `seminar_view`, `seminar_booking_start`, `seminar_booking_redirect`, `seminar_booking_complete` (nur Sandbox-/API-Bestätigung, nie ein Link-Klick), `seminar_bookmark`, `conference_room_view`, `conference_room_search`, `conference_inquiry_start`, `conference_inquiry_submit`, `contact_form_submit`, `newsletter_signup`, `site_search`, `faq_interaction`, `download`, `portal_click`, `phone_click`, `email_click`, `video_start`, `job_application_redirect`.
- Conversions (Vorschlag): Tagungsanfrage, Seminaranmeldung/Interessentenliste (bei API-Bestätigung), Kontaktanfrage, Newsletter-Bestätigung.
- Vor Einrichtung: vorhandene GA4-/GTM-Properties prüfen, keine Doppelimplementierung; Test- und Produktionsdaten über getrennte Properties bzw. Debug-Modus.

## 8. Weiterleitungen

55 explizite 301-Regeln (`src/data/redirects.json` → `dist/_redirects`), keine Ketten, keine Pauschalweiterleitung auf die Startseite. Alle übrigen Bestands-URLs bleiben unverändert. Vollständige Tabelle: `docs/daten/migrationstabelle.md`.

## 9. Backup und Wiederherstellung

- Quellcode und alle Inhalte im Git-Repository (vollständige Historie = Inhaltsbackup).
- Netlify hält jede Bereitstellung unveränderlich vor; Fehler werden durch einen korrigierten Commit behoben (kein manuelles Zurücksetzen nötig).
- Downloads und Bilder liegen im Repository; für sehr große Mediensammlungen später ggf. Git LFS oder Netlify Blobs.
- Empfehlung: zusätzliche Spiegelung des Repositorys in die eigene Infrastruktur der BKK Akademie.
