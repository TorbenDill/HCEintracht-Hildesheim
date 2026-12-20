# Europa-Radar-Pipeline

Erzeugt `data/europe-radar.json` für die Seite `/europa-talente`. Die Skripte
laufen mit blankem Node (keine Dependencies) und schreiben ihre Zwischenstände
als JSON in dasselbe Verzeichnis, aus dem sie gestartet werden.

## Warum es diese Pipeline gibt

Die Seite verspricht im Fußtext zwei Dinge, die von Hand nicht sauber
einzuhalten sind:

1. **Jeder Spieler ist mit mindestens zwei unabhängigen Quellen belegt.**
2. **Europlayers- und Hudl-Links erscheinen nur, wenn das Profil dort wirklich
   existiert und eindeutig diesem Spieler gehört.**

Punkt 2 ist der eigentliche Grund für den Aufwand. Hudl hat rund 4,7 Millionen
Profile; ein Namenstreffer bedeutet dort gar nichts (`michael-clark` liefert 67
Kandidaten). Auch Europlayers hat Dubletten – dort gibt es einen zweiten Tyler
Walker, der bei Benedictine spielt und nicht bei Montana Western. Beide Quellen
werden deshalb nach dem Namenstreffer gegen harte Merkmale geprüft.

## Reihenfolge

```bash
# 1. Rohdaten holen (siehe Quellen-URLs in den jeweiligen Skripten)
#    ap_*.html, afca_d2.html, afca_d3.html, naia_vsn.html, d3_direct.html,
#    little.wiki, d2cca.pdf

# 2. Auswahlteams parsen
node parse-ap.mjs        # AP All-America D2/D3/NAIA -> ap-allamerica-2025.json
node parse-afca.mjs      # AFCA Coaches D2/D3       -> afca-allamerica-2025.json
node parse-naia.mjs      # AFCA NAIA                -> naia-afca-2025.json
node parse-d3.mjs        # D3football.com           -> d3football-allamerica-2025.json
node pdf-text.mjs d2cca.pdf   # PDF -> d2cca-lines.json (braucht pdfjs-dist)
node parse-d2cca.mjs     # D2CCA                    -> d2cca-allamerica-2025.json
node parse-little.mjs    # Wikipedia-Tabelle        -> little-all-america-2025.json

# 3. Zusammenführen und Zwei-Quellen-Regel anwenden
node merge.mjs           # -> pool-2plus.json (veröffentlichbar), pool-single.json (nicht)

# 4. Profil-Abgleich
node crawl-europlayers.mjs   # ~420 Seiten, langsam (15-27 s/Seite) -> europlayers-index.json
node verify-europlayers.mjs  # prüft Team/Position/Maße             -> europlayers-matched.json
node crawl-hudl.mjs          # 2911 Sitemaps                        -> hudl-candidates.json
node verify-hudl.mjs         # prüft Hochschule in og:description   -> hudl-matched.json
node check-europe.mjs        # wer ist schon in Europa unter Vertrag -> europe-hits.json

# 5. Datei für die Seite bauen
node build-radar.mjs     # -> europe-radar.json  (nach data/ kopieren)
```

## Pflege im laufenden Betrieb

Die Schritte oben bauen die Datei neu. Im Alltag passiert das nicht mehr: Die
Zwischenstände (`pool-2plus.json`, `hudl-matched.json`, …) liegen nicht im
Repository, und `data/europe-radar.json` ist inzwischen der Bestand, nicht nur
ein Artefakt. Gepflegt wird deshalb mit Patch-Skripten, die genau eine Sache
tun und sich beliebig oft wiederholen lassen:

