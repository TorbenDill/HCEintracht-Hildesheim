# Wochenlauf /europa-talente

Drehbuch für den nächtlichen Wochenlauf. Die Nachtroutine
`redaktion-nfldraft-europa` (Sonntagnacht) arbeitet genau diese Reihenfolge ab.
Sie liegt hier im Repository und nicht nur im Aufgabentext, damit Routine und
Code zusammen versioniert sind.

**Arbeitsklon:** `C:/nflv` (Repository `TorbenDill/HCEintracht-Hildesheim`,
Branch `main`, Auto-Deploy auf Vercel). An diesem Klon arbeiten mehrere
Sitzungen gleichzeitig: **vor jeder Änderung `git status` lesen, nur eigene
Dateien stagen, niemals `git add -A`**, und kein `npm install` oder Löschen in
`node_modules` starten, ohne auf laufende npm-Prozesse zu prüfen.

**Warum sonntagnachts:** Division II, III und NAIA spielen samstags. Der Lauf
in der Nacht Sonntag sieht die Ergebnisse des Wochenendes, die
Auszeichnungsmeldungen der Vorwoche und die Transfer-/Verpflichtungsmeldungen
aus Europa, die montags wieder anlaufen.

---

## 1. Messen (vorher)

```
node scripts/europe-radar/audit.mjs
```

Den Bericht festhalten – er ist der Vorher-Wert. `audit.mjs` endet mit
Exitcode 1, sobald ein Versprechen aus dem Seitenfuß verletzt ist (Spieler ohne
zwei Quellen, Quelle ohne Deeplink, Report unter 400 Zeichen, Detailprofil ohne
Radar-Eintrag, doppelter Eintrag, unbekannter Status). Solche Mängel haben
Vorrang vor jeder Erweiterung: Die Liste verspricht Belegbarkeit, nicht Länge.

## 2. Status prüfen (was hat sich verändert?)

```
node scripts/europe-radar/check-europe.mjs
```

Gleicht alle Namen gegen die Sitemaps von americanfootballinternational.com und
football-austria.com ab. Jeder Treffer wird einzeln gelesen: Hat der Spieler in
Europa unterschrieben? Dann Eintrag in `EUROPE_STATUS` in `build-radar.mjs`
**und** `europe_note` plus Quelle im Radar-Eintrag. Diese Spieler bleiben
sichtbar – sie sind der Beleg, dass das Profil in Europa funktioniert.

November bis Februar ist das Fenster, in dem europäische Klubs Importe
verpflichten. In dieser Zeit ist dieser Schritt der wichtigste des Laufs.

Zusätzlich zu prüfen, wenn ein Name auffällt: NFL-/CFL-Bindung
(`NFL_STATUS`, `pro_note`), Wechsel an eine FBS-/FCS-Hochschule
(`TRANSFER_STATUS`), Karriereende.

## 3. Europäischer Pass (der wertvollste Treffer)

```
node scripts/europe-radar/check-passport.mjs
```

Nach § 68 der Bundesspielordnung des AFVD ist Ausländer – und damit mit „A“ zu
kennzeichnen – nur, wer **nicht** Staatsbürger eines EU-Staates oder eines mit
der EU assoziierten Staates in Europa einschließlich Großbritannien, Israel
oder Russland ist. § 69 begrenzt A-Spieler auf zehn Spielerpässe je Mannschaft
und Saison, sechs pro Spielberichtsbogen und zwei gleichzeitig auf dem Feld.
Ein Spieler mit europäischem Pass bringt College-Produktion, ohne einen dieser
Plätze zu belegen – für einen GFL-Klub der wertvollste Fall überhaupt.

Drei Signale, in dieser Reihenfolge belastbar:

1. **Fachpresse / Nationalmannschaft** – „Swiss quarterback“, Einsätze für eine
   europäische Nationalmannschaft, europäischer Jugendtitel.
2. **Europlayers-Profil** – dort steht „Citizenship:“, die Angabe des Spielers
   selbst.
3. **Hometown aus dem College-Kader** – liegt sie außerhalb der USA, ist der
   Spieler Kandidat; `crawl-roster.mjs` holt sie mit.

Belegte Fälle gehören in `passport-status.json`, danach:

```
node scripts/europe-radar/apply-passport.mjs
```

**Nie behaupten.** Fehlt der Nachweis, bleibt das Feld leer – „nicht belegt“ ist
auf der Seite ausdrücklich nicht dasselbe wie „US-Pass“.

## 4. Erweitern

Quellen für neue Spieler, jeweils mit mindestens zwei unabhängigen Belegen:

