// Nachtrag 22.12.2026 zum Wochenlauf vom 20.12.
//
// 1. D2CCA All-America 2026 (15.12.): Die Gesamtliste ist nicht abrufbar, die
//    Auswahl ist aus den Meldungen der Hochschulen belegt - Harding (Williams,
//    Miller, dazu Windom aus der Ferris-State-Zeile derselben Meldung),
//    Minnesota State (Hawkinson), UNC Pembroke via Robesonian (Giles),
//    Augustana (Hensley), Michigan Tech via Mining Gazette (Koch; die Seite
//    sperrt Skripte, belegt ueber die Suchmaschine).
// 2. VSN NAIA All-America 2026 (Victory Sports Network, 20.12.) als dritte
//    unabhaengige Auswahl fuer die NAIA.
// 3. David Weber: Die zweite Quelle (Daily Record) war nicht abrufbar und wird
//    durch das SportsGrid-Profil ersetzt (K, Central Washington, Geburtsort
//    Sevelen/Schweiz).
// Idempotent.
import fs from "node:fs";

const talentsPath = new URL("../../data/europe-talents.json", import.meta.url);
const radarPath = new URL("../../data/europe-radar.json", import.meta.url);
const talents = JSON.parse(fs.readFileSync(talentsPath, "utf8"));
const radar = JSON.parse(fs.readFileSync(radarPath, "utf8"));

const HARDING = ["hardingsports.com", "https://hardingsports.com/news/2026/12/15/williams-regan-and-miller-named-to-2026-d2cca-all-america-football-team.aspx"];
const Q = {
  harding: HARDING,
  msu: ["msumavericks.com", "https://msumavericks.com/news/2026/12/15/football-hawkinson-and-wright-add-d2cca-all-america-accolades.aspx"],
  uncp: ["robesonian.com", "https://www.robesonian.com/sports/430834/uncps-giles-named-d2cca-first-team-all-american"],
  augie: ["goaugie.com", "https://goaugie.com/news/2026/12/15/football-sattler-and-hensley-garner-d2cca-all-american-honors.aspx"],
  mtu: ["mininggazette.com", "https://www.mininggazette.com/sports/local-sports/2026/12/koch-and-devries-named-d2cca-second-team-all-americans/"],
  vsn: ["victorysportsnetwork.com", "https://victorysportsnetwork.com/2026/12/20/whitwell-miller-and-rode-headline-vsns-2026-naia-football-awards-and-all-america-teams"],
};
const d2cca = (t) => `D2CCA ${t} Team All-America 2026`;
const vsn = (t) => `VSN ${t} Team All-America 2026`;

function quelle(map, [host, url]) {
  if (Object.values(map).includes(url)) return null;
  let k = host;
  if (map[k]) k = `${host} 2026`;
  if (map[k]) k = `${host} 12/2026`;
  if (map[k]) throw new Error(`Quellenschluessel belegt: ${k}`);
  map[k] = url;
  return k;
}
const eintrag = (n) => {
  const r = radar.players.find((p) => p.name === n);
  if (!r) throw new Error(`${n} fehlt im Radar`);
  return r;
};

const EHRUNG = {
  "Jarvis Windom": [d2cca("First"), Q.harding],
  "Cobe Williams": [d2cca("First"), Q.harding],
  "Andrew Miller": [d2cca("Second"), Q.harding],
  "Jack Hawkinson": [d2cca("First"), Q.msu],
  "Fred Giles": [d2cca("First"), Q.uncp],
  "Gunnar Hensley": [d2cca("Second"), Q.augie],
  "Chase Koch": [d2cca("Second"), Q.mtu],
  "Isaiah Lopez": [vsn("First"), Q.vsn],
  "Ryan Whitwell": [vsn("First"), Q.vsn],
  "Davontaye Saunders": [vsn("First"), Q.vsn],
  "Drew Sellon": [vsn("First"), Q.vsn],
  "Levi Torgerson": [vsn("First"), Q.vsn],
  "Drew Priddy": [vsn("First"), Q.vsn],
  "Larry Montgomery": [vsn("First"), Q.vsn],
  "Reece Byerly": [vsn("First"), Q.vsn],
  "Lance Mathews": [vsn("First"), Q.vsn],
  "Isaac Kacmarynski": [vsn("First"), Q.vsn],
  "Isaiah Hasten": [vsn("First"), Q.vsn],
  "Kellen Moore": [vsn("First"), Q.vsn],
  "Jalil Brown": [vsn("Second"), Q.vsn],
  "Kyree Watkins": [vsn("Second"), Q.vsn],
  "Shea Yurkunas": [vsn("Second"), Q.vsn],
  "Eli Nourse": [vsn("Third"), Q.vsn],
  "Jayden Calhoun": [vsn("Third"), Q.vsn],
  "Dominic Dawson": [vsn("Third"), Q.vsn],
  "Cannon Johnson": [vsn("Third"), Q.vsn],
  "Stephen Leinen": [vsn("Third"), Q.vsn],
};

