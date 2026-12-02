---
title: "Positionierung, Informationsarchitektur und Designsystem"
order: 3
---

# Positionierung, Informationsarchitektur und Designsystem

## 1. Digitale Positionierung

**Kernaussage:** *Die BKK Akademie ist der Ort, an dem Mitarbeitende von Krankenkassen ihr Fachwissen erwerben und vertiefen – und ein Haus, in dem man dafür gerne einige Tage bleibt.*

Die Website verbindet die sieben Rollen der Akademie über drei Leitfragen, die jede Seite beantwortet: *Was lerne ich hier? Wann und wie nehme ich teil? Wie ist der Aufenthalt organisiert?* Die Sprache ist sachlich, konkret und kollegial; Superlative und austauschbare Formeln werden vermieden. Kennzahlen stammen ausschließlich aus der bestehenden Website oder dem Programm (z. B. 218 Zimmer, 22 Räume, seit 1975, 140 Seminare).

## 2. Zielgruppen und Einstiege

| Zielgruppe | Hauptziel | Einstieg (max. 2–3 Interaktionen) |
|---|---|---|
| Mitarbeitende der GKV | passendes Seminar finden und anmelden | Startseite → Schnellsuche → Seminar → Anmelden |
| Personalentwicklung | Mitarbeitende qualifizieren | „Ich organisiere Weiterbildung …“ → Personalverantwortliche |
| Führungskräfte | Führungsthemen | Themenbereich Führung & Management |
| Auszubildende, Schüler | Ausbildung verstehen | „Ich interessiere mich für eine Ausbildung“ |
| Tagungsorganisatoren | Raum finden, anfragen | Hauptnavigation Tagungen → Raumfinder → Anfrage |
| Gäste vor Ort | Notfall, Essen, Zeiten | Gäste-Service (mobil optimiert) |
| Bewerbende | Stellen, Datenschutz | Akademie → Karriere |
| Menschen mit Einschränkungen | alles barrierefrei | Skip-Link, Tastatur, Screenreader, Zoom 400 % |

## 3. Informationsarchitektur

```
Weiterbildung (/bildung)            Tagungen (/bildungszentrum/tagungen)
├─ Seminarfinder (140 Seminare)     ├─ Raumfinder & 19 Raumseiten
├─ Themenbereiche (11)              ├─ Bestuhlung & Grundrisse
├─ Fachberater & Lehrgänge          └─ Tagung anfragen (Konfigurator)
├─ Ausbildung & duales Studium
├─ Online-Seminare / Online-Schulungen     Haus & Aufenthalt (/bildungszentrum)
├─ Für Personalverantwortliche      ├─ Zimmer · Gastronomie (3) · Speiseplan
└─ Bildungsbeirat                   ├─ Freizeit · Gäste-Service · Gäste-ABC · Anreise

Akademie (/akademie)                Service (/service)
├─ Über uns · Team · Leitbild       ├─ Aktuelles · Downloads · FAQ
├─ Karriere · Stellenangebote       ├─ Newsletter · Portale · Kontakt
└─ Hausordnung · Hinweisgeber · Prävention     Suche · rechtliche Seiten
```

**Bewusste Entscheidungen**
- Bestehende URLs bleiben erhalten (z. B. `/akademie/gaeste-abc`, `/bildungszentrum/zimmer`) – nur 55 Weiterleitungen nötig.
- Tagungen erhalten einen eigenen Hauptpunkt (zuvor Unterseite des Bildungszentrums), weil sie eine eigenständige Zielgruppe mit eigenem Prozess sind.
- Der Gäste-Service bündelt die für den Aufenthalt wichtigen Informationen aus Gäste-ABC, Gastronomie und Hausordnung.
- Schnellzugriffe: Seminar finden, Portale, Kontakt, Telefon, Suche (Taste „/“).

## 4. Drei Gestaltungsrichtungen und Entscheidung

| Richtung | Idee | Marke | UX | Technik | Bewertung |
|---|---|---|---|---|---|
| A – Editorial Education | redaktionelles Raster, große Regular-Überschriften, viel Weißraum | ★★★ (Handbuch: Überschriften im Regular-Schnitt) | ★★ | ★★★ | trägt die Qualität, allein zu zurückhaltend für Prozesse |
| B – Modern Learning Campus | bildstark, viele Einblicke | ★★ | ★★ | ★★ (Bildgewicht) | Bildbestand reicht nicht für durchgehend bildgeführte Seiten |
| C – Professional Service Experience | Prozesse, Filter, klare Zustände | ★★ | ★★★ | ★★★ | funktional stark, allein austauschbar |

**Gewählt: Kombination A + C („Editorial Service“)** – redaktionelle Typografie und Rhythmus für Inhalte, präzise Service-Muster für Seminarfinder, Raumfinder und Formulare.

