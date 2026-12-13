// Wochenlauf 13.12.2026 (Nacht auf Sonntag).
//
// 1. Harlon Hill Trophy: Am 02.12.2026 hat der Little Rock Touchdown Club mit
//    der Great American Conference die acht Finalisten und je Super Region
//    sechs Regionalkandidaten veroeffentlicht. Fuenf Finalisten und vier
//    Regionalkandidaten stehen bereits im Radar - ihr Status wird nachgezogen.
//    Quelle: greatamericanconference.com (Meldung vom 02.12.2026).
// 2. Gagliardi Trophy: Der J-Club hat am 04.12.2026 die 16 Halbfinalisten
//    benannt (Finalisten folgen am 17.12.). Trey Feeney und Dom Esposito
//    stehen schon im Radar. Quelle: Meldung auf dickinsonathletics.com.
//    Die J-Club-Liste fuehrt Esposito als QB; NCAA und Lake-Forest-Statistik
//    fuehren ihn als Receiver - die Position im Radar bleibt WR.
// 3. Sechs neue Radar-Eintraege aus beiden Listen, jeder mit Kaderseite
//    (Masse, Hometown, Class), Statistikseite der Hochschule und der
//    unabhaengigen Award-Meldung. Zahlen: College-Statistik, abgerufen am
//    13.12.2026. Die D3-Playoffs laufen noch (Viertelfinale 12.12.) - D3-Zahlen
//    sind deshalb als Zwischenstand gekennzeichnet.
// Offen geblieben (kein Kader/keine Statistik erreichbar oder Class unklar):
//    Tavion Faulk (Edward Waters), Shea Lynch (Endicott), Kaiden Roden
//    (Hardin-Simmons), Matt Surtz (Susquehanna), Thomas Vaccaro (Calvin:
//    Kader "Junior", J-Club "Gr." - Verfuegbarkeit ungeklaert).
// Idempotent: mehrfach ausfuehrbar, legt nichts doppelt an.
import fs from "node:fs";

const talentsPath = new URL("../../data/europe-talents.json", import.meta.url);
const radarPath = new URL("../../data/europe-radar.json", import.meta.url);
const talents = JSON.parse(fs.readFileSync(talentsPath, "utf8"));
const radar = JSON.parse(fs.readFileSync(radarPath, "utf8"));

const GAC = "https://greatamericanconference.com/news/2026/12/1/eight-named-as-finalists-for-harlon-hill-trophy-as-division-ii-football-player-of-the-year.aspx";
const JCLUB = "https://dickinsonathletics.com/news/2026/12/4/football-fb-sorensen-named-semifinalist-for-the-2026-gagliardi-trophy-presented-by-stearns-bank.aspx";

const FINALIST = "Harlon-Hill-Finalist 2026";
const REGIONAL = "Harlon-Hill-Regionalkandidat 2026";
const HALB = "Gagliardi-Halbfinalist 2026";

const SATZ = {
  [FINALIST]: ` ${FINALIST}: Am 2. Dezember 2026 wählten ihn die Sports Information Directors seiner Super Region unter die acht Finalisten der Harlon Hill Trophy; den Sieger bestimmen alle 176 SIDs der Division II, bekanntgegeben wird er am 18. Dezember.`,
  [REGIONAL]: ` ${REGIONAL}: Bei der Regionalwahl am 2. Dezember 2026 kam er unter die sechs Kandidaten seiner Super Region, nicht aber unter die acht Finalisten der Harlon Hill Trophy.`,
  [HALB]: ` ${HALB}: Am 4. Dezember 2026 nahm ihn der J-Club unter die 16 Halbfinalisten der Gagliardi Trophy auf; die Finalisten folgen am 17. Dezember.`,
};
const QUELLE = { [FINALIST]: ["greatamericanconference.com", GAC], [REGIONAL]: ["greatamericanconference.com", GAC], [HALB]: ["dickinsonathletics.com", JCLUB] };

const STATUS = {
  "JayJay Jordan": FINALIST,
  "Hunter Patterson": FINALIST,
  "Cephus Harris": FINALIST,
  "Gunnar Hensley": FINALIST,
  "Andrew Miller": FINALIST,
  "Judd Novak": REGIONAL,
  "Hank Kraft": REGIONAL,
  "Kellen Reed": REGIONAL,
  "Jordan Pachot": REGIONAL,
  "Trey Feeney": HALB,
  "Dom Esposito": HALB,
};

// Eine Quelle unter einem Schluessel eintragen, ohne eine vorhandene andere
// URL desselben Hosts zu ueberschreiben (z. B. GAC-Meldung 2025 bei Miller).
function quelleSetzen(map, host, url) {
  if (map[host] === url) return host;
  const k = map[host] ? `${host} 2026` : host;
  map[k] = url;
  return k;
}