```bash
node audit.mjs              # misst die Qualität, Exitcode 1 bei Regelbruch
node crawl-roster.mjs       # Maße, Hometown, Class aus den College-Kadern
node apply-roster.mjs       # trägt das Ergebnis in beide Datendateien ein
node crawl-stats.mjs <host> <saison> "<Nachname, Vorname>"   # Saisonzahlen
node find-hosts.mjs         # Athletics-Domain einer Hochschule ermitteln
node verify-hosts.mjs       # … und gegen den Kader prüfen, dann --schreiben
node check-passport.mjs     # europäische Pässe (§ 68 BSO) suchen
node check-europakader.mjs  # Europaeer in US-Kadern finden
node check-abstammung.mjs   # Bios nach Abstammung und Instagram durchsuchen
node apply-passport.mjs     # belegte Pass-Fälle eintragen
node apply-bio.mjs          # belegte Instagram-Accounts eintragen
node sync-radar.mjs         # jedes Detailprofil bekommt einen Radar-Eintrag
```

Der wöchentliche Ablauf steht in [WOECHENTLICH.md](WOECHENTLICH.md) und läuft
sonntagnachts als Aufgabe `redaktion-nfldraft-europa`.

Nicht jede Hochschule veröffentlicht Körpermaße (Utica, Wabash, Grove City
tun es nicht), und Ohio Northern läuft auf PrestoSports ohne `rp_id`-Profile —
dort greift `crawl-roster.mjs` nicht. Diese Lücken bleiben offen, statt
geschätzt zu werden.

## Der europäische Pass ist der wertvollste Treffer

Nach § 68 der Bundesspielordnung des AFVD ist Ausländer — und damit auf
Spielerpass, Spielberichtsbogen und Trikot mit „A" zu kennzeichnen — nur, wer
nicht Staatsbürger eines EU-Staates oder eines mit der EU assoziierten Staates
in Europa einschließlich Großbritannien, Israel oder Russland ist. § 69
begrenzt diese A-Spieler auf zehn Spielerpässe je Mannschaft und Saison, sechs
pro Spielberichtsbogen und zwei gleichzeitig auf dem Feld.