**Eigene Handschrift**
- *Doppelbalken*: zwei Parallelogramme im Winkel der Bildmarke als Abschnittsmarke, Seitenkopf-Motiv und Bildanschnitt (das Logo selbst bleibt unverändert)
- *Schrägkanten* der Flächen im Winkel der Bildmarke (Kennzahlen-Band, Abschnittswechsel)
- *Gelbe Linie* (3–6 px) unter Kopf und über Fuß – aus den Dokumentvorlagen des Handbuchs übernommen
- Typografische Indizes statt Kachelraster (nummerierte Einstiege, Themenliste mit Zählern, Terminliste)
- Funktionale Mikrointeraktion: gelber Balken als Hover-/Fokusrückmeldung an Listenzeilen

## 5. Umsetzung des Corporate Designs

| Vorgabe (Handbuch) | Digitale Umsetzung |
|---|---|
| Logo oben rechts auf weißer Fläche | im Kopf rechts, weißer Träger, Schutzzone ≥ ½ Höhe der Bildmarke (14 px bei 168 px Breite) |
| Mindestbreite 20 mm | ≙ ca. 76 CSS-px bei 96 dpi; umgesetzt mit 168 px (Desktop) bzw. 128 px (mobil) |
| Logo nicht verändern | Original-Datei der bisherigen Website (`bkk-akademie-logo_mob.jpg`), nur skaliert; kein Schatten, keine Umfärbung. **Freigabe/Lieferung einer Vektorfassung (SVG) erbeten** |
| Leitfarben Gelb #FFCC00, Grau #707173 | Gelb als Flächen- und Akzentfarbe mit schwarzer Schrift (Kontrast 13,9:1, Fließtextfarbe 12,2:1); Grau #707173 nur auf Weiß (4,9:1), Metatexte in #666666 (5,7:1 auf Weiß, 5,2:1 auf Grau) |
| Akzentfarben sparsam | Rot nur Fehler, Grün nur Erfolg, Blau nur Information, Orange nur Testumgebungs-Hinweise |
| Schwarz als Schriftfarbe, Graustufen 80/60/40/20 % | Text #141414; Neutralskala exakt aus den Tonwertstufen des Handbuchs |
| Frutiger (Druck), Arial (Office) | **Webfont-Lizenz für Frutiger liegt nicht vor.** Eingesetzt: *Source Sans 3* (SIL Open Font License, lokal ausgeliefert, kein Google-Server), humanistische Grotesk mit Frutiger-naher Anmutung; Fallback Arial (metrisch angepasst). Bei vorhandener Frutiger-Weblizenz ist der Austausch eine Zeile im Token `--font` |
| Überschriften Regular, Hervorhebung kursiv | H1/H2 im Regular-Schnitt in großem Grad; kleine Zwischenüberschriften halbfett (wie Arial Bold im Office-Satz) |
| keine Versalien, kein Sperren, keine Schatten | eingehalten |
| linksbündiger Flattersatz, Aufzählung mit Trennstrich | eingehalten (Liste mit „–“) |
| keine Unterstreichungen | **bewusste Abweichung:** Links im Fließtext sind unterstrichen (WCAG 1.4.1, Links nicht nur über Farbe erkennbar) |
| Zeilenabstand ca. 110 % (Druck) | Bildschirm: 155 % für Fließtext, 112 % für Überschriften (Lesbarkeit am Monitor) |

**Kundenfreigaben Design:** Abweichung Linkunterstreichung, Webfont-Ersatz, digitale Ableitungen (Gelb 20 % #FFF6CC, Gelb dunkel #E6B800 für Hover).

## 6. Designsystem (Tokens)

Alle Werte in `src/styles/global.css`.

| Gruppe | Tokens |
|---|---|
| Farben | `--bkk-gelb`, `--bkk-grau`, `--akzent-*`, `--ink`, `--ink-80/60/40/20`, `--papier`, `--papier-2`, `--gelb-hell`, `--gelb-tief` |
| Typografie | `--font`, Skala `--fs--1` bis `--fs-5` (fluid mit `clamp`), `--lh`, `--measure` (68 Zeichen) |
| Abstände | `--s-1` … `--s-10` (4er-Raster) |
| Layout | `--max` 82 rem, `--gutter` fluid, 12-Spalten-Raster, Breakpoints 40/56/64/70 rem |
| Komponenten | Buttons (primär gelb, dunkel, Kontur, klein), Formularfelder, Chips, Checkbox/Radio, Fehlermeldung, Fehlerzusammenfassung, Fortschrittsanzeige, Meldungen (Info/Erfolg/Fehler/Testumgebung), Tabellen mit Scroll-Region, Badges, Akkordeon, Galerie mit Lightbox, Person, Seitenkopf, Brotkrumen |
| Zustände | Hover (gelbe Unterstreichung/Balken), Fokus (3 px schwarz + 7 px gelber Saum), aktiv (gelbe Linie), deaktiviert, Laden (Spinner + aria-busy), Fehler, Erfolg |
| Bewegung | nur funktional, max. 0,2–0,4 s, vollständig deaktiviert bei `prefers-reduced-motion` |
