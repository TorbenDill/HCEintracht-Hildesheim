// Wochenlauf 20.12.2026 (Nacht auf Sonntag) - die Woche der Auswahlteams.
//
// 1. Auszeichnungen 2026: AP All-America D2 (16.12.), D3 (17.12.), NAIA
//    (18.12.), AFCA D3 (15.12.) und AFCA-NAIA (16.12.), Harlon Hill Trophy
//    (18.12.), Gagliardi-Finalisten (17.12.), Gene Upshaw Award (10.12.),
//    NAIA Player of the Year (18.12.). Das AFCA-Team der Division II war am
//    20.12. noch nicht auffindbar, vom D2CCA-Team lagen nur einzelne
//    Vereinsmeldungen vor.
// 2. Zahlen nach den Playoffs nachgezogen (College-Statistik, 20.12.2026).
//    Nur Cortland und UW-Whitewater spielen noch (Stagg Bowl).
// 3. Neue Spieler: nur Abschlussjahrgaenge, dazu Gagliardi-Finalist Vaccaro
//    (gebunden). Unterklassler aus den Auswahlteams spielen 2027 weiter am
//    College und fehlen hier bewusst.
// 4. Europaeer in US-Kadern (check-europakader.mjs): Pellikka, Fjeldseth,
//    Acuna, Weber, Spalinger. Pass-Status in passport-status.json.
// 5. Wer 2026 laut Kader im Abschlussjahr stand und fertig gespielt hat, ist
//    nicht mehr "gebunden".
// Offen: Mike Rescigno (Cortland: Kader ohne Masse, MIAC nennt ihn Junior),
//    John Harman, Cade Harriman, Ethan Lett (keine Statistik erreichbar),
//    Matti Zeh, Chuk Uwechue, Cal Brandl (keine Zahlen belegt).
// Idempotent: mehrfach ausfuehrbar.
import fs from "node:fs";

const talentsPath = new URL("../../data/europe-talents.json", import.meta.url);
const radarPath = new URL("../../data/europe-radar.json", import.meta.url);
const talents = JSON.parse(fs.readFileSync(talentsPath, "utf8"));
const radar = JSON.parse(fs.readFileSync(radarPath, "utf8"));

const Q = {
  apD2: ["lethbridgeherald.com", "https://lethbridgeherald.com/sports/national-sports/2026/12/16/slippery-rocks-jayjay-jordan-davenports-cephus-harris-top-the-ap-division-ii-all-america-team/"],
  apD3: ["lethbridgeherald.com", "https://lethbridgeherald.com/sports/national-sports/2026/12/17/record-setting-saint-johns-qb-offensive-player-of-year-on-ap-division-iii-all-america-team/"],
  apNAIA: ["lethbridgeherald.com", "https://lethbridgeherald.com/sports/national-sports/2026/12/18/indiana-wesleyan-montana-tech-enter-title-game-with-3-players-each-on-ap-naia-all-america-1st-team/"],
  afcaD3: ["afca.com", "https://www.afca.com/trey-feeney-from-st-johns-and-hobarts-zeshan-dixon-headline-the-2026-afca-division-iii-coaches-all-america-teams/"],
  afcaNAIA: ["victorysportsnetwork.com", "https://victorysportsnetwork.com/2026/12/16/lindsey-wilsons-saunders-and-friends-lopez-headline-the-2026-afca-naia-coaches-all-america-teams/"],
  naia: ["naia.org", "https://www.naia.org/news/football/afca-naia-announce-2026-football-seasons-all-america-teams/"],
  hill: ["ncaa.com", "https://www.ncaa.com/news/football/article/2026-12-18/jayjay-jordan-wins-2026-harlon-hill-trophy"],
  gagliardi: ["gojohnnies.com", "https://gojohnnies.com/news/2026/12/17/the-gagliardi-trophy-finalists-for-2026-gagliardi-trophy-presented-by-stearns-bank.aspx"],
  upshaw: ["d2football.com", "https://www.d2football.com/jarvis-windom-wins-upshaw-award/"],
  poy: ["victorysportsnetwork.com", "https://victorysportsnetwork.com/2026/12/18/indiana-wesleyans-ryan-whitwell-named-2026-naia-football-player-of-the-year/"],
  cliff: ["montanasports.com", "https://www.montanasports.com/college/frontier-conference/montana-techs-trevor-miller-wins-2026-cliff-harris-award-for-naia"],
  globe: ["bostonglobe.com", "https://www.bostonglobe.com/2026/12/17/sports/college-football-ap-all-american/"],
  afi: ["americanfootballinternational.com", "https://www.americanfootballinternational.com/ncaa-div-iii-trick-or-treat-as-dickinson-devils-snatch-halloween-thriller-in-overtime/"],
  cc: ["centennial.org", "https://centennial.org/news/2026/11/10/all-cc-football-2026-.aspx"],
};
const ap = (t) => `AP ${t} Team All-America 2026`;
const afca = (t) => `AFCA ${t} Team All-America 2026`;
const STAND = "College-Statistik, Stand 20.12.2026";

// Quelle eintragen, ohne eine andere URL desselben Hosts zu ueberschreiben.
function quelle(map, [host, url]) {
  if (Object.values(map).includes(url)) return null;
  let k = host;
  if (map[k]) k = `${host} 2026`;
  if (map[k]) k = `${host} 12/2026`;
  if (map[k]) throw new Error(`Quellenschluessel belegt: ${k}`);
  map[k] = url;
  return k;
}
const detail = (n) => talents.players.find((p) => p.name === n);
const eintrag = (n) => {
  const r = radar.players.find((p) => p.name === n);
  if (!r) throw new Error(`${n} fehlt im Radar`);
  return r;
};

