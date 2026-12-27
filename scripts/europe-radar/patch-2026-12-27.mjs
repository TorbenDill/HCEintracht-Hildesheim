// Wochenlauf 27.12.2026 (Nacht auf Sonntag).
//
// 1. Auswahlteams, die nach dem 22.12. erschienen sind: D3football.com
//    (22.12.) und Walter Camp fuer Division II, III und NAIA (23.12.). Dazu
//    D2CCA-Auswahlen, die beim Nachtrag am 22.12. noch fehlten.
//    d3football.com antwortet Skripten mit einer Bot-Abfrage (HTTP 202, leer);
//    das wird nicht umgangen. Die vollstaendige Liste druckt Wartburg ab.
// 2. Neue Eintraege: nur Abschlussjahrgaenge mit mindestens zwei unabhaengigen
//    Auswahlen, davon eine im First oder Second Team (Walter Camp kennt nur ein
//    Team), und belegten Massen.
// 3. Korrektur: Spieler mit laufendem NFL-/CFL-Vertrag standen als
//    "verfuegbar" im Filter "Nur sofort verfuegbar".
// Offen: TJ Covington, Brodey Johnson (Midland) und Hayden McDonald (Taylor):
//    Kaderseiten sperren Skripte, Saisonzahlen bzw. Masse nicht belegt. John
//    Harman, Cade Harriman, Ethan Lett weiter ohne Statistik. Karsten Libby,
//    Tyler Vasey, Liam Malgieri: bisher nur eine Auswahl.
//    AFCA-Team Division II am 27.12. weiter nicht veroeffentlicht.
// Idempotent.
import fs from "node:fs";

const talentsPath = new URL("../../data/europe-talents.json", import.meta.url);
const radarPath = new URL("../../data/europe-radar.json", import.meta.url);
const talents = JSON.parse(fs.readFileSync(talentsPath, "utf8"));
const radar = JSON.parse(fs.readFileSync(radarPath, "utf8"));

const Q = {
  d3: ["go-knights.net", "https://go-knights.net/news/2026/12/23/football-three-knights-earn-all-american-accolades-from-d3football-com.aspx"],
  wc2: ["waltercamp.org", "https://waltercamp.org/news/2026-walter-camp-division-ii-all-america-team"],
  wc3: ["waltercamp.org", "https://waltercamp.org/news/2026-walter-camp-ncaa-division-iii-all-america-team"],
  wcN: ["waltercamp.org", "https://waltercamp.org/news/2026-walter-camp-naia-all-american-team"],
  wcReed: ["waltercamp.org", "https://waltercamp.org/news/reed-grand-valley-state-and-annese-ferris-state-selected-as-walter-camp-division-ii-player-and"],
  wcFeeney: ["waltercamp.org", "https://waltercamp.org/news/feeney-st-john-s-and-blumenauer-suny-cortland-named-walter-camp-2026-ncaa-division-iii-player"],
  wcHettick: ["waltercamp.org", "https://waltercamp.org/news/hettick-dakota-state-and-rode-indiana-wesleyan-named-walter-camp-2026-naia-player-and-coach-of"],
  apD2: ["lethbridgeherald.com", "https://lethbridgeherald.com/sports/national-sports/2026/12/16/slippery-rocks-jayjay-jordan-davenports-cephus-harris-top-the-ap-division-ii-all-america-team/"],
  apD3: ["lethbridgeherald.com", "https://lethbridgeherald.com/sports/national-sports/2026/12/17/record-setting-saint-johns-qb-offensive-player-of-year-on-ap-division-iii-all-america-team/"],
  apN: ["lethbridgeherald.com", "https://lethbridgeherald.com/sports/national-sports/2026/12/18/indiana-wesleyan-montana-tech-enter-title-game-with-3-players-each-on-ap-naia-all-america-1st-team/"],
  afcaD3: ["afca.com", "https://www.afca.com/trey-feeney-from-st-johns-and-hobarts-zeshan-dixon-headline-the-2026-afca-division-iii-coaches-all-america-teams/"],
  afcaN: ["victorysportsnetwork.com", "https://victorysportsnetwork.com/2026/12/16/lindsey-wilsons-saunders-and-friends-lopez-headline-the-2026-afca-naia-coaches-all-america-teams/"],
  vsn: ["victorysportsnetwork.com", "https://victorysportsnetwork.com/2026/12/20/whitwell-miller-and-rode-headline-vsns-2026-naia-football-awards-and-all-america-teams"],
  ccaRock: ["rockathletics.com", "https://rockathletics.com/news/2026/12/15/football-jordan-headlines-eight-sru-all-america-selections.aspx"],
  ccaReed: ["gvsulakers.com", "https://gvsulakers.com/news/2026/12/16/football-three-lakers-earn-cca-all-america-honors.aspx"],
  ccaHarris: ["dupanthers.com", "https://dupanthers.com/news/2026/12/16/football-harris-and-baskin-named-first-team-all-american.aspx"],
  ccaFitz: ["assumptiongreyhounds.com", "https://assumptiongreyhounds.com/news/2026/12/15/football-owen-fitzgerald-takes-home-d2cca-second-team-all-american-honors.aspx"],
  ccaDiaz: ["calvulcans.com", "https://calvulcans.com/news/2026/12/15/football-diaz-voted-d2cca-second-team-all-american.aspx"],
  ccaQuintois: ["esuwarriors.com", "https://esuwarriors.com/news/2026/12/15/quintois-named-second-team-all-american-by-d2cca.aspx"],
  ccaKretz: ["javelinaathletics.com", "https://javelinaathletics.com/news/2026/12/15/football-christian-kretz-named-d2cca-second-team-all-american.aspx"],
  ccaAdams: ["northernsun.org", "https://northernsun.org/news/2026/12/15/five-from-nsic-earn-d2cca-football-all-america-accolades.aspx"],
  ccaBoss: ["esuhornets.com", "https://esuhornets.com/news/2026/12/22/all-american-honors-continue-for-emporia-state-football.aspx"],
  ccaHart: ["thesac.com", "https://thesac.com/news/2026/12/16/trio-of-sac-student-athletes-named-d2cca-football-all-americans.aspx"],
};
const team = (o, t) => `${o} ${t} Team All-America 2026`;
const d3 = (t) => team("D3football.com", t);
const ap = (t) => team("AP", t);
const afca = (t) => team("AFCA", t);
const vsn = (t) => team("VSN", t);
const cca = (t) => team("D2CCA", t);
const WC = "Walter Camp All-America 2026";
const STAND = "College-Statistik, Stand 27.12.2026";

