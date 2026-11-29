// Wochenlauf 29.11.2026 (Nacht auf Sonntag).
//
// 1. Zwei Detailprofile verlinken die laufende NCAA-Statistikseite, deren
//    Zahlen sich seit dem Eintrag weiterbewegt haben. Text und Quelle muessen
//    dasselbe sagen - Stand: NCAA "Through games Saturday, November 28, 2026".
// 2. Drei Divisionsfuehrer der Saison 2026 (Seniors, also fuer 2027 frei) kommen
//    neu dazu, jeder mit zwei unabhaengigen Quellen:
//    - Jake Adams (LB, Northern State): meiste Tackles der Division II,
//      dritte First-Team-Auswahl All-NSIC -> Detailprofil + Radar
//    - Zeshan Dixon (DB, Hobart): meiste Interceptions der Division III,
//      First Team All-Liberty League -> Radar
//    - Dom Esposito (WR, Lake Forest): 1.522 Receiving-Yards, 19 TD,
//      Midwest-Conference-Rekord von 359 Yards in einem Spiel -> Radar
// Idempotent: mehrfach ausfuehrbar, legt nichts doppelt an.
import fs from "node:fs";

const talentsPath = new URL("../../data/europe-talents.json", import.meta.url);
const radarPath = new URL("../../data/europe-radar.json", import.meta.url);
const talents = JSON.parse(fs.readFileSync(talentsPath, "utf8"));
const radar = JSON.parse(fs.readFileSync(radarPath, "utf8"));
const STAND = "Stand 28.11.2026";

// --- 1. Zahlen nachziehen -------------------------------------------------
const korrektur = {
  "Trey Feeney": {
    highlight: `4.503 Passing-Yards und 53 Touchdown-Pässe in elf Spielen – Bestwerte der Division III 2026, bei 79,5 Prozent angekommenen Bällen (${STAND}).`,
    report: [
      /In zehn Spielen brachte er 352 von 443 Pässen an \(79,5 Prozent\) für 4\.054 Yards, 48 Touchdowns und nur sieben Interceptions, was einem Passer-Rating von 188,9 entspricht\./,
      `In elf Spielen brachte er 385 von 484 Pässen an (79,5 Prozent) für 4.503 Yards, 53 Touchdowns und nur acht Interceptions, was laut NCAA einer Passing Efficiency von 190,5 entspricht (${STAND}).`,
    ],
  },
  "Nate Wrublik": {
    highlight: `1.976 Rushing-Yards und 21 Touchdowns in zwölf Spielen – meiste Rushing-Yards der Division III 2026 (${STAND}).`,
    report: [
      /275 Läufe für 1\.852 Yards \(6,7 pro Lauf\) und 21 Touchdowns in elf Spielen\./,
      `310 Läufe für 1.976 Yards (6,4 pro Lauf) und 21 Touchdowns in zwölf Spielen (${STAND}).`,
    ],
  },
};
for (const [name, k] of Object.entries(korrektur)) {
  const p = talents.players.find((x) => x.name === name);
  if (!p) throw new Error(`${name} fehlt`);
  p.highlight = k.highlight;
  if (k.report[0].test(p.report_de)) p.report_de = p.report_de.replace(k.report[0], k.report[1]);
  else if (!p.report_de.includes(k.report[1])) throw new Error(`${name}: Satz im Report nicht gefunden`);
}

// --- 2. Neue Spieler ------------------------------------------------------
const NCAA = (div, id) => `https://www.ncaa.com/stats/football/${div}/current/individual/${id}`;

