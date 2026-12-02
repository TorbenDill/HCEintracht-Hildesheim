---
title: "Qualitätsberichte: Performance, Barrierefreiheit, UX, Security, Tests"
order: 5
---

# Qualitätsberichte

Alle Messungen am **02.12.2026**. Werkzeuge: Lighthouse 12.8.2 (Chromium headless, Standard-Drosselung für mobil), Playwright 1.65.2, axe-core 4.14.1, eigene Prüfskripte. Es handelt sich um **Labormessungen**; Felddaten (CrUX) entstehen erst nach dem Livegang mit echten Nutzern.

## 1. Performance-Report

### 1.1 Live-Testumgebung (Netlify-CDN, mit Sitzung)

| Seite | Gerät | Perf. | A11y | Best Pr. | SEO* | FCP | LCP | TBT | CLS | Serverantwort |
|---|---|---|---|---|---|---|---|---|---|---|
| Startseite | mobil | **100** | 100 | 100 | 69* | 0,9 s | 1,7 s | 0 ms | 0 | 40 ms |
| Startseite | Desktop | **100** | 100 | 100 | 69* | 0,3 s | 0,4 s | 0 ms | 0 | 40 ms |
| Seminarfinder (140 Einträge) | mobil | **98** | 100 | 100 | 69* | 1,3 s | 1,6 s | 140 ms | 0 | 70 ms |
| Seminarfinder | Desktop | **100** | 100 | 100 | 69* | 0,4 s | 0,4 s | 0 ms | 0,007 | 70 ms |
| Tagungen | mobil | **100** | 100 | 100 | 69* | 1,0 s | 1,5 s | 0 ms | 0 | 140 ms |
| Tagungen | Desktop | **100** | 100 | 100 | 69* | 0,3 s | 0,4 s | 0 ms | 0 | 70 ms |

\* SEO 69 ist **beabsichtigt**: Die Testumgebung ist per `noindex` und robots.txt von der Indexierung ausgeschlossen (Lighthouse-Audit „is-crawlable“). Ohne diese Sperre: siehe 1.2.

### 1.2 Isolierter Produktions-Testbuild (`PUBLIC_SITE_ENV=production`, lokal, gzip)