for (const [name, [label, q]] of Object.entries(EHRUNG)) {
  const r = eintrag(name);
  quelle(r.sources, q);
  const d = talents.players.find((p) => p.name === name);
  if (d) {
    const k = quelle(d.source_urls, q);
    if (k) d.sources.push(k);
    if (!d.report_de.includes(label)) d.report_de = `${d.report_de.trimEnd()} Dazu ${label}.`;
  }
  if (!r.from_detail && !r.honors.includes(label)) {
    // hinter die Einzelauszeichnungen und die anderen 2026er Teams einsortieren
    const i = r.honors.findIndex((h) => / 2025$/.test(h));
    r.honors.splice(i < 0 ? r.honors.length : i, 0, label);
  }
}

// Reihenfolge: Einzelauszeichnungen vor Auswahlteams, die neuere Saison zuerst.
const rang = (h) => {
  const jahr = Number(h.match(/20\d\d/)?.[0] ?? 2025);
  const team = /All-America|First Team|Second Team|Third Team/.test(h) && !/Player of the Year|Trophy|Award|Finalist|Nominee|Regionalkandidat/.test(h);
  return (2030 - jahr) * 2 + (team ? 1 : 0);
};
for (const r of radar.players) if (!r.from_detail) r.honors = r.honors.map((h, i) => [h, i]).sort((a, b) => rang(a[0]) - rang(b[0]) || a[1] - b[1]).map(([h]) => h);

// Weber: nicht abrufbare Quelle ersetzen
for (const p of [eintrag("David Weber"), talents.players.find((x) => x.name === "David Weber")]) {
  const map = p.sources && !Array.isArray(p.sources) ? p.sources : p.source_urls;
  if (map["dailyrecordnews.com"]) {
    delete map["dailyrecordnews.com"];
    if (Array.isArray(p.sources)) p.sources = p.sources.filter((s) => s !== "dailyrecordnews.com");
  }
  const k = quelle(map, ["sportsgrid.com", "https://www.sportsgrid.com/cfb/players/david-weber/98385"]);
  if (k && Array.isArray(p.sources)) p.sources.push(k);
}