// --- 1. Ehrungen im Bestand --------------------------------------------------
const EHRUNG = {
  "JayJay Jordan": [[ap("First"), Q.apD2]],
  "Cephus Harris": [[ap("First"), Q.apD2]],
  "Navi Bruzon": [[ap("First"), Q.apD2]],
  "Josh Ehrlich": [[ap("First"), Q.apD2]],
  "Kellen Reed": [[ap("First"), Q.apD2]],
  "Shea Ruddy": [[ap("First"), Q.apD2]],
  "Jack Hawkinson": [[ap("First"), Q.apD2]],
  "Jake Adams": [[ap("First"), Q.apD2]],
  "Gunnar Hensley": [[ap("Second"), Q.apD2]],
  "Andrew Miller": [[ap("Second"), Q.apD2]],
  "Hunter Patterson": [[ap("Second"), Q.apD2]],
  "Christian Kretz": [[ap("Second"), Q.apD2]],
  "Landon Boss": [[ap("Second"), Q.apD2]],
  "Trey Feeney": [[ap("First"), Q.apD3], [afca("First"), Q.afcaD3]],
  "Nate Wrublik": [[ap("First"), Q.apD3], [afca("Second"), Q.afcaD3]],
  "Terry Hicks": [[ap("Second"), Q.apD3], [afca("First"), Q.afcaD3]],
  "Charlie Bubonics": [[ap("Third"), Q.apD3]],
  "Dom Esposito": [[afca("Second"), Q.afcaD3]],
  "Eli Aston": [[ap("First"), Q.apD3], [afca("First"), Q.afcaD3]],
  "Logan Frederick": [[ap("Second"), Q.apD3], [afca("First"), Q.afcaD3]],
  "Cortez Jones": [[ap("First"), Q.apD3], [afca("First"), Q.afcaD3]],
  "Quentin Lehman": [[ap("Third"), Q.apD3]],
  "Galen Limantour": [[ap("Second"), Q.apD3], [afca("Second"), Q.afcaD3]],
  "JP Chaney": [[ap("Second"), Q.apD3], [afca("Second"), Q.afcaD3]],
  "Brian Wall": [[afca("First"), Q.afcaD3]],
  "Kaiden Roden": [[ap("First"), Q.apD3], [afca("Second"), Q.afcaD3]],
  "TJ Scannell": [[ap("First"), Q.apD3], [afca("First"), Q.afcaD3]],
  "Joe Spirra": [[ap("Second"), Q.apD3]],
  "Nazair Jean-Lubin": [[ap("Second"), Q.apD3], [afca("First"), Q.afcaD3]],
  "Zeshan Dixon": [[ap("Second"), Q.apD3], [afca("First"), Q.afcaD3]],
  "B.J. Stewart": [[ap("Second"), Q.apD3], [afca("First"), Q.afcaD3]],
  "Davontaye Saunders": [[ap("First"), Q.apNAIA], [afca("First"), Q.afcaNAIA]],
  "Drew Sellon": [[ap("First"), Q.apNAIA], [afca("First"), Q.afcaNAIA]],
  "Levi Torgerson": [[ap("Second"), Q.apNAIA], [afca("First"), Q.afcaNAIA]],
  "Isaiah Hasten": [[ap("Second"), Q.apNAIA], [afca("First"), Q.afcaNAIA]],
  "Logan Penhollow": [[ap("Second"), Q.apNAIA]],
  // Die AP-Liste schreibt "Kryee"; Hochschule, Position und Class passen.
  "Kyree Watkins": [[ap("First"), Q.apNAIA]],
};
for (const [name, liste] of Object.entries(EHRUNG)) {
  const r = eintrag(name);
  const d = detail(name);
  for (const [, q] of liste) {
    quelle(r.sources, q);
    if (d) {
      const k = quelle(d.source_urls, q);
      if (k) d.sources.push(k);
    }
  }
  const labels = liste.map(([l]) => l);
  if (!r.from_detail) r.honors = [...labels.filter((l) => !r.honors.includes(l)), ...r.honors];
  if (d && !d.report_de.includes(labels[0]))
    d.report_de = `${d.report_de.trimEnd()} Zum Saisonende kam hinzu: ${labels.join(" und ")}.`;
}

// --- 2. Harlon Hill und Gagliardi: Ergebnis statt Ausblick -------------------
const HILL = {
  "JayJay Jordan": "Harlon-Hill-Gewinner 2026: Am 18. Dezember 2026 wurde er mit 176 Punkten und 43 Erststimmen zum besten Spieler der Division II gewählt, 78 Punkte vor Cephus Harris.",
  "Cephus Harris": "Harlon-Hill-Finalist 2026: Bei der Wahl am 18. Dezember 2026 wurde er mit 98 Punkten und 22 Erststimmen Zweiter hinter JayJay Jordan.",
  "Andrew Miller": "Harlon-Hill-Finalist 2026: Bei der Wahl am 18. Dezember 2026 wurde er mit 69 Punkten Dritter.",
  "Hunter Patterson": "Harlon-Hill-Finalist 2026: Bei der Wahl am 18. Dezember 2026 teilte er sich mit 54 Punkten Rang fünf.",
  "Gunnar Hensley": "Harlon-Hill-Finalist 2026: Bei der Wahl am 18. Dezember 2026 kam er mit 44 Punkten auf Rang sieben.",
};
const HILL_ALT = /Harlon-Hill-Finalist 2026: Am 2\. Dezember 2026 wählten ihn .*? bekanntgegeben wird er am 18\. Dezember\./;
for (const [name, satz] of Object.entries(HILL)) {
  const d = detail(name);
  d.report_de = d.report_de.replace(HILL_ALT, satz);
  if (!d.report_de.includes(satz)) throw new Error(`Harlon-Hill-Satz fehlt: ${name}`);
  const k = quelle(d.source_urls, Q.hill);
  if (k) d.sources.push(k);
}
for (const n of [...Object.keys(HILL), "Josh Ehrlich", "Navi Bruzon"]) quelle(eintrag(n).sources, Q.hill);
{
  const r = eintrag("JayJay Jordan");
  r.honors = ["Harlon-Hill-Trophy-Gewinner 2026", ...r.honors.filter((h) => !/^Harlon-Hill-.* 2026$/.test(h))];
}
{
  const d = detail("Trey Feeney");
  d.report_de = d.report_de.replace(
    /Gagliardi-Halbfinalist 2026: .*? folgen am 17\. Dezember\./,
    "Gagliardi-Finalist 2026: Am 17. Dezember 2026 kam er unter die letzten sechs der Gagliardi Trophy; der Gewinner wird in der Woche des Stagg Bowl Anfang Januar bekanntgegeben.",
  );
  const k = quelle(d.source_urls, Q.gagliardi);
  if (k) d.sources.push(k);
}
for (const n of ["Trey Feeney", "Mark Forcucci", "TJ Scannell"]) {
  const r = eintrag(n);
  quelle(r.sources, Q.gagliardi);
  if (!r.from_detail) r.honors = ["Gagliardi-Finalist 2026", ...r.honors.filter((h) => !/^Gagliardi-(Halbf|F)inalist 2026$/.test(h))];
}
{
  const r = eintrag("TJ Scannell");
  const l = "AP Co-Defensive Player of the Year 2026 (Division III)";
  if (!r.honors.includes(l)) r.honors.splice(1, 0, l);
}