for (const [name, label] of Object.entries(STATUS)) {
  const [host, url] = QUELLE[label];
  const d = talents.players.find((p) => p.name === name);
  if (d) {
    if (label === FINALIST) d.highlight = d.highlight.replace("Harlon-Hill-Nominee 2026", FINALIST);
    if (!d.report_de.includes(label)) d.report_de = d.report_de.trimEnd() + SATZ[label];
    d.source_urls ??= {};
    const k = quelleSetzen(d.source_urls, host, url);
    if (!d.sources.includes(k)) d.sources.push(k);
  }
  const r = radar.players.find((p) => p.name === name);
  if (!r) throw new Error(`${name} fehlt im Radar`);
  quelleSetzen(r.sources, host, url);
  if (!r.from_detail) {
    // Kuratierte Eintraege: Etikett direkt setzen. Die Nominee-Stufe derselben
    // Saison geht in der hoeheren Stufe auf.
    r.honors = r.honors.filter((h) => !(label !== HALB && h === "Harlon-Hill-Nominee 2026"));
    if (!r.honors.includes(label)) r.honors.unshift(label);
  }
}

// --- Neue Radar-Eintraege ---------------------------------------------------
const STAND_D2 = "College-Statistik, Stand 13.12.2026";
const STAND_D3 = "College-Statistik, Zwischenstand 13.12.2026 während der D3-Playoffs";
const basis = {
  europlayers_url: null, hudl_url: null, instagram: null, nfl_note: null,
  europe_note: null, transfer_note: null, stats_2025: null, stats_source: null,
  pro_note: null, passport: null, has_detail: false,
};
const FERTIG = "Laut Kaderangabe im Abschlussjahr – für die europäische Saison 2027 zu haben.";

const radarNeu = [
  {
    name: "Josh Ehrlich", position: "QB", college: "UNC Pembroke", division: "NCAA Division II",
    class_year: "Fifth-Year Senior", height: "6'1\"", weight: "205 lbs", hometown: "Annapolis, Maryland",
    honors: [FINALIST],
    sources: {
      "uncpbraves.com": "https://uncpbraves.com/sports/football/stats/2026",
      "uncpbraves.com Kader": "https://uncpbraves.com/sports/football/roster/josh-ehrlich/15018",
      "greatamericanconference.com": GAC,
      "robesonian.com": "https://www.robesonian.com/sports/430343/braves-ehrlich-named-finalist-for-harlon-hill-trophy",
    },
    ...basis, availability: "verfuegbar",
    eligibility_note: "Laut Kaderangabe im fünften Jahr – für die europäische Saison 2027 zu haben.",
    stats_2026: `15 Spiele, 249/397 Pässe (62,7 %), 3.629 Yards, 34 TD, 6 INT; 238 Läufe, 1.058 Yards, 14 TD (${STAND_D2})`,
  },
  {
    name: "Navi Bruzon", position: "QB", college: "CSU Pueblo", division: "NCAA Division II",
    class_year: "Sophomore", height: "5'10\"", weight: "195 lbs", hometown: "Peoria, Arizona",
    honors: [FINALIST],
    sources: {
      "gothunderwolves.com": "https://gothunderwolves.com/sports/football/stats/2026",
      "gothunderwolves.com Kader": "https://gothunderwolves.com/sports/football/roster/navi-bruzon/10269",
      "greatamericanconference.com": GAC,
    },
    ...basis, availability: "gebunden",
    eligibility_note: "Laut Kader 2026 Sophomore (2024 Redshirt an Arizona State, 2025 Highland CC) – noch College-Eligibility. Die Harlon-Hill-Meldung führt ihn als Senior; maßgeblich bleibt bis zur Klärung die Kaderangabe.",
    stats_2026: `14 Spiele, 218/354 Pässe (61,6 %), 3.487 Yards, 37 TD, 11 INT; 131 Läufe, 354 Yards, 6 TD (${STAND_D2})`,
  },
  {
    name: "Charlie Bubonics", position: "QB", college: "Baldwin Wallace", division: "NCAA Division III",
    class_year: "Senior", height: "6'1\"", weight: "185 lbs", hometown: "Solon, Ohio",
    honors: [HALB],
    sources: {
      "bwyellowjackets.com": "https://bwyellowjackets.com/sports/football/stats/2026",
      "bwyellowjackets.com Kader": "https://bwyellowjackets.com/sports/football/roster/charlie-bubonics/12796",
      "dickinsonathletics.com": JCLUB,
    },
    ...basis, availability: "verfuegbar", eligibility_note: FERTIG,
    stats_2026: `13 Spiele, 226/364 Pässe (62,1 %), 3.040 Yards, 46 TD, 5 INT; 89 Läufe, 321 Yards, 6 TD (${STAND_D3})`,
  },
  {
    name: "Mark Forcucci", position: "QB", college: "Wheaton (Ill.)", division: "NCAA Division III",
    class_year: "Senior", height: "6'0\"", weight: "189 lbs", hometown: "Winfield, Illinois",
    honors: [HALB],
    sources: {
      "athletics.wheaton.edu": "https://athletics.wheaton.edu/sports/football/stats/2026",
      "athletics.wheaton.edu Kader": "https://athletics.wheaton.edu/sports/football/roster/mark-forcucci/11950",
      "dickinsonathletics.com": JCLUB,
    },
    ...basis, availability: "verfuegbar", eligibility_note: FERTIG,
    stats_2026: `11 Spiele, 219/329 Pässe (66,6 %), 2.692 Yards, 29 TD, 7 INT; 70 Läufe, 240 Yards, 4 TD (${STAND_D3})`,
  },
  {
    name: "Terry Hicks", position: "RB", college: "Hampden-Sydney", division: "NCAA Division III",
    class_year: "Senior", height: "6'0\"", weight: "205 lbs", hometown: "Clayton, North Carolina",
    honors: [HALB],
    sources: {
      "hscathletics.com": "https://hscathletics.com/sports/football/stats/2026",
      "hscathletics.com Kader": "https://hscathletics.com/sports/football/roster/terry-hicks/6797",
      "dickinsonathletics.com": JCLUB,
    },
    ...basis, availability: "verfuegbar", eligibility_note: FERTIG,
    stats_2026: `11 Spiele, 268 Läufe, 1.555 Yards (5,8 pro Lauf), 14 TD; 19 Receptions, 108 Yards, 1 TD (${STAND_D3})`,
  },
  {
    name: "TJ Scannell", position: "LB", college: "Trinity (Texas)", division: "NCAA Division III",
    class_year: "Graduate", height: "5'11\"", weight: "215 lbs", hometown: "San Antonio, Texas",
    honors: [HALB],
    sources: {
      "trinitytigers.com": "https://trinitytigers.com/sports/football/stats/2026",
      "trinitytigers.com Kader": "https://trinitytigers.com/sports/football/roster/tj-scannell/10251",
      "dickinsonathletics.com": JCLUB,
    },
    ...basis, availability: "verfuegbar",
    eligibility_note: "Laut Kaderangabe Graduate Student – für die europäische Saison 2027 zu haben.",
    stats_2026: `11 Spiele, 114 Tackles (68 solo), 15 TFL, 9 Sacks, 4 erzwungene Fumbles, 3 abgewehrte Pässe (${STAND_D3})`,
  },
];

