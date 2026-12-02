---
title: "Projektabschlussbericht Website-Relaunch"
order: 0
---

# Projektabschlussbericht – Website-Relaunch BKK Akademie GmbH

**Stand:** 02.12.2026 · **Testumgebung:** https://bkk-akademie-relaunch.netlify.app (passwortgeschützt) · **Status:** präsentationsbereit, Livegang vorbereitet (nicht durchgeführt)

## 1. Executive Summary

**Ausgangssituation.** Die bisherige TYPO3-Website informierte gut über Haus und Gastronomie, ließ Besucherinnen und Besucher beim Kernprodukt aber allein: Seminare waren nur über ein externes Portal oder ein 174-seitiges PDF erreichbar, Tagungsräume nur als Bild beschrieben, Anfragen nur per E-Mail möglich. Mobil lud die Startseite 2,7 MB und erreichte im Lighthouse-Performancetest 64 Punkte; robots.txt und Sitemap fehlten, Sicherheitsheader ebenso.

**Ergebnis.** Eine neue, statisch generierte Website mit 228 Seiten, die alle relevanten Inhalte übernimmt und die drei wichtigsten Nutzerprozesse – *Seminar finden und anmelden*, *Tagung planen und anfragen*, *Aufenthalt organisieren* – durchgängig abbildet. Die Gestaltung setzt das Corporate Design konsequent um (Logo oben rechts auf Weiß, Gelb als Leitfarbe, Regular-Überschriften) und entwickelt aus der Geometrie der Bildmarke eine eigene, wiedererkennbare Bildsprache.

**Strategische Neupositionierung.** Die Akademie tritt als Fachinstanz der GKV-Weiterbildung auf, die zugleich ein Tagungshaus betreibt: Jedes der 140 Seminare hat eine eigene, auffindbare Seite mit Zielgruppe, Lernzielen, Terminen und Gebühr; Fachberater-Lehrgänge, Abschlüsse und E-Learning sind erstmals als Webinhalte beschrieben.

**Nutzen**
- *für die BKK Akademie:* Sichtbarkeit in Suchmaschinen und KI-Systemen für Fachthemen, weniger Telefon- und E-Mail-Rückfragen, strukturierte Anfragen, geringe Betriebskosten (keine Lizenzen, statisches Hosting).
- *für Seminarteilnehmende:* Seminar in 2–3 Klicks, Merkliste, teilbare Suchen, mobile Bedienung, klare Organisation (Anreise, Zimmer, Storno).
- *für Tagungsorganisatoren:* Raumfinder mit belegten Kapazitäten, Konfigurator mit Zusammenfassung.
- *für die Redaktion:* Pflege von Nachrichten, Speiseplan, Team, Räumen, FAQ und Stellen ohne Entwickler; Seminardaten ohne Doppelpflege.

## 2. Statusübersicht aller Ergebnisse

Legende: ✅ vollständig umgesetzt und getestet · 🔌 umgesetzt, noch nicht extern angebunden · 🧪 als Sandbox testbar · 📝 Kundenfreigabe erforderlich · ⏳ technisch offen