// --- 3. Zahlen nach den Playoffs ---------------------------------------------
const STATS = {
  "JayJay Jordan": "15 Spiele, 281 Läufe, 1.923 Yards (6,8 pro Lauf), 31 TD; 45 Receptions, 473 Yards, 3 TD; 16 Punt-Returns, 320 Yards, 3 TD",
  "Andrew Miller": "16 Spiele, 329 Läufe, 1.811 Yards (5,5 pro Lauf), 27 TD",
  "Judd Novak": "14 Spiele, 209/342 Pässe (61,1 %), 2.993 Yards, 31 TD, 7 INT; 83 Läufe, 451 Yards, 5 TD",
  "Charlie Bubonics": "14 Spiele, 258/412 Pässe (62,6 %), 3.403 Yards, 49 TD, 6 INT; 100 Läufe, 330 Yards, 6 TD",
  "Mark Forcucci": "12 Spiele, 242/367 Pässe (65,9 %), 2.808 Yards, 29 TD, 9 INT; 80 Läufe, 253 Yards, 4 TD",
  "Terry Hicks": "11 Spiele, 268 Läufe, 1.555 Yards (5,8 pro Lauf), 14 TD; 19 Receptions, 108 Yards, 1 TD",
  "TJ Scannell": "11 Spiele, 114 Tackles (68 solo), 15 TFL, 9 Sacks, 4 erzwungene Fumbles, 3 abgewehrte Pässe",
  "Garret Wilson": "11 Spiele, 202/305 Pässe (66,2 %), 2.543 Yards, 21 TD, 7 INT; 65 Läufe, 286 Yards, 2 TD",
  "Logan Frederick": "11 Spiele, 75 Receptions, 811 Yards, 8 TD",
  "Galen Limantour": "12 Spiele, 54 Tackles, 17,5 TFL, 6 Sacks, 2 erzwungene Fumbles, 3 abgewehrte Pässe, 2 geblockte Kicks",
  "Brian Wall": "12 Spiele, 67 Tackles, 3,5 TFL, 9 abgewehrte Pässe, 1 erzwungener Fumble",
  "Kaiden Roden": "12 Spiele, 111 Tackles, 14 TFL, 7,5 Sacks, 3 erzwungene Fumbles",
  "Tyler Sordillo": "12 Spiele, 51 Tackles, 10,5 TFL, 6,5 Sacks, 8 QB-Hurries",
  "Nazair Jean-Lubin": "14 Spiele, 34 Tackles, 3 INT, 10 abgewehrte Pässe, 1 TD; Zwischenstand, Cortland spielt noch den Stagg Bowl",
  "B.J. Stewart": "12 Spiele, 55 Receptions, 741 Yards, 10 TD; 14 Kickoff-Returns, 442 Yards, 2 TD; 19 Punt-Returns, 270 Yards, 1 TD",
  "Davontaye Saunders": "14 Spiele, 246 Läufe, 1.970 Yards (8,0 pro Lauf), 31 TD; 25 Receptions, 367 Yards, 5 TD",
  "Isaiah Hasten": "14 Spiele, 37 Tackles, 5 INT, 4 abgewehrte Pässe; 18 Receptions, 348 Yards, 5 TD",
  "Levi Torgerson": "15 Spiele, 118 Receptions, 1.154 Yards, 12 TD; 30 Punt-Returns, 428 Yards, 1 TD; 19 Kickoff-Returns, 507 Yards",
  "Marvelous Owens": "11 Spiele, 42 Tackles, 4 INT, 12 abgewehrte Pässe, 1 FF, 3 TD",
  "Ethan Cutler": "11 Spiele, 43 Punts, 37,6 Yards Schnitt, 14 innerhalb der 20; zusätzlich Kicker: FG 4/7, PAT 20/22",
};
for (const [n, s] of Object.entries(STATS)) eintrag(n).stats_2026 = `${s} (${STAND})`;
eintrag("Drew Sellon").stats_2026 = "114 Receptions, 1.551 Yards, 20 TD – in allen drei Werten Bestmarke der NAIA (NAIA, Stand 16.12.2026)";
quelle(eintrag("Drew Sellon").sources, Q.naia);

