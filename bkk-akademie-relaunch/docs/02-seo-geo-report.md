---
title: "SEO- und GEO-Ausgangsreport"
order: 2
---

# SEO- und GEO-Ausgangsreport

**Stand:** 02.12.2026

## 1. Datengrundlage und Grenzen

| Quelle | Verfügbar? | Hinweis |
|---|---|---|
| Google Search Console, GA4, Bing Webmaster Tools | nein | kein Zugang; Freigabe durch die BKK Akademie erforderlich |
| Sistrix, Ahrefs, Semrush, SE Ranking, Keyword Planner | nein | in dieser Umgebung nicht autorisiert (Ahrefs/Similarweb-Konnektor wäre nach Anmeldung nutzbar) |
| ChatGPT Search, Google AI Overviews/AI Mode, Copilot, Perplexity, Gemini | nein | keine automatisierte Abfrage möglich – **es wurden keine KI-Antworten getestet**, daher werden auch keine Erwähnungen behauptet |
| Websuche des Analysewerkzeugs | ja | Suchindex mit US-Fokus; nicht identisch mit Google.de, Ergebnisse daher nur als Indiz |
| Crawl der eigenen Website, Lighthouse | ja | siehe Bestandsaufnahme |

**Suchvolumina werden in diesem Report bewusst nicht angegeben**, weil keine belastbare Datenquelle vorlag. Die Priorisierung erfolgt nach Suchintention, fachlicher Passung und Wettbewerbsdichte.

## 2. Aktuelle Sichtbarkeit (Indizien)

| Test (02.12.2026) | Ergebnis |
|---|---|
| Websuche „BKK Akademie Rotenburg“ | Treffer nur über Dritte (Cvent-Venue-Eintrag, Stellenanzeigen von BKKs, Prüfungsladung des BAS) – **keine Seite der eigenen Domain** in den Ergebnissen |
| Websuche `site:bkk-akademie.de` | keine Seite der Domain im Index des Werkzeugs |
| Websuche „Weiterbildung Krankenkasse Seminare …“ | AOK-Seminarseiten, Haufe Akademie, IU Akademie – BKK Akademie nicht sichtbar |
| Websuche „Tagungshotel Rotenburg an der Fulda Tagungsräume“ | Göbel’s Hotel Rodenberg, Göbel’s Posthotel, tagungshotel.com, Dorint Bad Brückenau, Jugendherberge – BKK Akademie nicht sichtbar |
| Websuche „Fachberater Krankengeldfallmanagement Seminar“ | kein Anbieter mit genau diesem Angebot gefunden – **Content-Lücke im Markt, die die BKK Akademie besetzen kann** |

Technische Ursachen auf der bestehenden Website, die Sichtbarkeit nachweislich begrenzen: keine Sitemap, keine robots.txt, Seminarinhalte nur extern bzw. als PDF, generische Titel mit „- deutsch“, fehlende Beschreibungen, keine strukturierten Daten.

## 3. Keyword-Cluster und Suchintention