// --- Schreibweise nach Hochschule ------------------------------------------
// Der Bio-Abgleich vom 13.12. fand zwei Namen, die wir aus den Auswahlteams
// uebernommen haben, die Hochschule aber anders schreibt. Massgeblich ist die
// Hochschule; die Identitaet ist jeweils ueber ein zweites Merkmal gesichert.
//  - Klayton Batten: Bio auf shepherdrams.com (rp_id=5193) nennt die AP-
//    Second-Team-All-America-Auswahl 2025 als DB.
//  - Jeffery Jones: Kader nmhuathletics.com (rp_id=7370), Hometown
//    St. Petersburg, Florida wie im Radar.
const SCHREIBWEISE = { "Klayten Batten": "Klayton Batten", "Jeffrey Jones": "Jeffery Jones" };
for (const [alt, neuName] of Object.entries(SCHREIBWEISE)) {
  for (const p of [...radar.players, ...talents.players]) {
    if (p.name === alt) p.name = neuName;
    for (const f of ["highlight", "report_de", "stats_2026"]) {
      if (typeof p[f] === "string") p[f] = p[f].replaceAll(alt, neuName).replaceAll(alt.split(" ")[0] + " ", p.name === neuName ? neuName.split(" ")[0] + " " : alt.split(" ")[0] + " ");
    }
  }
}

const key = (p) => `${p.name}|${p.division}`;
const DIV_ORDER = { "NCAA Division II": 0, "NCAA Division III": 1, NAIA: 2 };
const POS_ORDER = ["QB","RB","WR","TE","OL","T","G","C","DL","DE","DT","LB","DB","CB","S","K","P","LS","RS","RET","APB","AP","ATH","ST"];
let neu = 0;
for (const r of radarNeu) {
  if (radar.players.some((p) => key(p) === key(r))) continue;
  radar.players.push(r);
  neu++;
}
radar.players.sort(
  (a, b) =>
    DIV_ORDER[a.division] - DIV_ORDER[b.division] ||
    (POS_ORDER.indexOf(a.position) + 1 || 99) - (POS_ORDER.indexOf(b.position) + 1 || 99) ||
    a.name.localeCompare(b.name),
);
talents.updated = radar.updated = "2026-12-13";
fs.writeFileSync(talentsPath, JSON.stringify(talents, null, 2) + "\n");
fs.writeFileSync(radarPath, JSON.stringify(radar, null, 2) + "\n");
console.log(`Status nachgezogen: ${Object.keys(STATUS).length}; neu im Radar: ${neu}`);