const ersetze = (name, alt, neu) => {
  const d = detail(name);
  if (d.report_de.includes(neu)) return;
  if (!d.report_de.includes(alt)) throw new Error(`${name}: Textstelle nicht gefunden: ${alt.slice(0, 50)}`);
  d.report_de = d.report_de.replace(alt, () => neu);
};
const kopf = (name, neu) => {
  detail(name).highlight = neu;
};
kopf("JayJay Jordan", "Gewinner der Harlon Hill Trophy 2026: 1.923 Rushing-Yards und 37 Touchdowns in 15 Spielen, dazu 2.766 All-Purpose-Yards – Bestwert aller NCAA-Divisionen.");
ersetze("JayJay Jordan", "216 Läufe für 1.579 Yards (7,3 pro Lauf) und 28 Rushing-Touchdowns, mit denen er laut NCAA die Division II anführt, dazu 34 Receptions für 351 Yards und zwei Touchdowns. Als Punt-Returner brachte er 14 Returns für 313 Yards und drei Touchdowns zurück, insgesamt stehen 33 Touchdowns und 198 Punkte.", "281 Läufe für 1.923 Yards (6,8 pro Lauf) und 31 Rushing-Touchdowns in 15 Spielen, dazu 45 Receptions für 473 Yards und drei Touchdowns. Als Punt-Returner brachte er 16 Returns für 320 Yards und drei Touchdowns zurück. Mit 37 Touchdowns und 2.766 All-Purpose-Yards führt er laut NCAA alle Divisionen an; Slippery Rock kam bis ins Halbfinale der Playoffs.");
kopf("Trey Feeney", "5.354 Passing-Yards und 60 Touchdown-Pässe in 13 Spielen – Yards-Rekord der Division III für eine Saison, bei 79,7 Prozent angekommenen Bällen.");
ersetze("Trey Feeney", "In elf Spielen brachte er 385 von 484 Pässen an (79,5 Prozent) für 4.503 Yards, 53 Touchdowns und nur acht Interceptions, was laut NCAA einer Passing Efficiency von 190,5 entspricht (Stand 28.11.2026). Bei beiden Kernwerten, Passing-Yards und Passing-Touchdowns, führt er laut NCAA-Statistik die gesamte Division an.", "In 13 Spielen brachte er 466 von 585 Pässen an (79,7 Prozent) für 5.354 Yards, 60 Touchdowns und nur acht Interceptions. Der Yard-Wert ist laut AP der Saisonrekord der Division III; die AP wählte ihn zum Offensive Player of the Year der Division.");
ersetze("Trey Feeney", "Die Zahlen sind ein Zwischenstand, solange Saint John's in den Playoffs spielt; 2026 ist seine Abschlusssaison.", "2026 war seine Abschlusssaison.");
kopf("Andrew Miller", "Zweiter der Harlon-Hill-Wahl 2025 mit 2.048 Rushing-Yards, Dritter 2026 mit 1.811 Yards und 27 Touchdowns in 16 Spielen.");
ersetze("Andrew Miller", "2026 kam er in 13 Spielen auf 262 Läufe für 1.464 Yards und 24 Touchdowns (Stand 28.11.2026) und", "2026 kam er in 16 Spielen bis ins Finale der Division II auf 329 Läufe für 1.811 Yards und 27 Touchdowns und");
kopf("Kellen Reed", "28 Touchdown-Fänge und 1.532 Receiving-Yards in 13 Spielen, dazu ein Kickoff-Return-Touchdown über 98 Yards.");
ersetze("Kellen Reed", "87 Receptions für 1.422 Yards (16,3 pro Fang) und 25 Touchdowns in zwölf Spielen, dazu ein Kickoff-Return-Touchdown über 98 Yards. Mit den 25 Receiving-Touchdowns führt er laut NCAA-Statistik die Division an, bei den Receiving-Yards liegt er auf Rang zwei.", "93 Receptions für 1.532 Yards (16,5 pro Fang) und 28 Touchdowns in 13 Spielen, dazu ein Kickoff-Return-Touchdown über 98 Yards. Schon Ende November führte er die Division laut NCAA-Statistik bei den Receiving-Touchdowns an.");
kopf("Judd Novak", "Harlon-Hill-Finalist 2025 und Regionalkandidat 2026: 2.993 Passing-Yards und 31 Touchdowns in 14 Spielen seiner Abschlusssaison.");
ersetze("Judd Novak", "brachte er in 13 Spielen 192 von 303 Pässen für 2.729 Yards, 29 Touchdowns und sieben Interceptions an und lief für 391 Yards und vier Touchdowns (Stand 28.11.2026).", "brachte er in 14 Spielen 209 von 342 Pässen für 2.993 Yards, 31 Touchdowns und sieben Interceptions an und lief für 451 Yards und fünf Touchdowns.");
// Korrektur: Der alte Text nannte 3.876 Yards Total Offense als Bestwert der
// Division II. Hensley steht bei 4.168 (4.095 + 73) - die Behauptung faellt weg.
kopf("Jordan Pachot", "4.048 Passing-Yards und 29 Touchdowns in zwölf Spielen – mit FCS-Erfahrung aus Missouri State.");
ersetze("Jordan Pachot", "brachte er 341 von 492 Pässen für 3.830 Yards und 27 Touchdowns an, bei allerdings zwölf Interceptions; mit 3.876 Yards Total Offense führt er laut NCAA die Division II an.", "brachte er in zwölf Spielen 360 von 524 Pässen (68,7 Prozent) für 4.048 Yards und 29 Touchdowns an, bei allerdings 13 Interceptions.");
kopf("Davontaye Saunders", "1.970 Rushing-Yards bei 8,0 Yards pro Lauf und 36 Touchdowns in 14 Spielen, dazu zum zweiten Mal in Folge AP First Team All-America.");
ersetze("Davontaye Saunders", "lief er in elf Spielen 185-mal für 1.566 Yards, im Schnitt 8,5 Yards pro Lauf, und 26 Touchdowns; dazu fing er 17 Pässe für 168 Yards und drei weitere Touchdowns.", "lief er in 14 Spielen 246-mal für 1.970 Yards, im Schnitt 8,0 Yards pro Lauf, und 31 Touchdowns; dazu fing er 25 Pässe für 367 Yards und fünf weitere Touchdowns.");
ersetze("Davontaye Saunders", "Eine landesweite Vergleichsstatistik der NAIA war für diese Prüfung nicht abrufbar, die Einordnung stützt sich daher auf die Zahlen der Hochschule.", "Bei Rushing-Touchdowns und All-Purpose-Yards führte er laut NAIA Mitte Dezember die gesamte Liga an.");
{
  const d = detail("Davontaye Saunders");
  const k = quelle(d.source_urls, Q.naia);
  if (k) d.sources.push(k);
}
ersetze("Logan Frederick", "2026 spielt er noch ein weiteres College-Jahr für Utica (Graduate Student; 10 Spiele, 70 Receptions, 731 Yards, 8 TD). Verfügbar frühestens zur Saison 2027.", "2026 hängte er als Graduate Student ein weiteres Jahr in Utica an: elf Spiele, 75 Receptions, 811 Yards und acht Touchdowns. Für die Saison 2027 ist er zu haben.");
ersetze("B.J. Stewart", "2026 spielt er noch ein weiteres College-Jahr für Mary Hardin-Baylor (Senior (Kader schreibt BJ Stewart); 10 Spiele, 48 Receptions, 672 Yards, 10 TD; 12 Kickoff-Returns für 418 Yards (2 TD), 15 Punt-Returns für 192 Yards (1 TD)). Verfügbar frühestens zur Saison 2027.", "2026 spielte er ein weiteres Jahr für Mary Hardin-Baylor: zwölf Spiele, 55 Receptions für 741 Yards und zehn Touchdowns, dazu drei Return-Touchdowns. Für die Saison 2027 ist er zu haben.");
ersetze("Levi Torgerson", "2026 spielt er noch ein weiteres College-Jahr für Montana Tech (Senior; 11 Spiele, 88 Receptions, 937 Yards, 9 TD; 19 Punt-Returns für 292 Yards). Verfügbar frühestens zur Saison 2027.", "2026 spielte er ein weiteres Jahr für Montana Tech und kam in 15 Spielen bis ins NAIA-Finale auf 118 Receptions für 1.154 Yards und zwölf Touchdowns, dazu 428 Punt-Return-Yards. Für die Saison 2027 ist er zu haben.");
ersetze("Marvelous Owens", "2026 spielt er noch ein weiteres College-Jahr für Northeastern State (Senior; 10 Spiele, 35 Tackles, 3 INT, 10 abgewehrte Pässe, 1 FF, 2 TD). Verfügbar frühestens zur Saison 2027.", "2026 spielte er ein weiteres Jahr für Northeastern State: elf Spiele, 42 Tackles, vier Interceptions, zwölf abgewehrte Pässe und drei Touchdowns. Für die Saison 2027 ist er zu haben.");

// --- 4. Fertig gespielt: nicht mehr gebunden ----------------------------------
const FERTIG_2026 = {
  "Marvelous Owens": "Senior",
  "Tye Roberson": "Redshirt Senior",
  "Logan Frederick": "Graduate Student",
  "Galen Limantour": "Senior",
  "Vicente Lyon": "Graduate Student",
  "B.J. Stewart": "Senior",
  "Kyree Watkins": "Senior",
  "Logan Penhollow": "Graduate Student",
  "Ethan Cutler": "Redshirt Senior",
  "Levi Torgerson": "Senior",
};
for (const [n, cls] of Object.entries(FERTIG_2026)) {
  const r = eintrag(n);
  r.availability = "verfuegbar";
  r.eligibility_note = `Abschlusssaison 2026 bei ${r.college} gespielt (Kader: ${cls}) – für die europäische Saison 2027 zu haben.`;
}
eintrag("Kaiden Roden").class_year = "Graduate";
{
  const r = eintrag("Jack Strand");
  r.nfl_note = "Unter Vertrag bei den Atlanta Falcons, NFL-Debüt in der Saison 2026 im Heimspiel gegen Carolina – kein Europa-Kandidat.";
  quelle(r.sources, ["amfoo.de", "https://amfoo.de/nfl/343-debakel-in-atlanta-falcons-debuetant-jack-strand-kassiert-pick-six-mit-seinem-allerersten-nfl-pass/"]);
}