const adamsProfil = {
  name: "Jake Adams",
  position: "LB",
  college: "Northern State",
  division: "NCAA Division II",
  class_year: "Senior",
  height: "6'0\"",
  weight: null,
  highlight: `143 Tackles in elf Spielen, davon 83 solo – meiste Tackles der Division II 2026, dazu der Karriererekord der NSIC (${STAND}).`,
  report_de:
    "Jake Adams ist der produktivste Tackler der Division II: 2026 kam er laut NCAA in elf Spielen auf 143 Tackles, 83 davon solo, und führte damit die gesamte Division bei Tackles insgesamt, pro Spiel (13,0) und bei Solo-Tackles an. Dazu kamen vier Tackles for Loss, zwei abgewehrte Pässe und ein erzwungener Fumble. Im Saisonfinale gegen Jamestown stellte er mit 18 Stopps den Karriererekord der Northern Sun Intercollegiate Conference auf. Die NSIC wählte ihn zum dritten Mal ins First Team, 2025 stand er im Elite-100-Team von D2Football.com. Der Senior aus Pulaski, Wisconsin, misst laut Kader 6'0\"; ein Gewicht veröffentlicht Northern State nicht. Für einen GFL-Klub ist er der klassische Mike-Linebacker mit enormem Volumen, die Athletik gegen Spread-Offenses sollte im Video geprüft werden.",
  sources: ["ncaa.com", "sdsportscene.com", "nsuwolves.com"],
  source_urls: {
    "ncaa.com": NCAA("d2", 34),
    "sdsportscene.com": "https://www.sdsportscene.com/2026/11/nsu-football-team-lands-dozen-on-nsic-all-conference-squads",
    "nsuwolves.com": "https://nsuwolves.com/news/2025/12/29/football-adams-honored-on-d2football-com-elite-100-team.aspx",
  },
  passport: null,
};

const basis = {
  europlayers_url: null, hudl_url: null, instagram: null, nfl_note: null,
  europe_note: null, transfer_note: null, availability: "verfuegbar",
  eligibility_note: "Laut Kaderangabe im Abschlussjahr – für die europäische Saison 2027 zu haben.",
  stats_2025: null, stats_source: null, pro_note: null, passport: null,
};
const radarNeu = [
  {
    name: "Jake Adams", position: "LB", college: "Northern State", division: "NCAA Division II",
    class_year: "Senior", height: "6'0\"", weight: null, hometown: "Pulaski, Wisconsin",
    honors: ["All-NSIC First Team 2026"],
    sources: { ...adamsProfil.source_urls },
    ...basis, has_detail: true,
    stats_2026: adamsProfil.highlight,
  },
  {
    name: "Zeshan Dixon", position: "DB", college: "Hobart", division: "NCAA Division III",
    class_year: "Senior", height: "6'2\"", weight: "195 lbs", hometown: "Trenton, New Jersey",
    honors: ["All-Liberty-League First Team 2026"],
    sources: {
      "ncaa.com": NCAA("d3", 14),
      "fingerlakes1.com": "https://www.fingerlakes1.com/2026/11/17/hobart-football-earns-three-major-liberty-league-awards-14-all-conference-selections/",
      "hwsathletics.com": "https://hwsathletics.com/roster.aspx?rp_id=24457",
    },
    ...basis, has_detail: false,
    stats_2026: `11 Spiele, 9 Interceptions, 157 Return-Yards, 1 TD – meiste Interceptions der Division III (${STAND}); drei INT und 13 Tackles gegen Brockport`,
  },
  {
    name: "Dom Esposito", position: "WR", college: "Lake Forest", division: "NCAA Division III",
    class_year: "Senior", height: "5'9\"", weight: "175 lbs", hometown: "Queen Creek, Arizona",
    honors: [],
    sources: {
      "ncaa.com": NCAA("d3", 455),
      "midwestconference.org": "https://midwestconference.org/news/2026/10/12/lake-forest-football-cracks-afca-top-25-for-first-time-in-2026.aspx",
      "goforesters.com": "https://goforesters.com/sports/football/roster/dom-esposito/8371",
    },
    ...basis, has_detail: false,
    stats_2026: `11 Spiele, 79 Receptions, 1.522 Yards, 19 TD (${STAND}); Midwest-Conference-Rekord von 359 Yards gegen Knox`,
  },
];

const key = (p) => `${p.name}|${p.division}`;
if (!talents.players.some((p) => key(p) === key(adamsProfil))) talents.players.push(adamsProfil);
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
talents.updated = radar.updated = "2026-11-29";
fs.writeFileSync(talentsPath, JSON.stringify(talents, null, 2) + "\n");
fs.writeFileSync(radarPath, JSON.stringify(radar, null, 2) + "\n");
console.log(`Korrigiert: ${Object.keys(korrektur).join(", ")}; neu im Radar: ${neu}`);