function quelle(map, [host, url]) {
  if (Object.values(map).includes(url)) return null;
  for (const k of [host, `${host} 2026`, `${host} 12/2026`, `${host} 12/2026 (2)`]) {
    if (!map[k]) { map[k] = url; return k; }
  }
  throw new Error(`Quellenschluessel belegt: ${host}`);
}
const eintrag = (n, div) => {
  const r = radar.players.filter((p) => p.name === n && (!div || p.division === div));
  if (r.length !== 1) throw new Error(`${n}: ${r.length} Treffer im Radar`);
  return r[0];
};
const detail = (r) => talents.players.find((p) => p.name === r.name && p.division === r.division);

// --- 1. Ehrungen im Bestand ----------------------------------------------------
const EHRUNG = {
  // Division III
  "Trey Feeney": [["Walter Camp Player of the Year 2026 (Division III)", Q.wcFeeney], [d3("First"), Q.d3], [WC, Q.wc3]],
  "Terry Hicks": [[d3("First"), Q.d3]],
  "Eli Aston": [[d3("First"), Q.d3]],
  "Dom Esposito": [[d3("First"), Q.d3], [WC, Q.wc3]],
  "Logan Frederick": [[d3("First"), Q.d3]],
  "Alexander Pellikka": [[d3("First"), Q.d3]],
  "Cortez Jones": [[d3("First"), Q.d3]],
  "JP Chaney": [[d3("First"), Q.d3], [WC, Q.wc3]],
  "Tyler Sordillo": [[d3("First"), Q.d3]],
  "TJ Scannell": [[d3("First"), Q.d3], [WC, Q.wc3]],
  "Nazair Jean-Lubin": [[d3("First"), Q.d3], [WC, Q.wc3]],
  "Cade Johannsen": [[d3("First"), Q.d3]],
  "Seth Kortenhoeven": [[d3("First"), Q.d3]],
  "Thomas Vaccaro": [[d3("Second"), Q.d3]],
  "Nate Wrublik": [[d3("Second"), Q.d3], [WC, Q.wc3]],
  "Zeshan Dixon": [[d3("Second"), Q.d3]],
  "B.J. Stewart": [[d3("Second"), Q.d3]],
  "Kaiden Roden": [[d3("Third"), Q.d3]],
  "Pedro Altamirano": [[d3("Third"), Q.d3], [WC, Q.wc3]],
  "Vincent Insinga": [[d3("Fourth"), Q.d3], [WC, Q.wc3]],
  "Caleb Luz": [[d3("Fourth"), Q.d3], [WC, Q.wc3]],
  "Sean Ryniec": [[d3("Fourth"), Q.d3]],
  "Kyle Norris": [[d3("Fourth"), Q.d3], [WC, Q.wc3]],
  // Division II
  "Kellen Reed": [["Walter Camp Player of the Year 2026 (Division II)", Q.wcReed], [cca("First"), Q.ccaReed], [WC, Q.wc2]],
  "JayJay Jordan": [["D2CCA National Offensive Player of the Year 2026", Q.ccaRock], [cca("First"), Q.ccaRock], [WC, Q.wc2]],
  "Cephus Harris": [[cca("First"), Q.ccaHarris], [WC, Q.wc2]],
  "Gunnar Hensley": [[WC, Q.wc2]],
  "Jarvis Windom": [[WC, Q.wc2]],
  "Cobe Williams": [[WC, Q.wc2]],
  "Will Hart": [[cca("Second"), Q.ccaHart], [WC, Q.wc2]],
  "Ty Quintois": [[cca("Second"), Q.ccaQuintois], [WC, Q.wc2]],
  "Fred Giles": [[WC, Q.wc2]],
  "Jack Hawkinson": [[WC, Q.wc2]],
  "Jake Adams": [[cca("First"), Q.ccaAdams], [WC, Q.wc2]],
  "Tyler Schultze": [[WC, Q.wc2]],
  "Owen Fitzgerald": [[cca("Second"), Q.ccaFitz]],
  "Wilfredo Diaz": [[cca("Second"), Q.ccaDiaz]],
  "Christian Kretz": [[cca("Second"), Q.ccaKretz]],
  "Landon Boss": [[cca("First"), Q.ccaBoss]],
  // NAIA
  "Ryan Whitwell": [[WC, Q.wcN]],
  "Isaiah Lopez": [[WC, Q.wcN]],
  "Drew Sellon": [[WC, Q.wcN]],
  "Levi Torgerson": [[WC, Q.wcN]],
  "Drew Priddy": [[WC, Q.wcN]],
  "Dominic Dawson": [[WC, Q.wcN]],
  "Larry Montgomery": [[WC, Q.wcN]],
  "Stephen Leinen": [[WC, Q.wcN]],
  "Lance Mathews": [[WC, Q.wcN]],
  "Isaac Kacmarynski": [[WC, Q.wcN]],
  "Kellen Moore": [[WC, Q.wcN]],
  "Shea Yurkunas": [[WC, Q.wcN]],
};
const liste = (a) => (a.length < 2 ? a[0] : `${a.slice(0, -1).join(", ")} und ${a.at(-1)}`);
for (const [name, eh] of Object.entries(EHRUNG)) {
  const r = eintrag(name);
  const d = detail(r);
  for (const [, q] of eh) {
    quelle(r.sources, q);
    if (d) { const k = quelle(d.source_urls, q); if (k) d.sources.push(k); }
  }
  const labels = eh.map(([l]) => l);
  if (!r.from_detail) r.honors.push(...labels.filter((l) => !r.honors.includes(l)));
  const neu = labels.filter((l) => d && !d.report_de.includes(l));
  if (neu.length) d.report_de = `${d.report_de.trimEnd()} Weitere Auszeichnungen im Dezember 2026: ${liste(neu)}.`;
}
{
  const d = detail(eintrag("Alexander Pellikka"));
  d.highlight = "First Team All-America 2026 bei AFCA und D3football.com – und Schwede: ein Offensive Lineman, der in der GFL keinen Importplatz belegen dürfte.";
}