const ABSCHLUSS_TEXT = {
  "Tye Roberson": "2026 spielte er als Redshirt Senior ein weiteres Jahr für Lenoir-Rhyne: elf Spiele, 20 Kickoff-Returns für 495 Yards, sieben Punt-Returns für 71 Yards und ein Receiving-Touchdown. Für die Saison 2027 ist er zu haben.",
  "Vicente Lyon": "2026 spielte er als Graduate Student ein weiteres Jahr für Hobart: 25 Punts mit 41,2 Yards im Schnitt, elf davon innerhalb der 20. Für die Saison 2027 ist er zu haben.",
  "Kyree Watkins": "2026 spielte er als Senior ein weiteres Jahr für Friends. Für die Saison 2027 ist er zu haben.",
  "Logan Penhollow": "2026 gewann er als Graduate Student mit Indiana Wesleyan die NAIA-Meisterschaft. Für die Saison 2027 ist er zu haben.",
  "Ethan Cutler": "2026 spielte er als Redshirt Senior ein weiteres Jahr für Eastern Oregon: 43 Punts mit 37,6 Yards im Schnitt, 14 davon innerhalb der 20, dazu als Kicker vier von sieben Field Goals. Für die Saison 2027 ist er zu haben.",
};
for (const [n, satz] of Object.entries(ABSCHLUSS_TEXT)) {
  const d = detail(n);
  d.report_de = d.report_de.replace(/2026 spielt er noch ein weiteres College-Jahr .*? Verfügbar frühestens zur Saison 2027\./, () => satz);
  if (!d.report_de.includes(satz)) throw new Error(`Abschlusstext fehlt: ${n}`);
}
// Die Auswahlteams im Bestand ohne Jahr stammen alle aus der Saison 2025
// (README). Neben den 2026er Teams braucht das Etikett die Jahreszahl.
for (const r of radar.players) r.honors = r.honors.map((h) => (/All-America$/.test(h) ? `${h} 2025` : h));