| Cluster | Beispiele (inkl. Longtail) | Intention | Zielseite neu |
|---|---|---|---|
| Marke | BKK Akademie, BKK Akademie Rotenburg, BKK Akademie Seminare/Seminarfinder/Tagungen | navigational | Startseite, Seminarfinder, Tagungen |
| GKV-Weiterbildung allgemein | Weiterbildung Krankenkasse, Weiterbildung GKV, Seminare für Krankenkassen, Fortbildung Sozialversicherung | informational/kommerziell | /bildung, /bildung/seminarfinder |
| Fachthemen (stark, wenig Konkurrenz) | Seminar Krankengeld, Krankengeldfallmanagement Fortbildung, Reha-Fallmanagement Seminar, Seminar § 116 SGB X Regress, Morbi-RSA Seminar, Hilfsmittelmanagement Seminar, Familienversicherung Seminar, Beitragseinzug Insolvenzrecht Krankenkasse | transaktional | 11 Themenseiten /bildung/themen/…, 140 Seminarseiten |
| Abschlüsse | Krankenkassenfachwirt Lehrgang, Fachwirt Management und Führung Krankenkasse, Fachberater Leistungen, Sachkundelehrgang Rentenberater § 4 RDV | transaktional | /bildung/fortbildung (mit Sprungmarken) |
| Ausbildung | Ausbildung Sozialversicherungsfachangestellte BKK, duales Studium Gesundheitsökonomie BKK | informational | /bildung/ausbildung, /bildung/kooperation |
| E-Learning | Datenschutzschulung Krankenkasse, Compliance-Schulung GKV, KI-Schulung Krankenkasse | transaktional | /bildung/online-schulungen |
| Führung | Führungskräfteentwicklung Krankenkasse, Teamleitung Seminar, Führen auf Distanz Seminar | kommerziell | /bildung/themen/fuehrung-und-management |
| Tagungen regional | Tagungshotel Rotenburg an der Fulda, Tagungsräume Osthessen, Seminarhotel Hessen, Tagung mit Übernachtung Hessen | transaktional | /bildungszentrum/tagungen, Raumfinder, Raumseiten |
| Gäste | BKK Akademie Speiseplan, Anreise, WLAN, Check-in | navigational | /gaeste, /bildungszentrum/speiseplan, /akademie/gaeste-abc |

Die vollständige Zuordnung Seite ↔ Keyword ergibt sich aus Titel und Beschreibung jeder Seite (siehe Sitemap); jede Seminar- und Themenseite trägt das Fachthema im Title, in der H1 und in den strukturierten Daten.

## 4. Wettbewerbsanalyse

Grundlage: Websuche am 02.12.2026 und Sichtung der jeweiligen Angebote (keine Lighthouse-Messung der Wettbewerber; diese ist als Folgeschritt empfohlen).

| Wettbewerber | Segment | Beobachtung | Differenzierung BKK Akademie |
|---|---|---|---|
| AOK-Seminare für Arbeitgeber (aok.de/fk) | Seminare Sozialversicherung | starke Sichtbarkeit, regional gegliedert, Zielgruppe Arbeitgeber | Zielgruppe *Krankenkassen-Mitarbeitende*, tiefere Fachthemen |
| AOK-Bildungszentren (z. B. Bayern, Baden-Württemberg) | Ausbildung SoFa | trägerintern | BKK-übergreifend für alle Betriebskrankenkassen |
| Haufe Akademie | Seminare Sozialversicherung/Personal | sehr stark in SEO, breite Kataloge | Spezialisierung GKV-Sachbearbeitung, Übernachtung im Haus |
| IU Akademie | Online-Module GKV/Gesundheitsökonomie | hochschulnah, online | Präsenz + Praxisnähe + Prüfungen |
| VWA (w-vwa.de) | Web-Seminare Krankengeld | einzelne Termine | modularer Krankengeldfallmanagement-Pfad |
| TÜV Akademie | BEM/Fallmanagement | stark bei BEM | Krankengeld-/Reha-Fallmanagement aus Kassensicht |
| FAW gGmbH | Fachberater psychische Gesundheit | Nischenqualifikation | eigene Fachberater-Bildungsgänge mit Prüfung |
| BSA-Akademie | Fernlehrgänge BGM | Fernlernen | Präsenz in Rotenburg |
| Göbel’s Hotel Rodenberg (Rotenburg) | Tagungshotel | 26–28 Räume (Quellen widersprüchlich), bis 450 Personen, eigene Arena | Tagungen mit Bildungsfokus, Vollverpflegung, 218 Zimmer, ruhige Lernatmosphäre |
| Göbel’s Posthotel Rotenburg | Tagungshotel | 4 Räume, bis 150 Personen | größere Raumvielfalt, Gruppenräume |
| Dorint Tagungshotel Bad Brückenau | Tagungshotel Region | Online-Raumübersicht vorhanden | Raumfinder mit Kapazität je Bestuhlung |
| Jugendherberge Rotenburg | Gruppenunterkunft | günstige Gruppenreisen | professionelle Tagungstechnik, Einzelzimmer |