| # | Ergebnis | Status | Nachweis |
|---|---|---|---|
| 1 | Erreichbarer Netlify-Link | ✅ | https://bkk-akademie-relaunch.netlify.app |
| 2 | Passwortschutz „BKK“ (serverseitig, Edge) | ✅ | Security-Report 4.1, E2E Szenario 8 |
| 3 | Vollständige, moderne Website (228 Seiten) | ✅ 📝 | Gestaltung zur Freigabe |
| 4 | Alle relevanten Unterseiten (60 Bestandsseiten + neue) | ✅ | Migrationstabelle: 107 Alt-URLs, alle mit Ziel |
| 5 | Seminarfinder | 🧪 🔌 | Filter, Suche, Merkliste, Teilen – Daten aus Programm 11/2026; Antrago-Anbindung offen |
| 6 | Seminarbuchungsprozess | 🧪 | 3 Schritte + Interessentenliste, simuliert, keine Buchung/E-Mail |
| 7 | Tagungsanfrage-Prozess | 🧪 | 4 Schritte mit Zusammenfassung, simuliert |
| 8 | Websiteweite Suche | ✅ | 420 Einträge, Synonyme, Fehlertoleranz, Hervorhebung |
| 9 | Weitere Funktionen (Kontakt, Newsletter, Downloads, Galerien, Videos, FAQ, Portale, Breadcrumbs, Consent, mobiles Menü, Fehlerseiten) | ✅ / 🧪 (Formulare) | E2E 40/40 |
| 10 | SEO- und GEO-Report | ✅ | `02-seo-geo-report` (Grenzen: keine Tool-Zugänge) |
| 11 | Performance-Report | ✅ | `05-qualitaetsberichte` §1 |
| 12 | UX-/UI-/UD-Report | ✅ | §3 und Bestandsaufnahme §4 |
| 13 | Accessibility-Report | ✅ ⏳ | axe 64/64; manueller Screenreader-Test offen |
| 14 | Security-Report | ✅ | §4, 0 Schwachstellen |
| 15 | URL-Migrationstabelle | ✅ | `daten/migrationstabelle.md`, CSV |
| 16 | Technische Architektur | ✅ | `04-technik-cms-schnittstellen` |
| 17 | Kundenfreigaben | 📝 | Abschnitt 5 |
| 18 | Plan Livegang | ✅ | Abschnitt 7 |
| 19 | Laufende Kosten | ✅ | Abschnitt 6 (Richtwerte zu bestätigen) |
| 20 | Kundenpräsentation Vorher-Nachher | ✅ | Abschnitt 3, diese Projektdokumentation |
| – | CMS | 🧪 🔌 | Demo `/admin`; produktives Git-Backend und Rollen offen |
| – | Tracking | 🔌 📝 | vorbereitet, in Test deaktiviert; GA4-ID/Property offen |
| – | Rechtstexte (Datenschutz, Barrierefreiheit, Impressum) | 📝 | Entwürfe aktualisiert |

## 3. Vorher-Nachher-Vergleich

| Aspekt | Vorher | Nachher |
|---|---|---|
| Gestaltung | TYPO3-Bootstrap-Standard, Slider, Logo links | eigenständige Editorial-Gestaltung, Logo oben rechts (CI), Signet-Geometrie |
| Nutzerführung | Menü nach Organisation | 5 Bereiche nach Nutzerzielen + 6 Zielgruppen-Einstiege |
| Seminare | extern/PDF, nicht indexierbar | 140 Seiten, Filter, Suche, Merkliste, Anmeldung |
| Tagungen | Raumdaten als Bild | Raumfinder, 19 Raumseiten, Anfrage-Konfigurator |
| Mobil | lange Seiten, 2,7 MB | mobile-first, Gäste-Service, 0 Reflow-Fehler (320–2560 px) |
| Performance mobil | 64 · LCP 5,6 s | 100 · LCP 1,7 s |
| Accessibility | 93 · Overlay · Captcha | 100 · axe 64/64 · kein Overlay, kein Captcha |
| SEO | keine Sitemap/robots, 26 Seiten ohne Beschreibung | Sitemap, robots, alle Metadaten, 11 Schema-Typen, SEO 100 (Prod-Build) |
| GEO | nicht adressiert | zitierfähige Fachseiten, strukturierte Daten, llms.txt (Experiment) |
| Sicherheit | kein HSTS/CSP | vollständige Sicherheitsheader, CSP ohne Inline-Skripte |
| Datenschutz | 6 Drittanbieter | 0 Drittanbieter beim Seitenaufruf, eigene Einwilligungsverwaltung |
| Redaktion | TYPO3 | Decap CMS, Freigabe-Workflow, keine Lizenzkosten |

## 4. Abnahmekriterien