// --- 2. Verfuegbarkeit richtigstellen -------------------------------------------
for (const n of ["Jack Strand", "Ja’Kobe Clinton", "Tyren Montgomery"]) eintrag(n).availability = "gebunden";
{
  const r = eintrag("Jordan Rogers");
  r.transfer_note = "Spielte 2026 per Ausnahmegenehmigung ein sechstes College-Jahr bei Texas Tech (FBS). Vor einer Ansprache klären, ob er einen Profivertrag anstrebt.";
  quelle(r.sources, ["texastech.com", "https://texastech.com/sports/football/roster/jordan-rogers/14462"]);
}

{
  // AFI zur Verpflichtung: "for the remainder of the 2026 season".
  const r = eintrag("Bay Harvey");
  const satz = "Der Vertrag galt laut American Football International für den Rest der Saison 2026; zu 2027 lag am 27.12.2026 keine Meldung vor.";
  if (!r.europe_note.includes(satz)) r.europe_note = `${r.europe_note.trimEnd()} ${satz}`;
}

// --- 3. Neue Eintraege -----------------------------------------------------------
const D2 = "NCAA Division II", D3 = "NCAA Division III", N = "NAIA";
const FREI = "Laut Kaderangabe im Abschlussjahr – für die europäische Saison 2027 zu haben.";
const basis = {
  europlayers_url: null, hudl_url: null, instagram: null, nfl_note: null, europe_note: null,
  transfer_note: null, stats_2025: null, stats_source: null, pro_note: null, passport: null,
};
const rp = (host, id) => [host, `https://${host}/roster.aspx?rp_id=${id}`];
const s = (t) => `${t} (${STAND})`;
const NEU = [
  ["Tim Allen", "DL", "Ferris State", D2, "Senior", "6'3\"", "245 lbs", "Coopersville, Michigan", ["GLIAC Defensive Lineman of the Year 2026", ap("Second"), WC], [Q.apD2, Q.wc2, ["ferris.edu", "https://www.ferris.edu/news/archive/2026/ferris-state-football-tony-annese-named-2026-gliac-coach-of-the-year-among-other-bulldog-honors.htm"]], "40 Tackles, 2 Sacks, 2 erzwungene Fumbles nach 12 von 16 Spielen (Ferris State, Zwischenstand; Endstand nicht abrufbar)", "Laut AP-Meldung im Abschlussjahr – für die europäische Saison 2027 zu haben."],

  ["Charlie Plum", "TE", "St. John’s", D3, "Senior", "6'4\"", "240 lbs", "Inver Grove Heights, Minnesota", [ap("First"), d3("Second")], [Q.apD3, Q.d3, rp("gojohnnies.com", 17505)], s("13 Spiele, 57 Receptions, 787 Yards (13,8 pro Fang), 7 TD")],
  ["Riley Schwellenbach", "WR", "St. John’s", D3, "Senior", "5'9\"", "160 lbs", "Woodbury, Minnesota", [ap("First"), d3("Second")], [Q.apD3, Q.d3, rp("gojohnnies.com", 17515), ["gojohnnies.com 2026", "https://gojohnnies.com/news/2026/11/23/football-sjus-feeney-fasching-earn-2026-miac-awards-17-johnnies-named-all-miac.aspx"]], s("13 Spiele, 100 Receptions, 1.447 Yards (14,5 pro Fang), 14 TD")],
  ["Westin Bruce", "WR", "Hendrix", D3, "Senior", "6'3\"", "200 lbs", "Georgetown, Texas", [afca("Second"), d3("Fourth")], [Q.afcaD3, Q.d3, rp("hendrixwarriors.com", 9372)], s("10 Spiele, 62 Receptions, 1.234 Yards (19,9 pro Fang), 10 TD")],
  ["Michael Bougie", "OL", "St. John’s", D3, "Senior", "6'5\"", "310 lbs", "South St. Paul, Minnesota", [ap("First"), d3("First"), WC], [Q.apD3, Q.d3, Q.wc3, rp("gojohnnies.com", 17445)], null],
  ["Mason McNeill", "OL", "UW-Whitewater", D3, "Senior", "6'1\"", "294 lbs", "Bristol, Wisconsin", [d3("First"), ap("Second")], [Q.d3, Q.apD3, rp("uwwsports.com", 19702)], null],
  ["Jaegar Ash", "OL", "Bethel (MN)", D3, "Senior", "6'1\"", "280 lbs", "Milaca, Minnesota", [afca("First"), d3("Third")], [Q.afcaD3, Q.d3, rp("athletics.bethel.edu", 17230)], null],
  ["Andrew Belford", "OL", "Christopher Newport", D3, "Senior", "6'2\"", "305 lbs", "Chesapeake, Virginia", [afca("First"), d3("Third")], [Q.afcaD3, Q.d3, rp("cnusports.com", 21084)], null],
  ["Mason Butchee", "OL", "Hardin-Simmons", D3, "Senior", "6'0\"", "270 lbs", "Stephenville, Texas", [ap("Second"), d3("Third")], [Q.apD3, Q.d3, rp("hsuathletics.com", 9116)], null],
  ["Nick Lulow", "OL", "Baldwin Wallace", D3, "Senior", "6'0\"", "255 lbs", "Painesville, Ohio", [ap("First"), d3("Fourth")], [Q.apD3, Q.d3, rp("bwyellowjackets.com", 12831)], null],
  ["Jake Walker", "DL", "Wartburg", D3, "Senior", "6'2\"", "274 lbs", "Waverly, Iowa", [afca("First"), ap("Third"), d3("Third")], [Q.afcaD3, Q.apD3, Q.d3, rp("go-knights.net", 17895)], s("13 Spiele, 58 Tackles, 17,5 TFL, 6,5 Sacks, 8 QB-Hurries")],
  ["JD Crouse", "DL", "Baldwin Wallace", D3, "Senior", "6'3\"", "205 lbs", "North Lima, Ohio", [ap("Second"), WC], [Q.apD3, Q.wc3, rp("bwyellowjackets.com", 12806)], s("13 Spiele, 49 Tackles, 13 TFL, 8,5 Sacks, 1 INT, 1 TD")],
  ["Nolan Hartsel", "LB", "Baldwin Wallace", D3, "Senior", "6'2\"", "200 lbs", "Lodi, Ohio", [ap("First"), d3("Second")], [Q.apD3, Q.d3, rp("bwyellowjackets.com", 12821)], s("14 Spiele, 98 Tackles (51 solo), 9,5 TFL, 3 Sacks, 3 INT, 10 QB-Hurries")],
  ["Colin Moore", "DB", "Wheaton (Ill.)", D3, "Senior", "6'1\"", "208 lbs", "Wheaton, Illinois", [ap("First"), d3("First")], [Q.apD3, Q.d3, rp("athletics.wheaton.edu", 11983)], s("14 Spiele, 52 Tackles (36 solo), 7 TFL, 2 INT, 9 abgewehrte Pässe, 3 erzwungene Fumbles")],
  ["Harrison Foster", "DB", "Hardin-Simmons", D3, "Graduate Student", "6'2\"", "210 lbs", "Sweetwater, Texas", [ap("First"), d3("Second")], [Q.apD3, Q.d3, rp("hsuathletics.com", 9137)], s("12 Spiele, 97 Tackles (50 solo), 2 INT, 9 abgewehrte Pässe, 3 erzwungene Fumbles, 1 TD")],
  ["Noah Martin", "DB", "Christopher Newport", D3, "Senior", "5'10\"", "195 lbs", "Spotsylvania, Virginia", [ap("First"), WC], [Q.apD3, Q.wc3, rp("cnusports.com", 21131)], s("12 Spiele, 79 Tackles (40 solo), 4,5 TFL, 3 INT, 3 eroberte Fumbles; 15 Punt-Returns, 155 Yards")],
  ["Lukas Ratliff", "DB", "Marietta", D3, "Senior", "6'3\"", "215 lbs", "New Lexington, Ohio", [d3("First"), WC, ap("Third")], [Q.d3, Q.wc3, Q.apD3, rp("pioneers.marietta.edu", 10557)], s("10 Spiele, 33 Tackles, 6 TFL, 2 Sacks, 2 INT, 7 abgewehrte Pässe, 3 erzwungene Fumbles")],
  ["Zach Hansen", "LS", "Illinois Wesleyan", D3, "Senior", "6'0\"", "250 lbs", "Manteno, Illinois", [ap("First"), d3("Third")], [Q.apD3, Q.d3, rp("iwusports.com", 22522)], null],
  ["CJ Schuster", "LS", "Chicago", D3, "Senior", "5'11\"", "195 lbs", "Groton, Massachusetts", [d3("Second"), ap("Third")], [Q.d3, Q.apD3, rp("athletics.uchicago.edu", 10407), ["midwestconference.org", "https://midwestconference.org/news/2026/12/22/four-players-garner-d3football-com-all-american-honors.aspx"]], "Kein einziger verunglückter Snap bei Punts, Field Goals und Extrapunkten 2026 (Midwest Conference, 22.12.2026)"],
  ["KJ Bratton", "RS", "Roanoke", D3, "Senior", "5'10\"", "180 lbs", "Roanoke, Virginia", [ap("Second"), WC], [Q.apD3, Q.wc3, rp("roanokemaroons.com", 11310)], s("9 Spiele, 16 Kickoff-Returns, 558 Yards (34,9 pro Return), 2 TD; 11 Receptions, 164 Yards, 2 TD; 16 Läufe, 157 Yards, 2 TD")],

  ["Caden Young", "QB", "College of Idaho", N, "Redshirt Senior", "6'3\"", "215 lbs", "Emmett, Idaho", ["Frontier Conference West Player of the Year 2026", afca("First"), vsn("First")], [Q.afcaN, Q.vsn, rp("yoteathletics.com", 9095), ["montanasports.com", "https://www.montanasports.com/college/frontier-conference/frontier-conference-unveils-2026-all-west-division-teams-awards"], ["yoteathletics.com 2026", "https://yoteathletics.com/news/2026/12/6/football-yotes-seasons-ends-in-the-naia-quarterfinal.aspx"]], s("12 Spiele, 160/246 Pässe (65,0 %), 2.308 Yards, 19 TD, 5 INT; 149 Läufe, 1.255 Yards (8,4 pro Lauf), 13 TD")],
  ["Tray Hettick", "QB", "Dakota State", N, "Senior", "6'3\"", "205 lbs", "Selby, South Dakota", ["Walter Camp Player of the Year 2026 (NAIA)", WC, afca("Third")], [Q.wcHettick, Q.wcN, Q.afcaN, ["dsuathletics.com", "https://dsuathletics.com/roster.aspx?rp_id=7056"], ["dsuathletics.com 2026", "https://dsuathletics.com/sports/football/stats/2026"], ["victorysportsnetwork.com 2026", "https://victorysportsnetwork.com/2025/04/28/naia-athlete-profile-tray-hettick-dakota-state-university-football/"]], s("11 Spiele, 243/394 Pässe (61,7 %), 3.658 Yards, 36 TD, 12 INT; 62 Läufe, 110 Yards, 4 TD")],
  ["Arjun Lothe", "QB", "Indiana Wesleyan", N, "Senior", "6'3\"", "215 lbs", "Greenwood, Indiana", [ap("First"), vsn("Second")], [Q.apN, Q.vsn, rp("iwuwildcats.com", 12022)], s("14 Spiele, 241/360 Pässe (66,9 %), 3.718 Yards, 40 TD, 6 INT")],
  ["Ben Larsen", "OL", "Carroll (Mont.)", N, "Redshirt Senior", "6'7\"", "300 lbs", "Washoe Valley, Nevada", [ap("First"), afca("Third"), vsn("Third")], [Q.apN, Q.afcaN, Q.vsn, rp("carrollathletics.com", 5711)], null, "Kader und VSN führen ihn als Redshirt Senior, die AFCA als Redshirt Junior – vor einer Ansprache klären, ob er 2027 noch am College spielt."],
  ["Edward Swisloski", "OL", "Benedictine (Kan.)", N, "Senior", "6'5\"", "365 lbs", "Cabool, Missouri", [ap("Second"), afca("Second"), vsn("Second")], [Q.apN, Q.afcaN, Q.vsn, rp("ravenathletics.com", 12547)], null],
  ["Payton McNealy", "OL", "Grand View (Iowa)", N, "Graduate Student", "6'5\"", "325 lbs", "Hampton, Iowa", [afca("First"), vsn("Third")], [Q.afcaN, Q.vsn, rp("gvvikings.com", 15278)], null],
  ["Quan Evans", "OL", "Campbellsville (Ky.)", N, "Graduate Student", "6'5\"", "280 lbs", "Cincinnati, Ohio", [afca("First"), WC, vsn("Second")], [Q.afcaN, Q.wcN, Q.vsn, rp("campbellsvilletigers.com", 20776)], null],
  ["Darriene Gibbs", "DL", "Tabor (Kan.)", N, "Senior", "6'3\"", "230 lbs", "McPherson, Kansas", [ap("Second"), afca("Third")], [Q.apN, Q.afcaN, rp("taborbluejays.com", 8608)], s("11 Spiele, 67 Tackles (42 solo), 22 TFL, 8,5 Sacks, 2 erzwungene Fumbles")],
  ["Garrett Hathaway", "DL", "Indiana Wesleyan", N, "Senior", "6'2\"", "253 lbs", "Traverse City, Michigan", [ap("Second"), vsn("Second")], [Q.apN, Q.vsn, rp("iwuwildcats.com", 12014)], s("14 Spiele, 52 Tackles, 12,5 TFL, 7,5 Sacks, 2 erzwungene Fumbles")],
  ["Lester Amos", "DL", "McPherson (Kan.)", N, "Senior", "6'3\"", "300 lbs", "Alger, Ohio", [vsn("First"), afca("Second")], [Q.vsn, Q.afcaN, rp("macbulldogs.com", 11031)], s("11 Spiele, 36 Tackles, 13 TFL, 3,5 Sacks")],
  ["Semaj Williams", "DL", "Saint Xavier (Ill.)", N, "Senior", "5'11\"", "260 lbs", "Chicago, Illinois", [afca("Second"), vsn("Second")], [Q.afcaN, Q.vsn, rp("sxucougars.com", 10021)], s("11 Spiele, 56 Tackles, 16,5 TFL, 9 Sacks")],
  ["AJ Schafer", "LB", "Indiana Wesleyan", N, "Senior", "6'1\"", "232 lbs", "Lima, Ohio", [ap("Second"), vsn("Second"), WC], [Q.apN, Q.vsn, Q.wcN, rp("iwuwildcats.com", 12048)], s("15 Spiele, 147 Tackles (53 solo), 9,5 TFL, 3 Sacks")],
  ["Kellan Beller", "LB", "Montana Tech", N, "Senior", "6'1\"", "230 lbs", "Stevensville, Montana", [vsn("First"), WC, afca("Second")], [Q.vsn, Q.wcN, Q.afcaN, rp("godiggers.com", 4566)], s("15 Spiele, 105 Tackles (35 solo), 11 TFL, 1,5 Sacks, 2 INT")],
  ["Nehemiah Medrano", "LB", "Eastern Oregon", N, "Senior", "5'11\"", "211 lbs", "Prosser, Washington", [ap("First"), afca("Third"), vsn("Third")], [Q.apN, Q.afcaN, Q.vsn, rp("eousports.com", 11767)], s("12 Spiele, 128 Tackles (64 solo), 14,5 TFL, 7,5 Sacks, 2 erzwungene Fumbles")],
  ["Christian Hansen", "DB", "Montana Tech", N, "Senior", "6'4\"", "200 lbs", "Butte, Montana", [ap("Second"), afca("Second"), vsn("Second")], [Q.apN, Q.afcaN, Q.vsn, rp("godiggers.com", 4585)], s("15 Spiele, 43 Tackles, 2 INT, 20 abgewehrte Pässe")],
  ["Reid Messer", "DB", "Taylor (Ind.)", N, "Senior", "6'0\"", "195 lbs", "Greensburg, Indiana", [afca("First"), vsn("First")], [Q.afcaN, Q.vsn, ["rrsn.com", "https://rrsn.com/messer-mcdonald-take-naia-all-american-honors/"]], "60 Tackles, 6 INT, 10 abgewehrte Pässe (Regional Radio Sports Network zur AFCA-Wahl vom 16.12.2026)", "Laut AFCA und VSN im Abschlussjahr – für die europäische Saison 2027 zu haben."],
  ["Casey Kautzman", "K", "Montana Tech", N, "Senior", "5'11\"", "205 lbs", "Butte, Montana", [ap("First"), vsn("First")], [Q.apN, Q.vsn, rp("godiggers.com", 4588)], s("15 Spiele, FG 19/23 (längstes 50 Yards), PAT 73/76; 26 Punts, 39,8 Yards Schnitt")],
];