**Ableitung:** Die BKK Akademie ist der einzige Anbieter, der GKV-Fachweiterbildung, Abschlüsse, Ausbildung und ein Tagungshaus mit 218 Zimmern verbindet. Diese Kombination und die Fachtiefe (z. B. Krankengeldfallmanagement in acht Modulen) sind die Differenzierungsmerkmale – nicht der Preis.

## 5. GEO – Generative Engine Optimization

Da keine KI-Systeme abgefragt werden konnten, wurden die **Voraussetzungen** für eine Nennung umgesetzt und messbar gemacht:

- Eindeutige Organisationsdefinition (Startseite, /akademie, JSON-LD `EducationalOrganization` mit Gründungsjahr, Adresse, Themen)
- Jede Fachfrage hat eine eigene, zitierfähige Seite mit klarer Überschrift, Zielgruppe, Lernzielen und Quelle („Weiterbildungsprogramm, Stand 12.11.2026“)
- FAQ als `FAQPage`, Seminare als `Course`/`CourseInstance`, Räume als `MeetingRoom`, Haus als `LodgingBusiness`, Restaurant mit Öffnungszeiten, Nachrichten als `NewsArticle`, Personen mit Funktion
- Konsistente Unternehmensdaten (NAP) auf allen Seiten
- Aktualisierungsdaten (`dateModified`) auf Speiseplan, Nachrichten, rechtlichen Seiten
- `llms.txt` als ergänzendes Experiment (kein etablierter Rankingfaktor, keine Garantie)
- Inhalte ohne JavaScript vollständig lesbar (statisch generiert)

**Testplan nach Livegang (monatlich):** die im Auftrag genannten sieben Fragen in ChatGPT Search, Google AI Overviews/AI Mode, Copilot, Perplexity und Gemini stellen; je Frage Datum, Antwort, Erwähnung, genannte Wettbewerber und verlinkte Quellen protokollieren (Vorlage im Abschlussbericht).

## 6. Priorisierte Maßnahmen

| Prio | Maßnahme | Status |
|---|---|---|
| 1 | Seminare als indexierbare Einzelseiten (140) + 11 Themenseiten | umgesetzt |
| 1 | robots.txt, XML-Sitemap, Canonicals, Titel/Beschreibungen je Seite | umgesetzt |
| 1 | Weiterleitungen aller Alt-URLs inkl. PDFs (55 Regeln) | umgesetzt, live getestet |
| 2 | Strukturierte Daten (siehe Abschnitt 5) | umgesetzt |
| 2 | Lehrgänge und E-Learning als eigene Inhalte | umgesetzt |
| 2 | Search Console/Bing einrichten, Sitemap einreichen | nach Livegang (Freigabe) |
| 3 | Google-Unternehmensprofil pflegen (Kategorie Bildungszentrum + Tagungsstätte) | Kundenaufgabe |
| 3 | Fachbeiträge zu Rechtsänderungen (z. B. Hybrid-DRG, Krankengeld) | Content-Strategie |
| 3 | Einträge in Tagungsportalen (Cvent-Eintrag existiert bereits) aktualisieren | Kundenaufgabe |

## 7. Realistische Ziele (ohne Ranking-Garantie)

| Zeitraum | Ziel |
|---|---|
| 3 Monate | alle 220+ Seiten indexiert; Markensuche zeigt eigene Domain mit Sitelinks; erste Impressionen für Seminartitel |
| 6 Monate | Top-10 für spezifische Fachthemen-Kombinationen (z. B. „Seminar Krankengeldfallmanagement“, „Fachberater Reha-Fallmanagement“); messbare Tagungsanfragen über das Formular |
| 12 Monate | Sichtbarkeit für regionale Tagungsbegriffe in Osthessen; regelmäßige Nennung in KI-Antworten zu GKV-Weiterbildung (per Testprotokoll belegt) |