// --- 5. Neue Radar-Eintraege ---------------------------------------------------
const D2 = "NCAA Division II";
const D3 = "NCAA Division III";
const FREI = "Laut Kaderangabe im Abschlussjahr – für die europäische Saison 2027 zu haben.";
const FREI_AP = "Laut AP-Meldung im Abschlussjahr – für die europäische Saison 2027 zu haben.";
const basis = {
  europlayers_url: null, hudl_url: null, instagram: null, nfl_note: null, europe_note: null,
  transfer_note: null, stats_2025: null, stats_source: null, pro_note: null, passport: null,
};
const rp = (host, id) => [host, `https://${host}/roster.aspx?rp_id=${id}`];
// [Name, Pos, College, Division, Class, Groesse, Gewicht, Hometown, Ehrungen, Quellen, Statistik, Extra]
const NEU = [
  // Division II
  ["Jarvis Windom", "OL", "Ferris State", D2, "Senior", "6'2\"", "300 lbs", "Detroit, Michigan", ["Gene-Upshaw-Award-Gewinner 2026 (bester D2-Lineman)", ap("First")], [Q.upshaw, Q.apD2], "Center beim Meister der Division II; 53 College-Spiele in vier Jahren, dreimal All-GLIAC (d2football.com, Stand 10.12.2026)", { note: FREI_AP }],
  ["Isaac Gray", "OL", "Harding", D2, "Senior", "6'0\"", "280 lbs", "Brownwood, Texas", ["Gene-Upshaw-Finalist 2026", ap("First")], [Q.upshaw, Q.apD2, rp("hardingsports.com", 19893)], null, { note: "AP und Upshaw-Wahl führen ihn als Senior, der Kader als „4th Year“ ohne Einsatz 2023 – vor einer Ansprache klären, ob er 2027 noch am College spielt." }],
  ["Cobe Williams", "OL", "Harding", D2, "Senior", "6'0\"", "310 lbs", "The Woodlands, Texas", [ap("Second"), "D2CCA First Team All-America 2025"], [Q.apD2, rp("hardingsports.com", 19947)], null, { note: "Die AP führt ihn als Senior, der Kader als „4th Year“ ohne Einsatz 2023 – vor einer Ansprache klären, ob er 2027 noch am College spielt." }],
  ["Adam Conklin", "OL", "Kutztown", D2, "Fifth-Year Senior", "6'5\"", "305 lbs", "Middletown, New Jersey", [ap("Second")], [Q.apD2, rp("kubears.com", 11609)], null],
  ["Fred Giles", "DL", "UNC Pembroke", D2, "Senior", "6'4\"", "250 lbs", "Jonesboro, Arkansas", ["Gene-Upshaw-Finalist 2026", ap("First"), "Defensive Player of the Year der Conference Carolinas"], [Q.upshaw, Q.apD2, rp("uncpbraves.com", 15028), ["robesonian.com", "https://www.robesonian.com/sports/430834/uncps-giles-named-d2cca-first-team-all-american"]], `15 Spiele, 76 Tackles, 19,5 TFL, 10 Sacks, 5 erzwungene Fumbles, 11 QB-Hurries (${STAND})`, { note: "Kader und AP führen ihn 2026 als Senior, seine Biografie nennt ihn 2025 bei Old Dominion noch Redshirt Sophomore – vor einer Ansprache klären, ob er 2027 noch am College spielt." }],
  ["Cameron Done", "DL", "Central Oklahoma", D2, "Senior", "6'5\"", "250 lbs", "Milwaukee, Wisconsin", ["Gene-Upshaw-Finalist 2026", ap("Second")], [Q.upshaw, Q.apD2, rp("bronchosports.com", 12326)], `11 Spiele, 46 Tackles, 12,5 TFL, 11 Sacks, 6 QB-Hurries (${STAND})`],
  ["Owen Fitzgerald", "LB", "Assumption", D2, "Graduate", "6'1\"", "220 lbs", "Auburn, Massachusetts", ["Harlon-Hill-Nominee 2026", ap("First"), "NE10 Most Valuable Player 2026"], [Q.apD2, rp("assumptiongreyhounds.com", 11276)], `11 Spiele, 122 Tackles (48 solo), 14 TFL, 4,5 Sacks, 1 INT, 7 QB-Hurries (${STAND})`, { note: "Laut AP-Meldung Graduate – für die europäische Saison 2027 zu haben." }],
  ["Chase Koch", "LB", "Michigan Tech", D2, "Senior", "6'3\"", "215 lbs", "Madison, Wisconsin", [ap("Second")], [Q.apD2, rp("michigantechhuskies.com", 8341)], `14 Spiele, 134 Tackles (55 solo), 7 TFL, 2 INT, 7 QB-Hurries (${STAND})`, { note: FREI_AP }],
  ["Wilfredo Diaz", "LB", "California (Pa.)", D2, "Senior", "5'11\"", "215 lbs", "Miami, Florida", [ap("Second")], [Q.apD2, rp("calvulcans.com", 8452)], `13 Spiele, 140 Tackles (72 solo), 12 TFL, 3,5 Sacks, 3 INT, 2 erzwungene Fumbles (${STAND})`, { note: FREI_AP }],
  ["Tyler Schultze", "DB", "Emporia State", D2, "Redshirt Senior", "6'0\"", "208 lbs", "DeSoto, Kansas", [ap("First")], [Q.apD2, rp("esuhornets.com", 7290)], `11 Spiele, 57 Tackles (45 solo), 2 INT, 15 abgewehrte Pässe (${STAND})`],
  ["Cameron Watts", "DB", "Albany State", D2, "Senior", "5'9\"", "170 lbs", "Tyrone, Georgia", [ap("First")], [Q.apD2, rp("asugoldenrams.com", 4944)], `11 Spiele, 40 Tackles, 5 INT, 10 abgewehrte Pässe (${STAND})`],
  ["Ryder Bumgarner", "RB", "Central Washington", D2, "Senior", "5'10\"", "195 lbs", "Stanwood, Washington", [ap("Second")], [Q.apD2, rp("wildcatsports.com", 9330)], `13 Spiele, 277 Läufe, 1.559 Yards (5,6 pro Lauf), 24 TD; 13 Receptions, 122 Yards (${STAND})`],
  ["Ty Quintois", "K", "East Stroudsburg", D2, "Senior", "5'11\"", "170 lbs", "Harleysville, Pennsylvania", [ap("Second")], [Q.apD2, rp("esuwarriors.com", 13250)], `13 Spiele, FG 22/27 (längstes 55 Yards), PAT 49/49 (${STAND})`],
  ["Zac Grable", "P", "Western Colorado", D2, "Senior", "6'4\"", "195 lbs", "Eaton, Colorado", [ap("Second")], [Q.apD2, rp("gomountaineers.com", 11282)], `12 Spiele, 47 Punts, 45,2 Yards Schnitt (längster 76), 21 innerhalb der 20 (${STAND})`],
  ["David Weber", "K", "Central Washington", D2, "Senior", "5'10\"", "175 lbs", "Sevelen, Switzerland", ["All-Lone-Star-Conference First Team 2025"], [rp("wildcatsports.com", 9368), ["dailyrecordnews.com", "https://www.dailyrecordnews.com/sports/cwu-football-goes-back-to-back-in-special-teams-honorees/article_66ca612c-c013-430a-a193-ee0c8001b965.html"]], `13 Spiele, FG 10/16 (längstes 47 Yards), PAT 61/65; 34 Punts, 38,8 Yards Schnitt; 84 Kickoffs, 61 Touchbacks (${STAND})`, { detail: true }],
  // Division III
  ["Thomas Vaccaro", "QB", "Calvin", D3, "Junior", "6'2\"", "215 lbs", "Franklin, Tennessee", ["Gagliardi-Finalist 2026", afca("Second")], [Q.gagliardi, Q.afcaD3, rp("calvinknights.com", 8029)], `11 Spiele, 286/393 Pässe (72,8 %), 3.841 Yards, 49 TD, 6 INT; 86 Läufe, 456 Yards, 8 TD (${STAND})`, { gebunden: "Kader und AFCA führen ihn 2026 als Junior (bereits im Masterstudium) – solange kein Abgang belegt ist, noch College-Eligibility." }],
  ["Seth Kortenhoeven", "WR", "Wheaton (Ill.)", D3, "Senior", "6'2\"", "206 lbs", "Wheaton, Illinois", ["AP Co-Special Teams Player of the Year 2026 (Division III)", ap("First"), afca("Second")], [Q.apD3, Q.afcaD3, rp("athletics.wheaton.edu", 11975)], `14 Spiele, 74 Receptions, 1.051 Yards (14,2 pro Fang), 11 TD; 36 Returns, 701 Yards, 3 TD (${STAND})`],
  ["Alexander Pellikka", "OL", "Dickinson", D3, "Senior", "6'4\"", "290 lbs", "Karlskoga, Sweden", [afca("First"), ap("Third")], [Q.afcaD3, Q.apD3, rp("dickinsonathletics.com", 9460), Q.cc], "Stütze einer Offense mit 221,4 Rushing-Yards, 433,0 Gesamt-Yards und 32,0 Punkten pro Spiel (Dickinson, 15.12.2026)", { detail: true }],
  ["Vincent Insinga", "OL", "Endicott", D3, "Senior", "6'0\"", "270 lbs", "Greenwich, Connecticut", [ap("First"), afca("Second")], [Q.apD3, Q.afcaD3, Q.globe], "Center ohne zugelassenen Sack in der gesamten Saison, Offense mit 49,3 Punkten pro Spiel (Boston Globe, 17.12.2026)", { note: FREI_AP }],
  ["Toby Spalinger", "OL", "Lake Forest", D3, "Fifth-Year Senior", "6'7\"", "330 lbs", "Chandler's Ford, England", [], [rp("goforesters.com", 8417), ["d3football.com", "https://www.d3football.com/columns/around-the-nation/2026/lake-forest-toby-spalinger-long-voyage-starting-lineup"]], `11 Spiele 2026, in seinem fünften Jahr erstmals Starter als Right Tackle (D3football.com, 01.10.2026; ${STAND})`],
  ["Caleb Luz", "DL", "Endicott", D3, "Senior", "6'1\"", "230 lbs", "Hudson, Massachusetts", [ap("First"), afca("First")], [Q.apD3, Q.afcaD3, Q.globe], "23,5 TFL (Schulrekord), 6,5 Sacks, 1 INT, 2 eroberte Fumbles (Boston Globe, 17.12.2026)", { note: FREI_AP }],
  ["Joaquin Acuna", "DE", "Dickinson", D3, "Senior", "6'2\"", "220 lbs", "St. Leon, Germany", ["All-Centennial-Conference Second Team 2026"], [rp("dickinsonathletics.com", 9417), Q.cc, Q.afi], `11 Spiele, 38 Tackles, 9 TFL, 5,5 Sacks, 2 erzwungene Fumbles, 6 QB-Hurries (${STAND})`, { detail: true }],
  ["Frederik Fjeldseth", "WR", "Dickinson", D3, "Senior", "6'3\"", "220 lbs", "Hokksund, Norway", [], [rp("dickinsonathletics.com", 9431), Q.afi], `11 Spiele, 33 Receptions, 370 Yards, 6 TD (${STAND})`, { detail: true }],
  ["Pedro Altamirano", "K", "Hardin-Simmons", D3, "Senior", "5'7\"", "200 lbs", "Abilene, Texas", [ap("First"), afca("First")], [Q.apD3, Q.afcaD3, rp("hsuathletics.com", 9099)], `12 Spiele, FG 19/21 (längstes 51 Yards), PAT 57/59; 89 Kickoffs, 64 Touchbacks (${STAND})`],
  ["Sean Ryniec", "K", "North Central (Ill.)", D3, "Senior", "5'11\"", "202 lbs", "Downers Grove, Illinois", [ap("Second"), afca("Second")], [Q.apD3, Q.afcaD3, rp("northcentralcardinals.com", 19286)], `11 Spiele, FG 16/21 (längstes 56 Yards), PAT 46/48 (${STAND})`],
  ["Kyle Norris", "P", "Belhaven", D3, "Senior", "6'0\"", "183 lbs", "Gardendale, Alabama", [ap("First"), afca("First")], [Q.apD3, Q.afcaD3, rp("blazers.belhaven.edu", 10379)], `10 Spiele, 47 Punts, 46,7 Yards Schnitt (längster 63), 14 innerhalb der 20; 36 Kickoffs, 14 Touchbacks (${STAND})`],
  ["Cade Johannsen", "P", "Linfield", D3, "Senior", "6'8\"", "235 lbs", "Eugene, Oregon", [afca("Second"), ap("Third")], [Q.afcaD3, Q.apD3, rp("golinfieldwildcats.com", 19506)], `11 Spiele, 32 Punts, 45,6 Yards Schnitt (längster 72), 12 innerhalb der 20 (${STAND})`],
  // NAIA
  ["Ryan Whitwell", "RB", "Indiana Wesleyan", "NAIA", "Senior", "6'1\"", "215 lbs", "Batavia, Illinois", ["NAIA Player of the Year 2026", ap("First"), afca("First")], [Q.poy, Q.apNAIA, rp("iwuwildcats.com", 12073), Q.naia, ["sports.yahoo.com", "https://sports.yahoo.com/college-football/articles/indiana-wesleyan-wins-schools-first-215421302.html"]], `15 Spiele, 325 Läufe, 2.176 Yards (6,7 pro Lauf), 32 TD; 20 Receptions, 114 Yards, 1 TD (${STAND})`, { detail: true }],
  ["Isaiah Lopez", "RB", "St. Thomas (Fla.)", "NAIA", "Senior", "6'0\"", "227 lbs", "Rancho Cucamonga, California", [afca("First"), ap("Second")], [Q.afcaNAIA, Q.apNAIA, rp("stubobcats.com", 13472)], `13 Spiele, 223 Läufe, 1.487 Yards (6,7 pro Lauf), 23 TD; 30 Receptions, 292 Yards, 6 TD (${STAND})`],
  ["Jalil Brown", "RB", "McPherson (Kan.)", "NAIA", "Redshirt Senior", "5'10\"", "175 lbs", "Seagoville, Texas", [afca("Second"), ap("Second")], [Q.afcaNAIA, Q.apNAIA, rp("macbulldogs.com", 11037)], `10 Spiele, 162 Läufe, 1.215 Yards (7,5 pro Lauf), 20 TD; 24 Receptions, 289 Yards, 1 TD (${STAND})`],
  ["Jayden Calhoun", "OL", "Reinhardt (Ga.)", "NAIA", "Senior", "6'4\"", "311 lbs", "Dalton, Georgia", [ap("First"), afca("First")], [Q.apNAIA, Q.afcaNAIA], null, { note: FREI_AP }],
  ["Larry Montgomery", "OL", "Lindsey Wilson (Ky.)", "NAIA", "Graduate", "6'4\"", "305 lbs", "Louisville, Kentucky", [ap("First"), afca("Second")], [Q.apNAIA, Q.afcaNAIA, rp("lindseyathletics.com", 28272)], null],
  ["Drew Priddy", "OL", "Indiana Wesleyan", "NAIA", "Senior", "6'4\"", "285 lbs", "Olivet, Michigan", [ap("First"), afca("Second")], [Q.apNAIA, Q.afcaNAIA, rp("iwuwildcats.com", 12040)], null],
  ["Dominic Dawson", "OL", "Evangel (Mo.)", "NAIA", "Redshirt Senior", "6'2\"", "295 lbs", "Mount Vernon, Missouri", [afca("First"), ap("Second")], [Q.afcaNAIA, Q.apNAIA, rp("evangelathletics.com", 9362)], null, { note: FREI_AP }],
  ["Lance Mathews", "DL", "Cumberland (Tenn.)", "NAIA", "Graduate", "6'1\"", "240 lbs", "Nashville, Tennessee", ["Cliff-Harris-Finalist 2026 (NAIA)", ap("First"), afca("First")], [Q.apNAIA, Q.afcaNAIA, rp("gocumberlandathletics.com", 14366), Q.cliff], `11 Spiele, 59 Tackles, 18 TFL, 12,5 Sacks, 5 QB-Hurries (${STAND})`, { note: "Laut AFCA Graduate – für die europäische Saison 2027 zu haben." }],
  ["Isaac Kacmarynski", "LB", "Dordt (Iowa)", "NAIA", "Senior", "6'1\"", "218 lbs", "Pella, Iowa", ["Cliff-Harris-Finalist 2026 (NAIA)", ap("First"), afca("First")], [Q.apNAIA, Q.afcaNAIA, rp("godordt.com", 14893), Q.naia, Q.cliff], `12 Spiele, 134 Tackles (59 solo), 7 TFL, 2 erzwungene Fumbles (${STAND}; die NAIA führt ihn mit 137 Tackles als Bestwert der Liga)`],
  ["Kellen Moore", "DB", "Grand View (Iowa)", "NAIA", "Senior", "5'11\"", "195 lbs", "Forest City, Iowa", [afca("Second"), ap("Second")], [Q.afcaNAIA, Q.apNAIA, rp("gvvikings.com", 15280)], `12 Spiele, 65 Tackles, 5 INT, 2 TD, 8 abgewehrte Pässe (${STAND})`],
  ["Stephen Leinen", "K", "Dordt (Iowa)", "NAIA", "Senior", "6'1\"", "191 lbs", "Harlan, Iowa", [afca("Second"), ap("Second")], [Q.afcaNAIA, Q.apNAIA, rp("godordt.com", 14898)], `12 Spiele, FG 11/12 (längstes 50 Yards), PAT 72/74; 88 Kickoffs, 41 Touchbacks (${STAND})`],
  ["Shea Yurkunas", "P", "Kansas Wesleyan", "NAIA", "Graduate", "6'7\"", "260 lbs", "Lafayette, Colorado", [ap("First"), afca("First")], [Q.apNAIA, Q.afcaNAIA, rp("kwucoyotes.com", 12718)], `11 Spiele, 49 Punts, 43,4 Yards Schnitt (längster 82), 25 innerhalb der 20 (${STAND})`],
];
let neu = 0;
for (const [name, position, college, division, class_year, height, weight, hometown, honors, quellen, stats, x = {}] of NEU) {
  if (radar.players.some((p) => p.name === name && p.division === division)) continue;
  radar.players.push({
    name, position, college, division, class_year, height, weight, hometown, honors,
    sources: Object.fromEntries(quellen),
    ...basis,
    availability: x.gebunden ? "gebunden" : "verfuegbar",
    eligibility_note: x.gebunden ?? x.note ?? FREI,
    has_detail: !!x.detail,
    stats_2026: stats,
  });
  neu++;
}

