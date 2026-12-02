---
title: "Bestandsaufnahme und Audit der bestehenden Website"
order: 1
---

# Bestandsaufnahme und Audit der bestehenden Website

**Prüfdatum:** 02.12.2026 · **Objekt:** https://www.bkk-akademie.de · **Methode:** passiver Crawl (nur GET, eine Anfrage gleichzeitig, 250 ms Pause), Lighthouse 12 (Chromium headless, simulierte Drosselung), manuelle Sichtung. Es wurden ausschließlich öffentlich erreichbare Inhalte abgerufen; geschützte Systeme (Antrago Cloud, Portale) wurden nicht angetastet.

## 1. Crawl und Inventar

| Kennzahl | Wert |
|---|---|
| Erreichbare HTML-URLs (inkl. Parameter-Varianten) | 73 |
| davon eigenständige Inhaltsseiten ohne Parameter | 60 |
| PDF-Dokumente | 36 (≈ 39 MB) |
| Bilder (eindeutige Dateien) | ≈ 515, davon 74 Teamfotos |
| Externe Verlinkungen | 52 |
| `robots.txt` | **fehlt (404)** |
| `sitemap.xml` | **fehlt (404)** |
| Weiterleitung http → https, ohne www → www | vorhanden (301) |
| CMS | TYPO3 (Bootstrap Package, jQuery) |

Die vollständige URL-Liste mit Titel, Statuscode, Meta-Angaben, H1, Canonical, Linkzahlen, Bildern, Zielgruppe, SEO-Relevanz, neuer URL und Teststatus steht in **`docs/daten/url-inventar-und-migration.csv`** (107 Zeilen: 71 Seiten, 36 PDFs).

**Nicht im Menü verlinkte, aber erreichbare Inhalte:** acht FAQ-Kategorien als Parameter-URLs, 15 Team-Abteilungsfilter, eine Panorama-Seite (`/BKK_Panoramen/…`, benötigt Flash-Nachfolger-Viewer), ältere Nachrichten.

## 2. Analyse der Bereiche und Funktionen

| Bereich | Bestand | Bewertung |
|---|---|---|
| Seminarfinder | Menüpunkt leitet per 303 auf Antrago Cloud (Seminarportal) um | Medienbruch; kein Seminar ist auf der eigenen Domain beschrieben → keine Auffindbarkeit über Suchmaschinen; Antrago ist für automatisierte Abrufe per Web Application Firewall gesperrt (403) |
| Weiterbildungsprogramm | 174-seitiges PDF (nicht getaggt) | einzige vollständige Quelle aller 140 Seminare – für Smartphones und Screenreader ungeeignet |
| Fachberater, KKFW, FWMF | nur als Faltblatt-PDFs im Downloadbereich | wichtige Produkte ohne eigene Seite |
| Online-Seminare / -Schulungen | eine Textseite, E-Learning nur als PDFs | Preise und Inhalte nicht auf Webseiten |
| Tagungen | drei Seiten; Raumdaten **als Bild** (Tabelle), Grundrisse als Bilder | Raumdaten nicht maschinen- und screenreaderlesbar; kein Anfrageprozess (nur „E-Mail“) |
| Zimmer, Gastronomie, Freizeit | gute Texte, Bildergalerien | Öffnungszeiten verteilt; Speiseplan als PDF plus Textblock |
| Gäste-ABC | sehr umfangreich, eine lange Seite | wertvollster Service-Inhalt, aber schwer durchsuchbar |
| Team | 74 Personen, 15 Filter-URLs mit identischem Titel | E-Mail-Adressen per JavaScript verschlüsselt |
| FAQ | 38 Fragen in 8 Kategorien, Kategorien als Parameter-URLs | Dubletten zwischen Kategorien |
| Formulare | Kontaktformular mit Bild-Captcha; Schaden-, Fehlzeit- und Mittagessen-Meldung über Microsoft Forms | Captcha ist eine Barriere (WCAG 1.1.1/3.3.8) |
| Newsletter | Formular eines Drittanbieters (sendcockpit) | |
| Hinweisgeber | externer Dienst (vispato) | |
| Drittanbieter | consentmanager, **digiaccess (Accessibility-Overlay)**, ChatBot4You, Google Maps, Livid, Vimeo | Overlay wird vom Auftrag ausdrücklich ausgeschlossen; Chatbot ohne erkennbaren Mehrwert |

## 3. Technischer Audit