// Detailprofile: nur mit eigener Suche nach Vorfaellen (27.12.: ohne Befund).
const PROFILE = {
  "Caden Young": {
    highlight: "1.255 Rushing-Yards bei 8,4 pro Lauf und 2.308 Passing-Yards in zwölf Spielen: 32 Touchdowns als Läufer und Werfer, nur fünf Interceptions.",
    report_de: "Caden Young war 2026 einer der gefährlichsten Dual-Threat-Quarterbacks der NAIA. Für das College of Idaho lief er 149-mal für 1.255 Yards und 13 Touchdowns, im Schnitt 8,4 Yards pro Lauf, und brachte 160 von 246 Pässen für 2.308 Yards, 19 Touchdowns und fünf Interceptions an. Zusammen sind das 3.563 Yards oder fast 297 pro Spiel. Die Frontier Conference wählte ihn zum Spieler des Jahres ihrer West Division. Die Saison endete im NAIA-Viertelfinale gegen den späteren Meister Indiana Wesleyan; Young war dort an beiden Touchdowns seiner Mannschaft beteiligt, einen davon lief er selbst über 46 Yards. Der Redshirt Senior aus Emmett, Idaho, misst 6'3\" bei 215 Pfund. Mit gut 20 Passversuchen pro Spiel warf er deutlich seltener als ein klassischer Pocket-Passer – für ein passlastiges System lohnt der genaue Blick aufs Video. AFCA First Team All-America 2026 und VSN First Team All-America 2026.",
  },
  "Tray Hettick": {
    highlight: "Walter Camp Player of the Year 2026 der NAIA: 3.658 Passing-Yards und 36 Touchdown-Pässe in elf Spielen, 332,5 Yards pro Spiel.",
    report_de: "Tray Hettick warf 2026 in elf Spielen für 3.658 Yards und 36 Touchdowns und führte die NAIA nach dem Ende der regulären Saison von Dakota State in beiden Kategorien an. Die Yards sind Schulrekord für eine Saison, mit 243 angekommenen Pässen stellte er eine weitere Bestmarke der Schule ein. Dazu kamen vier Touchdowns am Boden. Die Walter Camp Foundation wählte ihn zum Spieler des Jahres der NAIA, die Frontier Conference zum Spieler des Jahres ihrer East Division. Zur Einordnung gehören zwölf Interceptions bei 394 Versuchen und eine Quote von 61,7 Prozent. 2024 verletzte er sich im dritten Spiel und fiel für den Rest der Saison aus; ein Klub sollte nach der Verletzung fragen, auch wenn er seither zwei Jahre Starter war. Der Senior aus Selby, South Dakota, wird mit 6'3\" und 205 Pfund geführt. Walter Camp All-America 2026 und AFCA Third Team All-America 2026.",
  },
  "Riley Schwellenbach": {
    highlight: "100 Receptions für 1.447 Yards und 14 Touchdowns in 13 Spielen, darunter 15 Fänge für 245 Yards gegen Concordia-Moorhead.",
    report_de: "Riley Schwellenbach war 2026 der meistangespielte Receiver von Trey Feeney, dem Quarterback mit dem Yards-Rekord der Division III. In 13 Spielen fing er 100 Pässe für 1.447 Yards und 14 Touchdowns, in der MIAC führte er die Liga bei den Receptions an. Sein stärkstes Spiel war das 33:23 gegen Concordia-Moorhead am 17. Oktober: 15 Fänge für 245 Yards, beides der zweitbeste Wert der Schulgeschichte, dazu der Touchdown über 69 Yards zur Führung im letzten Viertel. D3football.com nahm ihn danach ins Team der Woche auf. Der Senior aus Woodbury, Minnesota, spielte nebenbei Baseball für Saint John's. Mit 5'9\" und 160 Pfund ist er ein leichter Slot-Receiver, und seine Zahlen entstanden in einer der produktivsten Pass-Offenses der Division – beides gehört in die Bewertung. AP First Team All-America 2026 und D3football.com Second Team All-America 2026.",
  },
};