| Bereich | Ziel | Ergebnis |
|---|---|---|
| Corporate Design | Richtlinien eingehalten | erfüllt; dokumentierte Abweichungen (Linkunterstreichung, Webfont-Ersatz) zur Freigabe |
| Design | eigenständig, hochwertig, konsistent | erfüllt – Bewertung durch Kunden |
| Inhaltsmigration | alle relevanten Inhalte | erfüllt (Ausnahme bewusst: veralteter Panorama-Viewer entfällt) |
| Interne Links | keine Fehler | erfüllt (36.207 Verweise geprüft) |
| Navigation | vollständig funktional | erfüllt (Tastatur, mobil, E2E) |
| Seminarfinder | funktional/Sandbox | erfüllt als Sandbox mit echten Programmdaten |
| Seminarbuchung | Testprozess | erfüllt (simuliert) |
| Tagungsanfragen | Testprozess | erfüllt (simuliert) |
| Website-Suche | funktional | erfüllt |
| Formulare | Erfolg/Fehler/Validierung | erfüllt (client + server) |
| Responsive | alle Displaygrößen | erfüllt (11 Breiten, 224 Seiten) |
| Lighthouse Performance | 100 | live 98–100; Prod-Build 96–100 (Abweichung: großes Kopfbild Tagungen, lokal ohne CDN) |
| Lighthouse Accessibility | 100 | erfüllt (100 überall) |
| Lighthouse Best Practices | 100 | erfüllt |
| Lighthouse SEO | 100 im Prod-Testbuild | erfüllt |
| Core Web Vitals | gute Laborwerte | erfüllt (LCP ≤ 2,6 s lokal / ≤ 1,7 s live, CLS ≤ 0,06, TBT ≤ 140 ms); Felddaten erst nach Livegang |
| Barrierefreiheit | WCAG 2.2 AA, manuell + automatisiert | automatisiert erfüllt; **manueller Screenreader-Test offen** |
| Security | keine kritischen/hohen Risiken | erfüllt (0 Schwachstellen) |
| Datenschutz | umgesetzt und dokumentiert | erfüllt technisch; Rechtstexte zur Freigabe |
| Passwortschutz | wirksam | erfüllt |
| Indexierung | Test ausgeschlossen | erfüllt (Passwort, noindex-Meta + Header, robots) |
| Tracking | vorbereitet, getrennt | erfüllt (in Test deaktiviert) |
| CMS | wartbar | Demo erfüllt; Produktivanbindung offen |
| Kundenpräsentation | über Netlify | erfüllt (`/projekt`) |

## 5. Erforderliche Kundenfreigaben

1. **Gestaltung** inkl. Signet-Geometrie, Abweichung Linkunterstreichung, Bildauswahl
2. **Inhalte**: alle übernommenen Texte, neue Texte (Einstiege, Lehrgangsseiten, Personalentwicklung, Gäste-Service), Zielgruppen-Schlagworte im Seminarfinder
3. **Bildmaterial**: Nutzungsrechte für Regionalfotos (Highwalk, Fachwerk), Teamfotos (Einwilligungen der Abgebildeten), Wunsch nach neuem Fotoshooting
4. **Logo**: Bereitstellung als SVG durch Output-Management
5. **Schriftlizenz**: Frutiger-Webfont (Lizenzangebot Monotype) oder Freigabe von Source Sans 3
6. **Seminarfinder-Schnittstelle**: Zugang/Export von Antrago, Lizenz- und Datenschutzklärung mit dem Anbieter
7. **Buchungsintegration**: native API-Buchung oder Deep-Link ins Seminarportal
8. **CMS**: Git-Plattform, Benutzer und Rollen, Freigabeprozess
9. **Datenschutzerklärung, Barrierefreiheitserklärung, Impressum** (Entwürfe) – durch DSB/Rechtsabteilung
10. **Tracking**: Einsatz GA4 ja/nein, Property, Einwilligungstexte
11. **Hosting**: Netlify (Auftragsverarbeitung, Drittlandtransfer USA/DPF) oder Alternative
12. **Domainumzug** und Livegang-Termin
13. **Zusätzliche Kosten** (Abschnitt 6)

## 6. Kosten und laufender Betrieb (Richtwerte, vor Vertragsabschluss prüfen)

| Posten | Einschätzung |
|---|---|
| Hosting Netlify | Das genutzte Team ist bereits im Pro-Tarif. Der Relaunch benötigt nur Standardfunktionen (statisches Hosting, Edge/Functions in geringem Umfang). Konkrete Preise und Kontingente laut aktuellem Netlify-Tarifblatt |
| CMS | Decap CMS: 0 € Lizenz; ggf. Kosten der Git-Plattform (vorhandene Lizenzen nutzen) |
| Schrift | Source Sans 3: 0 € · Frutiger-Weblizenz: Angebot erforderlich |
| Antrago-Schnittstelle | Angebot des Anbieters erforderlich |
| Newsletter, Hinweisgeber, Lernplattform | unverändert (bestehende Verträge) |
| Analytics | GA4 ohne Lizenzkosten; Aufwand für Einwilligungsdokumentation |
| Wartung | ca. 2–4 h/Monat für Updates, Sicherheitsprüfung und Monitoring (Schätzung) |