Ein Spieler mit europäischem Pass bringt also College-Produktion mit, ohne
einen dieser knappen Plätze zu belegen. Für einen GFL-Klub ist das der
Unterschied zwischen „interessant" und „sofort anrufen". Belegte Fälle stehen
in `passport-status.json`, die Suche läuft über `check-passport.mjs`
(Europlayers-Feld „Citizenship", Hometown außerhalb der USA, Fachpresse).

Stand 20.12.2026 sind drei Fälle belegt: Bay Harvey (Schweiz), Alexander
Pellikka (Schweden, Nachwuchs-Nationalkader 2019) und Frederik Fjeldseth
(Norwegen, Nationalteam 2017 bis 2021). Drei weitere stehen auf `pruefen`
(Acuna, Weber, Spalinger: europäischer Heimatort, aber kein Beleg für den
Pass), zwei sind als US-Pass belegt. Alle übrigen Einträge haben keinen
belegten Status — und das steht auf der Seite auch so, weil „nicht belegt"
nicht „US-Pass" heißt.

Der Pass muss aber nicht vorhanden sein, er muss erreichbar sein: Irland gibt
die Staatsbürgerschaft über einen dort geborenen Großelternteil heraus (Foreign
Births Register, offiziell rund zwölf Monate, kein Wohnsitz nötig), Deutschland
über § 5 StAG bis zum 19.08.2031, Italien seit Gesetz 74/2025 nur noch über
Eltern oder Großeltern. Deshalb gibt es vier Stufen: `europaeisch`,
`abstammung` (Route belegt), `pruefen` (Rückfrage wert) und `a-kennzeichnung`.
`check-abstammung.mjs` durchsucht dafür die College-Bios — ein Nachname ist
dabei ausdrücklich kein Beleg, und ein Geburtsort in Europa ist kein Pass:
Deutschland und Italien kennen kein Geburtsortsrecht für Kinder ausländischer
Eltern, Irland (vor 2005) und Großbritannien (vor 1983) dagegen schon.

## Drei Prüfungen, die man nicht vergessen darf

**Ist der Spieler überhaupt schon frei?** Ein Drittel der Liste hatte 2025 noch
College-Eligibility. `build-radar.mjs` leitet daraus automatisch `availability`
und `eligibility_note` ab (Bezugssaison 2025: wer da Junior war, spielt 2026
sein Abschlussjahr und ist frühestens 2027 zu haben). Zusätzlich gibt es
`TRANSFER_STATUS` für belegte Wechsel an FBS-/FCS-Hochschulen — Kenyon Garner
etwa war 2025 der beste Defensivspieler der Division II und ist im Dezember zu
Florida Atlantic gegangen. Solche Spieler bleiben sichtbar, aber markiert.

**Ist der Spieler schon weg?** Eine Empfehlungsliste, auf der vergebene Spieler
stehen, verliert sofort ihren Wert. `check-europe.mjs` gleicht die Namen gegen
die europäische Fachpresse ab: Die Medien vergeben pro Spieler Tags und
schreiben den Namen in den Artikel-Slug, beides lässt sich offline matchen.
Treffer werden anschließend einzeln gelesen und in `EUROPE_STATUS` in
`build-radar.mjs` eingetragen — der Spieler bleibt dann in der Liste, aber als
vergeben markiert. Analog dazu `NFL_STATUS`.

**Ein Medium reicht dafür nicht.** Der erste Lauf prüfte nur American Football
International und fand ausschließlich Bay Harvey (GFL). Gavin Sukup spielte da
längst bei den Salzburg Ducks — gemeldet aber von football-austria.com. Wer den
Markt abdecken will, braucht pro Liga mindestens ein Medium; die Liste der
Quellen steht oben in `check-europe.mjs` und gehört erweitert, sobald eine Liga
fehlt. Achtung: WordPress nummeriert die Post-Sitemaps aufsteigend nach
**Alter**, `-1` ist die neueste.

**Stimmen die Zahlen noch?** Statistiken aus Artikeln vom Dezember sind
Zwischenstände vor den Playoffs. Beispiel Bay Harvey: die Meldung zur
Gagliardi-Nominierung nannte 3.091 Passing-Yards, die Endabrechnung 3.304.
Bei Detailprofilen immer prüfen, ob es eine spätere Quelle gibt.

## Produktionszahlen

`stats-2025.json` hält die Saisonzahlen, die `build-radar.mjs` an die Einträge
hängt. Bewusst **kuratiert statt automatisiert**: Es gibt keine
maschinenlesbare Quelle, die Statistiken über Division II, III und NAIA hinweg
liefert. `ncaa.com/stats` ist client-gerendert und führt ohnehin nur die
laufende Saison; für die 2025er Endstände existiert nichts Vergleichbares. Der
Versuch ist gemacht und gescheitert – nicht nochmal anfangen.

Deshalb stehen dort nur Spieler, deren Zahlen einzeln belegt sind, in der Regel
die Award-Träger (aktuell 20 von 162). Jede Zeile nennt ihren Host; steht der
schon in den `sources` des Spielers, wird kein zweiter Link erzeugt. Offensive
Linemen haben keine Box-Score-Statistik und bleiben leer – bei ihnen sagt eher
etwas wie „O-Line ließ in 14 Spielen 17 Sacks zu" etwas aus.

**Widersprüche zwischen Quellen kommen vor und werden zugeordnet, nicht
aufgelöst.** Die AFCA nennt Kenyon Garner mit 15 Sacks als NCAA-Bestwert, das
D2CCA führt Michael Shimek mit 17,5 als Bestwert der Division II. Beides steht
mit „laut AFCA" bzw. der jeweiligen Quelle im Text, statt eine Zahl zur
Wahrheit zu erklären.

## Fallstricke, die schon Daten kaputtgemacht haben

- **AP-Artikel:** Die Abschnittsüberschriften stehen im Körper teils als leeres
  `<h2></h2>`, und ein Promo-Modul schiebt ein unsauber geschachteltes `<p>`
  mitten in die Liste. Deshalb wird an den *öffnenden* Tags tokenisiert und
  `<script>` vorher entfernt – sonst landet Werbe-JavaScript in der Hometown.
- **Feldreihenfolge** in den AP-Zeilen variiert (`Name, School, class, …` vs.
  `Name, class, School`), daher wird das Class-Token gesucht statt fix indiziert.
- **Namensvarianten** zwischen den Quellen (Ryan/Ryne Buttz, Scherecke/Schernecke).
  `merge.mjs` führt sie nur zusammen, wenn zusätzlich Position oder Schule passt.
- **Europlayers** liefert sporadisch HTTP 500. Fehlgeschlagene Seiten müssen
  nachgeholt werden, sonst fehlen ~50 Profile pro Seite im Index.
- **D2CCA** liegt nur als PDF vor, und die Sidearm-Dokument-URLs
  (`*.com/documents/...pdf`) liefern eine HTML-Wrapper-Seite statt der Datei.
  Die echte Adresse steht im Quelltext dieses Wrappers und zeigt auf
  `s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/...`. Verlinkt wird auf der
  Seite trotzdem der Wrapper, nicht die rohe S3-Datei.
- **Tippfehler in den Quellen setzen sich durch**, weil beim Merge die zuerst
  eingelesene Schreibweise gewinnt. Der AP-Artikel schreibt „Livingtone" statt
  „Livingstone" — korrigiert über `COLLEGE_FIX` in `merge.mjs`. Zum Aufspüren:
  College-Schreibweisen desselben Spielers über alle Quellen vergleichen.
  Abkürzungsvarianten („Angelo State" vs. „Angelo St.") dabei in Ruhe lassen.
- **Positionskürzel unterscheiden sich je Quelle.** Das D2CCA-Team trennt die
  Secondary in `CB`/`S`, die AP-Artikel fassen zu `DB` zusammen, D3football
  kürzt Linemen zu `L`. Fehlt ein Kürzel im Muster, verschwinden Zeilen
  lautlos — beim Parsen immer gegenzählen, wie viele Roster-Zeilen die Quelle
  überhaupt hat.

## Instagram

Lange bewusst leer – Hudl und Europlayers geben keine Accounts heraus, und ein
Namenstreffer bei Instagram ist kein Beleg. Die Annahme, auch die College-Bios
gäben nichts her, war allerdings falsch: Die **ausführliche** Bio auf der
Spielerseite (`<section class="sidearm-roster-player-bio">`) enthält bei vielen
Hochschulen einen PERSONAL-Block, und dort steht der Account unter dem Namen
des Spielers – eine belegte Zuordnung aus erster Hand.

`check-abstammung.mjs` liest diesen Block ohnehin und nimmt den Account mit,
`apply-bio.mjs` trägt ihn samt Bio-URL als Quelle ein. Die frühere Formulierung
im Seitenfuß („weder Hudl noch Europlayers noch die College-Bios geben sie
preis") ist entsprechend korrigiert.

**Korrektur 13.12.2026:** Die frühere Annahme, die meisten Bios würden per
JavaScript nachgeladen, war falsch. Die klassische Sidearm-Vorlage liefert
den Text im HTML aus, aber als `<section id="sidearm-roster-player-bio">` –
gesucht wurde nur nach `class=…`, daher las das Skript fast überall nur die
Meta-Kurzfassung. Seit der Korrektur: 162 Bios gelesen, 136 davon mit
ausführlichem Text. Außerdem werden Kadernamen normalisiert („Luke  Dehnicke "
mit doppeltem Leerzeichen, „BJ" statt „B.J."), sonst verwarf auch
`verify-hosts.mjs` korrekte Hosts.

Nicht lesbar bleiben Hochschulen auf **PrestoSports** (Emory & Henry, Curry,
Simpson, Morningside, William Penn, Culver-Stockton, Georgetown (Ky.), Ohio
Northern) und **Ferris State**: Sie antworten Skripten und dem Browser mit
einem CloudFront-403. Das wird nicht umgangen; diese Spieler bleiben ohne
Bio-Abgleich. Coe antwortet gar nicht (TLS-Abbruch).