let neu = 0;
for (const [name, position, college, division, class_year, height, weight, hometown, honors, quellen, stats, note] of NEU) {
  if (radar.players.some((p) => p.name === name && p.division === division)) continue;
  const sources = {};
  for (const q of quellen) quelle(sources, q);
  radar.players.push({
    name, position, college, division, class_year, height, weight, hometown, honors, sources, ...basis,
    availability: "verfuegbar", eligibility_note: note ?? FREI, has_detail: !!PROFILE[name], stats_2026: stats,
  });
  neu++;
}
for (const [name, p] of Object.entries(PROFILE)) {
  const r = eintrag(name);
  if (detail(r)) continue;
  talents.players.push({
    name, position: r.position, college: r.college, division: r.division, class_year: r.class_year,
    height: r.height, weight: r.weight, highlight: p.highlight, report_de: p.report_de,
    sources: Object.keys(r.sources), source_urls: { ...r.sources }, passport: null,
  });
}

// Einzelauszeichnungen vor Auswahlteams, die neuere Saison zuerst.
const rang = (h) => {
  const jahr = Number(h.match(/20\d\d/)?.[0] ?? 2025);
  const t = /All-America|First Team|Second Team|Third Team/.test(h) && !/Player of the Year|Trophy|Award|Finalist|Nominee|Regionalkandidat/.test(h);
  return (2030 - jahr) * 2 + (t ? 1 : 0);
};
for (const r of radar.players) if (!r.from_detail) r.honors = r.honors.map((h, i) => [h, i]).sort((a, b) => rang(a[0]) - rang(b[0]) || a[1] - b[1]).map(([h]) => h);

const DIV_ORDER = { [D2]: 0, [D3]: 1, [N]: 2 };
const POS_ORDER = ["QB", "RB", "WR", "TE", "OL", "T", "G", "C", "DL", "DE", "DT", "LB", "DB", "CB", "S", "K", "P", "LS", "RS", "RET", "APB", "AP", "ATH", "ST"];
radar.players.sort((a, b) =>
  DIV_ORDER[a.division] - DIV_ORDER[b.division] ||
  (POS_ORDER.indexOf(a.position) + 1 || 99) - (POS_ORDER.indexOf(b.position) + 1 || 99) ||
  a.name.localeCompare(b.name));
talents.updated = radar.updated = "2026-12-27";
fs.writeFileSync(talentsPath, JSON.stringify(talents, null, 2) + "\n");
fs.writeFileSync(radarPath, JSON.stringify(radar, null, 2) + "\n");
console.log(`Ehrungen: ${Object.keys(EHRUNG).length}, neu im Radar: ${neu}, Detailprofile: ${talents.players.length}`);