Es wurden **keine kostenpflichtigen Verträge** abgeschlossen.

## 7. Livegang-Checkliste

| Schritt | Verantwortlich |
|---|---|
| Kundenfreigaben (Abschnitt 5) dokumentieren | BKK Akademie |
| Finaler Content-Abgleich mit der Live-Seite (Speiseplan, Aktuelles, Stellen) | Redaktion |
| Antrago: Datenimport oder Deep-Links je Seminar; Sandbox-Prozesse durch echte ersetzen | Entwicklung |
| Formular-Zustellung (E-Mail/Ticketsystem) und Löschkonzept einrichten | Entwicklung + DSB |
| Produktions-Build `PUBLIC_SITE_ENV=production` (entfernt noindex, setzt robots mit Sitemap) – **nur nach Freigabe** | Entwicklung |
| Passwortschutz entfernen (Edge-Function deaktivieren) – **nur nach Freigabe** | Entwicklung |
| Backups: Export TYPO3 (Datenbank + fileadmin) archivieren | IT |
| DNS: www + Apex auf Netlify, TTL vorher auf 300 s senken; SSL automatisch (Let’s Encrypt) prüfen | IT |
| Weiterleitungen live testen (Migrationstabelle, Skript vorhanden) | Entwicklung |
| GA4/GTM nach Freigabe aktivieren; Search Console und Bing Webmaster Tools verifizieren, Sitemap einreichen | Marketing |
| Finale Prüfungen: Security, Accessibility (inkl. Screenreader, Safari/iOS), Lighthouse | QA |
| **Rollback:** DNS auf alten Server zurück (TYPO3 bis 4 Wochen nach Livegang betriebsbereit halten) | IT |
| Monitoring 14 Tage: 404-Logs, Formulare, Core Web Vitals, Indexierung | Entwicklung/Marketing |

## 8. Content-Strategie (langfristig)

| Themenfeld | Format | Rhythmus |
|---|---|---|
| Rechtsänderungen in der GKV (z. B. Krankengeld, Hybrid-DRG, PNOG) | kurze Fachbeiträge mit Verweis auf passende Seminare | monatlich |
| Seminarprogramm, freie Plätze | Aktuelles + Startseite | laufend |
| Berufliche Entwicklung (SoFa → Fachberater → KKFW/FWMF) | Laufbahn-Seite mit Wegen und Voraussetzungen | einmalig, jährlich aktualisieren |
| Personalentwicklung für BKK | Leitfäden (Qualifizierungsplanung, Inhouse) | quartalsweise |
| Online-Lernen | Praxis-Hinweise zu Online-Seminaren/E-Learning | halbjährlich |
| Tagungsplanung | Checklisten, Beispielabläufe mit Raum- und Zimmerkombinationen | halbjährlich |
| Einblicke | Dozierende, Auszubildende, Küche – mit echten Fotos | monatlich |

Grundsatz: neue Inhalte nur bei echtem Nutzerbedarf; fachliche und rechtliche Inhalte vor Veröffentlichung durch den Bildungsbereich prüfen.

## 9. Optimierungsplan nach Livegang (optional)

- **Wöchentlich:** technische SEO-Prüfung (Search Console Fehler, 404), Linkprüfung (`npm run test:links`), Formular-Funktionstest, Sicherheitsupdates (`npm audit`), Performance-Stichprobe
- **Monatlich:** SEO-Report (Impressionen/Klicks je Cluster), GEO-Testprotokoll (7 Fragen × 5 KI-Systeme: Datum, Antwort, Erwähnung, Wettbewerber, Quellen), Conversion-Auswertung, Core Web Vitals (CrUX), Content-Potenziale
- **Quartalsweise:** Security-Audit, Accessibility-Audit (inkl. Screenreader), Content-Audit, UX-Review mit Nutzerfeedback, Prüfung der Informationsarchitektur, Auswertung von Google-Core-Updates

Keine wiederkehrenden kostenpflichtigen Dienste ohne Freigabe.