### 3.1 Lighthouse (Startseite, 02.12.2026)

| | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS | Seitengewicht |
|---|---|---|---|---|---|---|---|---|
| Mobil | **64** | 93 | 71 | 92 | **5,6 s** | 300 ms | 0,002 | **2.726 KB** |
| Desktop | 94 | 90 | 74 | 92 | 1,3 s | 0 ms | 0,005 | 2.726 KB |

Felddaten (Chrome UX Report) wurden nicht abgefragt, da kein Zugang zu Search Console bzw. CrUX-API vorlag. Die Werte sind Labormessungen aus einem Rechenzentrum und schwanken je nach Netz.

### 3.2 Weitere Befunde

| Thema | Befund (gemessen) |
|---|---|
| Seitentitel | alle 60 Seiten mit Suffix „- deutsch“; 20 doppelte Titel (Teamfilter) |
| Meta-Description | fehlt auf 26 von 60 Seiten |
| H1 | fehlt auf 3 Seiten, mehrfach auf 2 Seiten |
| Alternativtexte | 101 von 338 eingebundenen Bildern ohne Alt-Text |
| JavaScript | 22 Skripte auf der Startseite (jQuery, Bootstrap, Slider, Lightbox, Overlay, Chatbot) |
| Sicherheitsheader | nur `X-Content-Type-Options`; **kein** HSTS, keine Content-Security-Policy, kein Clickjacking-Schutz, keine Referrer-Policy |
| Caching | HTML `no-store` |
| Serverantwort | Ø 580 ms je HTML-Seite (aus dem Crawl gemessen) |
| PDF-Barrierefreiheit | 17 von 36 PDFs ohne Tags, u. a. Weiterbildungsprogramm und alle Faltblätter |
| Fehlerhafte Links | keine internen 404 im Crawl; `robots.txt` und `sitemap.xml` liefern die TYPO3-Fehlerseite |

## 4. UX-, UI- und Universal-Design-Audit

**Beobachtungen aus Sicht der Zielgruppen**

- *Seminarsuchende:* Vom Menü „Seminarfinder“ landen Nutzer ohne Hinweis in einer anderen Anwendung mit Login-Optik. Ein Seminar ist frühestens nach 3–4 Interaktionen sichtbar; Inhalte, Zielgruppe und Gebühr sind nur dort oder im PDF zu finden.
- *Personalverantwortliche:* Firmenportal, Inhouse-Angebote und Fachberater-Lehrgänge sind auf drei Bereiche verteilt (Portale, Downloads, Bildung).
- *Tagungsorganisatoren:* Kapazitäten nur als Bild; es gibt keine Anfragestrecke, keine Verknüpfung von Raum, Zimmerkontingent und Verpflegung.
- *Gäste vor Ort:* Die wichtigsten Informationen (Notfallnummer, Speiseplan, Öffnungszeiten) stecken in einer sehr langen Seite; mobil viel Scrollen.
- *Bewerbende:* „Derzeit keine offenen Stellen“ ohne Alternative außer externem Portal – wird übernommen, aber mit Initiativhinweis ergänzt.
- *Menschen mit Einschränkungen:* Overlay statt nativer Barrierefreiheit, Bild-Captcha, Bildtabellen, fehlende Alt-Texte, untagged PDFs.
- *Geringe digitale Erfahrung:* Begriffe wie „Firmenportal“ und „Seminarportal“ werden nicht erklärt; Slider ohne Pause-Funktion.

**Priorisierte Handlungsempfehlungen (alle im Relaunch umgesetzt, Status siehe Abschlussbericht)**

1. Seminare als eigene, crawlbare Seiten mit Filter und Teilen-Funktion (höchste Priorität: Kernprodukt und SEO)
2. Durchgängige Prozesse statt Medienbrüche: Anmeldung, Interessentenliste, Tagungsanfrage mit Zusammenfassung
3. Raumdaten als Tabelle und Raumfinder statt Bild
4. Mobiler Gäste-Service mit Notfallnummern, Speiseplan „heute“ und Öffnungszeiten
5. Fachberater, KKFW, FWMF und E-Learning als eigene Seiten statt PDFs
6. Native Barrierefreiheit statt Overlay, kein Captcha (Honeypot + serverseitige Prüfung)
7. Technische SEO-Grundlage: robots.txt, Sitemap, Titel ohne Suffix, Beschreibungen, strukturierte Daten
8. Sicherheitsheader, Performance-Budget, Reduktion der Drittanbieter