- **NCAA-Statistikführer der laufenden Saison** (`ncaa.com/stats/football/d2`
  bzw. `/d3`, Einzelwertungen): Passing-Yards, Rushing-Yards, Receiving,
  Sacks, Tackles for Loss, Interceptions, All-Purpose. Wer eine Division
  anführt, gehört auf die Liste – unabhängig von Auszeichnungen.
- **Einzelauszeichnungen**: Harlon Hill Trophy (D2), Gagliardi Trophy (D3),
  Gene Upshaw Award (D2-Lineman), Cliff Harris Award (Defense), dazu die
  Vereinsnominierungen, die d2football.com im November sammelt.
- **All-America-Teams** nach Saisonende: Associated Press, AFCA,
  D3football.com, D2CCA, Little All-America. Dafür liegen die Parser
  `parse-ap.mjs`, `parse-afca.mjs`, `parse-d3.mjs`, `parse-d2cca.mjs`,
  `parse-naia.mjs`, `parse-little.mjs` bereit; `merge.mjs` führt sie zusammen.
- **Conference-Auszeichnungen** (Player of the Year), wenn die Zahlen passen.

Vorbild für ein Detailprofil bleibt der Archetyp kleine Schule, riesige
Produktion, kein NFL-Vertrag – AJ Wentland, Casey Therriault, Griffin Neal,
und als laufender Beleg Bay Harvey, der aus Johns Hopkins zu den Potsdam
Royals und in den GFL Bowl 2026 kam.

Die Anzahl ist kein Ziel. Ein Eintrag ohne Zahlen und ohne Maße ist für einen
Klub wertlos, egal wie lang die Liste dadurch wird.

## 5. Zahlen und Maße nachziehen

```
node scripts/europe-radar/crawl-roster.mjs          # Maße, Hometown, Class
node scripts/europe-radar/apply-roster.mjs
node scripts/europe-radar/crawl-stats.mjs <host> <saison> "<Nachname, Vorname>"
```

`crawl-roster.mjs` kennt die Athletics-Hosts der bisherigen Hochschulen; für
eine neue Schule kommt der Host in die Tabelle `HOSTS` (Beleg: die
Statistik-URL, die ohnehin schon als Quelle im Profil steht).

Nicht alle Hochschulen veröffentlichen Körpermaße (Utica, Wabash, Grove City),
und Ohio Northern läuft auf PrestoSports ohne `rp_id`-Profile. Diese Lücken sind
dokumentiert, nicht zu schätzen.

## 6. Radar und Detailprofile deckungsgleich halten

```
node scripts/europe-radar/sync-radar.mjs
```

Jedes Detailprofil braucht einen Radar-Eintrag, sonst fehlt der Spieler in
jedem Positions-, Divisions- und Verfügbarkeitsfilter. Das Skript legt fehlende
Einträge an, markiert sie mit `from_detail` und frischt bei Folgeläufen deren
Produktion und Auszeichnungen aus dem Profil nach.

## 7. Messen (nachher) und Gate

```
node scripts/europe-radar/audit.mjs
npx tsc --noEmit
npm run build
```

Nur wenn alle drei durchlaufen, wird veröffentlicht. `audit.mjs` muss mit
Exitcode 0 enden – ein neuer Spieler ohne zweite Quelle blockiert den Lauf,
und zwar absichtlich.

Beim Commit: `data/europe-talents.json`, `data/europe-radar.json` und die
Dateien in `scripts/europe-radar/` einzeln stagen. Danach Push auf `main`
(Vercel deployt automatisch) und die Live-Seite prüfen:
https://www.nfldraft-scouting.de/europa-talente

## 8. Bericht

Kurzbericht mit: Vorher/Nachher aus `audit.mjs`, neue Spieler mit Quelle,
geänderte Status, neue Pass-Belege, offene Lücken. Was nicht belegt werden
konnte, wird als offen benannt – nicht gefüllt.

---

## Was in diesem Lauf nicht passiert

- **Kein Instagram-Link ohne Beleg.** Weder Hudl noch Europlayers noch die
  College-Bios geben Accounts öffentlich preis; ein Namenstreffer ist kein
  Beleg.
- **Kein Hudl- oder Europlayers-Link ohne Verifikation.** `verify-hudl.mjs`
  prüft die im Profil hinterlegte Hochschule, `verify-europlayers.mjs` Team,
  Position und Körpermaße. Es gibt zum Beispiel einen zweiten Tyler Walker
  (Benedictine) im Verzeichnis.
- **Keine erfundene Provenienz.** Fehlt zu einer Quelle der Artikel-Deeplink,
  wird nicht der erstbeste aktuelle Artikel eingesetzt.
- **Keine Zahl ohne Quelle und ohne Stand.** Zwischenstände während der
  Playoffs werden als solche benannt.