// 4. Hudl: Sitemaps neu gelesen (22.12.) fuer alle Eintraege ohne Profil-Link;
//    zugeordnet nur, wenn die Hochschule in der og:description des Profils
//    steht (verify-hudl.mjs). Vier mehrdeutige Namen verworfen: Hunter
//    Patterson, Mark Forcucci, Seth Kortenhoeven, Isaiah Hasten.
const HUDL = {
  "Jordan Pachot|NCAA Division II": "https://www.hudl.com/profile/25461728/jordan-pachot",
  "Josh Ehrlich|NCAA Division II": "https://www.hudl.com/profile/10753078/josh-ehrlich",
  "Judd Novak|NCAA Division II": "https://www.hudl.com/profile/12206510/judd-novak",
  "Navi Bruzon|NCAA Division II": "https://www.hudl.com/profile/14825913/navi-bruzon",
  "Hank Kraft|NCAA Division II": "https://www.hudl.com/profile/17855665/hank-kraft",
  "Ryder Bumgarner|NCAA Division II": "https://www.hudl.com/profile/12690579/ryder-bumgarner",
  "Christian Kretz|NCAA Division II": "https://www.hudl.com/profile/11843842/christian-kretz",
  "Shea Ruddy|NCAA Division II": "https://www.hudl.com/profile/19409759/shea-ruddy",
  "Adam Conklin|NCAA Division II": "https://www.hudl.com/profile/18007929/adam-conklin",
  "Cobe Williams|NCAA Division II": "https://www.hudl.com/profile/10873157/cobe-williams",
  "Isaac Gray|NCAA Division II": "https://www.hudl.com/profile/19693271/isaac-gray",
  "Jarvis Windom|NCAA Division II": "https://www.hudl.com/profile/16280868/jarvis-windom",
  "Will Hart|NCAA Division II": "https://www.hudl.com/profile/17952679/will-hart",
  "Clayton Power|NCAA Division II": "https://www.hudl.com/profile/16220356/clayton-power",
  "Jack Hawkinson|NCAA Division II": "https://www.hudl.com/profile/25603187/jack-hawkinson",
  "Jake Adams|NCAA Division II": "https://www.hudl.com/profile/19591423/jake-adams",
  "Owen Fitzgerald|NCAA Division II": "https://www.hudl.com/profile/17737783/owen-fitzgerald",
  "Wilfredo Diaz|NCAA Division II": "https://www.hudl.com/profile/13037461/wilfredo-diaz",
  "Tyler Schultze|NCAA Division II": "https://www.hudl.com/profile/11094980/tyler-schultze",
  "Elijah Guyton|NCAA Division II": "https://www.hudl.com/profile/15812248/elijah-guyton",
  "Ty Quintois|NCAA Division II": "https://www.hudl.com/profile/19124896/ty-quintois",
  "Charlie Bubonics|NCAA Division III": "https://www.hudl.com/profile/19611929/charlie-bubonics",
  "Jack Curtis|NCAA Division III": "https://www.hudl.com/profile/8049254/jack-curtis",
  "Thomas Vaccaro|NCAA Division III": "https://www.hudl.com/profile/9508939/thomas-vaccaro",
  "Terry Hicks|NCAA Division III": "https://www.hudl.com/profile/19587168/terry-hicks",
  "Frederik Fjeldseth|NCAA Division III": "https://www.hudl.com/profile/9241555/frederik-fjeldseth",
  "Alexander Pellikka|NCAA Division III": "https://www.hudl.com/profile/10009146/alexander-pellikka",
  "Toby Spalinger|NCAA Division III": "https://www.hudl.com/profile/17839584/toby-spalinger",
  "Caleb Luz|NCAA Division III": "https://www.hudl.com/profile/19766662/caleb-luz",
  "Peter Johanik|NCAA Division III": "https://www.hudl.com/profile/11603315/peter-johanik",
  "Joaquin Acuna|NCAA Division III": "https://www.hudl.com/profile/19765691/joaquin-acuna",
  "TJ Scannell|NCAA Division III": "https://www.hudl.com/profile/17559025/tj-scannell",
  "Zeshan Dixon|NCAA Division III": "https://www.hudl.com/profile/19475266/zeshan-dixon",
  "Pedro Altamirano|NCAA Division III": "https://www.hudl.com/profile/23336328/pedro-altamirano",
  "Cade Johannsen|NCAA Division III": "https://www.hudl.com/profile/17813940/cade-johannsen",
  "Kyle Norris|NCAA Division III": "https://www.hudl.com/profile/10057388/kyle-norris",
  "Isaiah Lopez|NAIA": "https://www.hudl.com/profile/21108938/isaiah-lopez",
  "Ryan Whitwell|NAIA": "https://www.hudl.com/profile/21841231/ryan-whitwell",
  "Dominic Dawson|NAIA": "https://www.hudl.com/profile/11465604/dominic-dawson",
  "Drew Priddy|NAIA": "https://www.hudl.com/profile/19683699/drew-priddy",
  "Jayden Calhoun|NAIA": "https://www.hudl.com/profile/13074743/jayden-calhoun",
  "Isaac Kacmarynski|NAIA": "https://www.hudl.com/profile/13008754/isaac-kacmarynski",
  "Kellen Moore|NAIA": "https://www.hudl.com/profile/19476875/kellen-moore",
};
let hudl = 0;
for (const r of radar.players) {
  const url = HUDL[`${r.name}|${r.division}`];
  if (url && !r.hudl_url) { r.hudl_url = url; hudl++; }
}
console.log(`Hudl-Profile ergaenzt: ${hudl}`);

talents.updated = radar.updated = "2026-12-22";
fs.writeFileSync(talentsPath, JSON.stringify(talents, null, 2) + "\n");
fs.writeFileSync(radarPath, JSON.stringify(radar, null, 2) + "\n");
console.log(`Ehrungen nachgetragen: ${Object.keys(EHRUNG).length}`);