| Seite | mobil P/A/BP/SEO | Desktop P/A/BP/SEO | LCP mobil | CLS |
|---|---|---|---|---|
| Startseite | 99/100/100/**100** | 100/100/100/**100** | 2,0 s | 0 |
| Seminarfinder | 99/100/100/100 | 100/100/100/100 | 2,0 s | 0–0,007 |
| Seminardetail | 99/100/100/100 | 100/100/100/100 | 1,6 s | 0,009 |
| Tagungen | 96/100/100/100 | 100/100/100/100 | 2,6 s | 0,004 |
| Raumfinder | 100/100/100/100 | 100/100/100/100 | 1,6 s | 0,01 |
| Tagungsanfrage | 99/100/100/100 | 100/100/100/100 | 1,6 s | 0,056 |
| Gäste-Service | 100/100/100/100 | 100/100/100/100 | 1,5 s | 0,004 |
| Team | 100/100/100/100 | 100/100/100/100 | 1,7 s | 0 |
| Downloads | 100/100/100/100 | 100/100/100/100 | 1,7 s | 0 |
| Kontakt | 99/100/100/100 | 100/100/100/100 | 1,7 s | 0,007 |

Lokal ohne CDN sind die mobilen LCP-Werte etwas höher als live; die Tagungsseite (96) lädt ein großes Kopfbild – Zielwert 100 wird live erreicht.

### 1.3 Vorher – Nachher (Startseite, gleiche Messmethode)

| Kennzahl | Bestand | Relaunch (live) | Veränderung |
|---|---|---|---|
| Performance mobil | 64 | 100 | +36 |
| LCP mobil | 5,6 s | 1,7 s | −70 % |
| Total Blocking Time mobil | 300 ms | 0 ms | −100 % |
| Übertragene Daten | 2.726 KB | 148 KB | −95 % |
| Accessibility | 93 / 90 | 100 / 100 | |
| Best Practices | 71 / 74 | 100 / 100 | |
| Drittanbieter-Anfragen | Consentmanager, Overlay, Chatbot u. a. | 0 | |

### 1.4 Performance-Budget

| Seitentyp | JS (komprimiert) | CSS | Gesamt initial | Ist (Lighthouse) |
|---|---|---|---|---|
| Inhaltsseite | ≤ 30 KB | ≤ 15 KB | ≤ 500 KB | 8–10 KB JS, 8–9 KB CSS, 58–150 KB gesamt |
| Startseite | ≤ 30 KB | ≤ 15 KB | ≤ 700 KB | 8 KB JS, 148 KB gesamt |
| Seminarfinder | ≤ 60 KB | ≤ 15 KB | ≤ 800 KB | 10 KB JS, 127 KB gesamt (HTML mit allen 140 Seminaren 73 KB) |
| Suche (bei Bedarf geladen) | Index ≤ 150 KB | – | – | 105 KB komprimiert, erst beim Öffnen der Suche |
| Webfont | 1 Datei | – | ≤ 40 KB | 28 KB |

Maßnahmen: statische Generierung, AVIF/WebP mit `srcset`, LCP-Bild `fetchpriority=high`, Lazy Loading unterhalb des sichtbaren Bereichs, Font-Preload mit metrischem Fallback (CLS 0), unveränderliche Asset-Caches (1 Jahr), keine externen Skripte, keine Bibliotheken.

## 2. Accessibility-Report (Ziel WCAG 2.2 AA)

### 2.1 Automatisierte Prüfung
- **axe-core:** 32 Seiten × 2 Viewports = **64/64 Prüfungen ohne Verstoß** (Regelsätze wcag2a/aa, wcag21a/aa, wcag22aa, best-practice). Während der Prüfung gefundene und behobene Verstöße: Kontrast eines Wochentags im Speiseplan, `role=status` an Überschrift, doppelte Landmark-Bezeichnung, Zielgröße von Telefonlinks, ungültiges Listenelement in der Suche.
- **Lighthouse Accessibility:** 100 auf allen 20 gemessenen Seiten-/Geräte-Kombinationen (behoben: Such-Button ohne Namen mobil, Kontrast Footer-Button).
- **Reflow:** 224 Seiten × 11 Breiten (320 bis 2560 px) ohne horizontales Scrollen (`npm run test:reflow`).

### 2.2 Manuelle und halbautomatische Prüfungen
| Kriterium | Ergebnis |
|---|---|
| Tastaturbedienung | Skip-Link, Mega-Menü (Enter/Escape/Fokusverlust), mobiles Menü und Suche als `<dialog>` mit Fokusfalle, Suche per „/“; per E2E-Test abgesichert |
| Fokus | stets sichtbar (3 px schwarz + 7 px gelber Saum), auch in Hochkontrastmodus |
| Formulare | sichtbare Labels, Pflichtfeldkennzeichnung, Fehlerzusammenfassung mit Sprunglinks, Fehlermeldungen per `aria-describedby`, Statusmeldungen per `aria-live`, kein Captcha |
| Farbe | Informationen nie nur über Farbe (Fehler mit Symbol und Text, aktive Filter mit Häkchen) |
| Bewegung | `prefers-reduced-motion` deaktiviert alle Übergänge |
| Medien | externe Videos nur nach Klick; Bildergalerie mit Alternativtexten und Tastaturnavigation |
| Screenreader | Struktur mit NVDA/VoiceOver **noch nicht** manuell getestet – Barrierebaum über Playwright-Accessibility-Snapshots geprüft. Manueller Screenreader-Test vor Livegang empfohlen (Checkliste) |
| PDFs | 17 von 36 PDFs ohne Tags (Bestand) – Kerninhalte zusätzlich als HTML; Neuauflage barrierefreier PDFs empfohlen |

### 2.3 Rechtsrahmen
Die BKK Akademie GmbH ist eine Gesellschaft der Betriebskrankenkassen unter Aufsicht des Bundesamts für Soziale Sicherung. Ob sie als öffentliche Stelle der **BITV 2.0** unterliegt oder (für Online-Buchungen von Dienstleistungen an Verbraucher) dem **BFSG**, ist rechtlich zu klären. Die Umsetzung zielt auf WCAG 2.2 AA / EN 301 549 und erfüllt damit beide Pfade technisch; die Erklärung zur Barrierefreiheit liegt als Entwurf vor (`/barrierefreiheit`).

## 3. UX-, UI- und Universal-Design-Report

| Zielgruppe | Aufgabe | Bestand | Relaunch |
|---|---|---|---|
| Seminarteilnehmende | Krankengeld-Seminar finden und anmelden | Wechsel ins externe Portal, Inhalte nur im PDF | Startseite → Suche → Detail → 3-Schritt-Anmeldung (E2E-getestet) |
| Personalentwicklung | Seminare vergleichen | nicht möglich | Merkliste, Filter nach Zielgruppe, teilbare Suchlinks |
| Tagungsorganisation | Raum für 100 Personen in Reihen | Bildtabelle lesen | Raumfinder liefert passende Räume, Anfrage mit vorbefüllten Werten |
| Gäste | Notfallnummer, Speiseplan heute | lange Seite / PDF | Gäste-Service: Nummern oben, Speiseplan mit „heute“, Öffnungszeiten |
| Bewerbende | Stellen | Hinweis + externes Portal | dto. + Initiativbewerbung, Ansprechpersonen |
| geringe digitale Erfahrung | Orientierung | Fachbegriffe ohne Erklärung | Einstiege in Alltagssprache („Ich möchte …“), Portale erklärt |

**Gestalterische Selbstkritik:** Erste Fassungen wirkten in Teilen zu zurückhaltend und listenlastig. Ergänzt wurden daraufhin die Signet-Geometrie in jedem Seitenkopf, Schrägkanten, ein gelbes Kennzahlen-Band und asymmetrische Bildkompositionen. Bewusst vermieden: Kachelraster, Verläufe, Glas-Effekte, Dauer-Animationen, Chatbot, erfundene Testimonials. Offener Punkt: Der Bildbestand ist teils älter und im Seitenverhältnis 1680 × 504 – ein aktuelles Fotoshooting (Menschen in Seminarsituationen, Außenansicht, Team) würde die Wirkung deutlich steigern.

## 4. Security-Report

### 4.1 Zugriffsschutz der Testumgebung
| Prüfung | Ergebnis (live getestet) |
|---|---|
| Startseite, Unterseiten, Downloads, Suchindex, Sitemap, CMS ohne Sitzung | **401**, Login-Seite, `X-Robots-Tag: noindex` |
| API ohne Sitzung | 401 (Edge) + zusätzliche Prüfung in der Function |
| Passwort in HTML/JS | nicht enthalten (Umgebungsvariable, serverseitiger Vergleich in konstanter Zeit) |
| Fehlversuche | Verzögerung + Sperre nach 10 Fehlversuchen je IP für 15 min (Netlify Blobs) |
| Sitzung | HttpOnly, Secure, SameSite=Lax, HMAC-SHA-256 signiert, 8 h, Abmelden möglich |
| Fail-closed | fehlende Konfiguration → 503, kein ungeschützter Zugriff |
| Öffentlich nur | Login-Assets (Logo, Foto, Schrift, Favicon) und `robots.txt` |

**Hinweis:** Das Passwort „BKK“ ist sehr kurz und nur für eine zeitlich begrenzte Präsentation ohne sensible Daten geeignet. Alternative mit höherem Schutz: Netlify-Team-Login (SSO) oder ein längeres Passwort.

### 4.2 OWASP-Top-10-Abgleich
| Risiko | Maßnahme |
|---|---|
| Injection / XSS | statisches HTML; alle dynamischen Ausgaben im Client escaped (`highlight`, `RichText`); CSP ohne `unsafe-inline` für Skripte (Hash-basiert, Build bricht bei Verstoß ab) |
| CSRF | Herkunftsprüfung (`Origin`) und SameSite-Cookie an der API |
| Broken Access Control | Prüfung auf Edge **und** in der Function |
| Security Misconfiguration | CSP, HSTS, X-Frame-Options DENY, frame-ancestors none, nosniff, Referrer-Policy, Permissions-Policy, COOP |
| Vulnerable Components | `npm audit`: **0 Schwachstellen** nach Update auf Astro 7.4.14 / sharp 0.35.6 (vorher 1 kritisch, 3 hoch – nur Build-Zeit) |
| Formularmissbrauch | Allowlist-Validierung, Längenlimits, Honeypot, Mindestausfüllzeit, Rate-Limit (Plattform + Instanz), max. 20 KB |
| Information Disclosure | Logs ohne Inhalte; Fehlerseiten ohne technische Details |
| Secrets | keine Geheimnisse im Repository oder Bundle (geprüft per Suche im Build) |

**Verbleibende Risiken:** CSP erlaubt `style-src 'unsafe-inline'` (Astro-Scoped-Styles; geringes Risiko). Die CMS-Demo benötigt `unsafe-eval` (nur `/admin`, nur Test). Decap CMS wird in der Demo von unpkg geladen – produktiv lokal bündeln.

### 4.3 Bestandsseite (passiv)
Fehlende Sicherheitsheader (HSTS, CSP, Clickjacking-Schutz, Referrer-Policy); zahlreiche Drittanbieter-Skripte; jQuery-basierter Stack. Keine aktiven Tests durchgeführt.

## 5. Funktionale Tests (E2E)

Playwright gegen die **Live-Testumgebung**, Projekte „Desktop Chrome“ und „Pixel 7“ (Android-Emulation): **40/40 bestanden**.

| Szenario | Inhalt | Ergebnis |
|---|---|---|
| 1 Seminarteilnehmer | Suche, Filter, Detail, vollständige Testbuchung mit Bestätigung | ✓ |
| 2 Personalentwickler | Merkliste, Vergleich, Interessentenliste, Pflichtfeldfehler | ✓ |
| 3 Tagungsorganisator | Raumfinder 100 Personen Reihen → Anfrage mit Übernachtung → Bestätigung „keine Reservierung“ | ✓ |
| 4 Gast mobil | Notfallnummern, Gäste-ABC-Suche, Speiseplan, Anreise | ✓ |
| 5 Bewerber | Stellenangebote, Bewerberdatenschutz | ✓ |
| 6 Tastatur | Skip-Link, Menü per Tastatur, Escape, Suche per „/“ | ✓ |
| 7 Redaktion | CMS-Demo, Anmeldung, Sammlungen, Speiseplan-Eintrag | ✓ |
| 8 Zugriffsschutz | 5 Ressourcen + API ohne Login, falsches Passwort, Abmelden | ✓ |
| 9 Datenschutz | Ablehnen, keine Drittanbieter-Anfragen, nur Sitzungscookie, nachträgliche Einwilligung lädt Video | ✓ |
| 10 Fehlerfälle | keine Treffer, 404, 301-Weiterleitungen, Schnittstelle nicht erreichbar (Eingaben bleiben), abgelaufene Sitzung | ✓ |

Weitere automatisierte Prüfungen: 36.000+ interne Verweise inkl. Sprungmarken (0 Fehler), CSP-Abdeckung aller Inline-Skripte, Typprüfung (0 Fehler).

### 5.1 Browser-Kompatibilität
| Browser | Status |
|---|---|
| Chrome/Chromium Desktop | **getestet** (E2E, Lighthouse, axe) |
| Android Chrome | **emuliert** (Pixel 7, Playwright) |
| Microsoft Edge | nicht separat getestet (Chromium-Basis, gleiche Engine) |
| Firefox | **nicht getestet** (Engine in der Umgebung nicht verfügbar) |
| Safari / iOS Safari | **nicht getestet** (WebKit nicht verfügbar) – vor Livegang auf echten Geräten prüfen |

Verwendete Webstandards (`<dialog>`, `:has` nicht verwendet, CSS `clip-path`, `aspect-ratio`) werden von allen aktuellen Browsern unterstützt.