// --- 6. Neue Detailprofile -----------------------------------------------------
const PROFILE = [
  {
    name: "Alexander Pellikka",
    highlight: "AFCA First Team All-America 2026 – und Schwede: ein All-American für die Offensive Line, der in der GFL keinen Importplatz belegen dürfte.",
    report_de: "Alexander Pellikka ist für europäische Klubs der interessanteste Name der All-America-Teams 2026. Der Offensive Lineman aus Karlskoga in Schweden besuchte das RIG, das schwedische Football-Gymnasium in Uppsala, und stand schon 2019 im Kader der schwedischen Nachwuchs-Nationalmannschaft für die Nordischen Meisterschaften. Nach vier Jahren am Dickinson College in Pennsylvania wählten ihn die Trainer der AFCA ins First Team und die AP ins Third Team All-America der Division III; in der Centennial Conference stand er erneut im First Team. Dickinson holte 2026 den ersten Conference-Titel seit 2006 und kam auf 221,4 Rushing-Yards und 433,0 Gesamt-Yards pro Spiel, Running Back Dane Sorensen lief hinter dieser Line für 1.467 Yards und 18 Touchdowns. Pellikka misst 6'4\" bei 290 Pfund. AFCA First Team All-America 2026 und AP Third Team All-America 2026.",
  },
  {
    name: "Joaquin Acuna",
    highlight: "Defensive End aus Baden mit 9 Tackles for Loss und 5,5 Sacks in elf Spielen – Second Team der Centennial Conference 2026.",
    report_de: "Joaquin Acuna kommt laut Kader aus St. Leon in Deutschland und hat am Dickinson College in Pennsylvania eine volle College-Laufbahn gespielt. In seiner Abschlusssaison 2026 stehen 38 Tackles, neun Tackles for Loss, 5,5 Sacks, sechs Quarterback-Hurries und zwei erzwungene Fumbles in elf Spielen – bei Sacks und Tackles for Loss die besten Werte seiner Karriere. Sein stärkstes Spiel lieferte er beim 35:21 gegen Johns Hopkins ab: acht Tackles, 3,5 Tackles for Loss und 2,5 Sacks, danach wählte ihn die Centennial Conference zum Spieler der Woche. Schon 2024 (36 Tackles, 8,5 Tackles for Loss) und 2025 (40 Tackles) war er fester Teil der Defense. Mit 6'2\" und 220 Pfund ist er ein leichter Edge-Rusher, der je nach System auch als Outside Linebacker denkbar ist. Ob er die deutsche Staatsangehörigkeit besitzt, ist nicht belegt und sollte direkt erfragt werden.",
  },
  {
    name: "Frederik Fjeldseth",
    highlight: "Früherer norwegischer Nationalspieler: 33 Receptions, 370 Yards und sechs Touchdowns in elf Spielen, dazu der Siegtreffer in der Overtime gegen Carnegie Mellon.",
    report_de: "Frederik Fjeldseth ist den umgekehrten Weg der meisten Spieler dieser Liste gegangen: von den Oslo Vikings ans Dickinson College in Pennsylvania. Laut seiner College-Biografie spielte er von 2017 bis 2021 für die norwegische Nationalmannschaft und wurde bei den Vikings 2021 Team-MVP und 2022 Offensive-MVP. 2026, in seiner Abschlusssaison, kam er auf 33 Receptions für 370 Yards und sechs Touchdowns – nach 17 Fängen 2024 und fünf 2025 seine mit Abstand produktivste Spielzeit. In Erinnerung bleibt das Spiel bei Carnegie Mellon Ende Oktober: acht Receptions für 77 Yards und zwei Touchdowns, darunter der entscheidende über 19 Yards in der Overtime. Mit 6'3\" und 220 Pfund ist er ein großer Receiver für die Red Zone. Seine Zahlen sind kleiner als die der Importe auf dieser Liste; dafür kennt er den europäischen Football und dürfte keinen Importplatz belegen.",
  },
  {
    name: "David Weber",
    highlight: "Kicker und Punter aus der Schweiz: 91 Punkte in 13 Spielen und 61 Touchbacks bei 84 Kickoffs für Central Washington in der Division II.",
    report_de: "David Weber aus Sevelen in der Schweiz kam über einen ungewöhnlichen Weg in die Division II: Gymnasium in Vaduz, Studium in Zürich, eine Saison als Fußballtorwart an der Gannon University in Pennsylvania – und im Kader von Central Washington stehen als frühere Station die Calanda Broncos. 2025 traf er 14 von 17 Field Goals und 66 von 67 Extrapunkten und stand im First Team der Lone Star Conference. 2026 übernahm er zusätzlich die Punts: 10 von 16 Field Goals (längstes 47 Yards), 61 von 65 Extrapunkte, 34 Punts für 38,8 Yards im Schnitt. Bei den Kickoffs erzielte er 61 Touchbacks in 84 Versuchen, ein klarer Vorteil bei der Feldposition. Zur Einordnung gehört die Quote aus der Distanz: Aus 40 bis 49 Yards traf er 2026 nur drei von acht Versuchen. Ob er den Schweizer Pass besitzt, ist nicht belegt und sollte direkt erfragt werden.",
  },
  {
    name: "Ryan Whitwell",
    highlight: "NAIA Player of the Year 2026: 2.176 Rushing-Yards und 32 Rushing-Touchdowns in 15 Spielen, Meister mit Indiana Wesleyan.",
    report_de: "Ryan Whitwell hat die Saison 2026 der NAIA geprägt wie kein anderer Spieler. Der Running Back von Indiana Wesleyan lief 325-mal für 2.176 Yards (6,7 pro Lauf) und 32 Touchdowns, dazu kamen ein Receiving-Touchdown und sogar ein Touchdown-Pass. Am 18. Dezember wurde er zum NAIA Player of the Year gewählt, einen Tag später gewann er mit seiner Mannschaft das Finale gegen Montana Tech mit 31:27 und steuerte 142 Rushing-Yards und drei Touchdowns bei. Sein Saisonbestwert sind 243 Yards gegen Saint Xavier. Der Senior aus Batavia, Illinois, begann seine College-Laufbahn in Indianapolis in der Division II. Mit 6'1\" und 215 Pfund hat er den Rahmen für viele Läufe pro Spiel; nach 325 Läufen in einer Saison sollte ein Klub die körperliche Belastung ansprechen. AP First Team All-America 2026 und AFCA First Team All-America 2026.",
  },
];
for (const p of PROFILE) {
  if (detail(p.name)) continue;
  const r = eintrag(p.name);
  talents.players.push({
    name: p.name, position: r.position, college: r.college, division: r.division, class_year: r.class_year,
    height: r.height, weight: r.weight, highlight: p.highlight, report_de: p.report_de,
    sources: Object.keys(r.sources), source_urls: { ...r.sources }, passport: null,
  });
}

const DIV_ORDER = { [D2]: 0, [D3]: 1, NAIA: 2 };
const POS_ORDER = ["QB", "RB", "WR", "TE", "OL", "T", "G", "C", "DL", "DE", "DT", "LB", "DB", "CB", "S", "K", "P", "LS", "RS", "RET", "APB", "AP", "ATH", "ST"];
radar.players.sort(
  (a, b) =>
    DIV_ORDER[a.division] - DIV_ORDER[b.division] ||
    (POS_ORDER.indexOf(a.position) + 1 || 99) - (POS_ORDER.indexOf(b.position) + 1 || 99) ||
    a.name.localeCompare(b.name),
);
talents.updated = radar.updated = "2026-12-20";
fs.writeFileSync(talentsPath, JSON.stringify(talents, null, 2) + "\n");
fs.writeFileSync(radarPath, JSON.stringify(radar, null, 2) + "\n");
console.log(`Ehrungen: ${Object.keys(EHRUNG).length}, neu im Radar: ${neu}, Detailprofile: ${talents.players.length}`);
