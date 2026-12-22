// Nachtrag 22.12.2026 (2): Dickinson-Kader vollstaendig ausgewertet.
//
// Dickinson (Centennial Conference, D3) hat 2026 achtzehn Spieler mit Heimatort
// ausserhalb der USA im Kader, davon zwoelf aus Europa. Abgeglichen mit dem
// All-Centennial-Team 2026 (centennial.org, 10.11.2026):
//  - Chuk Uwechue (OL, Sr., London): First Team -> neu im Radar, verfuegbar
//  - Nico Reitz (OL, Jr., Bueren): Honorable Mention -> neu im Radar, gebunden
//  - Frederik Fjeldseth: Honorable Mention (Ehrung nachgetragen)
// Ohne Einsatzzahlen oder Ehrung und deshalb nicht aufgenommen: Pedall,
// Enghave, Fromme (Sr.), Jungmann, Motivala (Jr.), Hopp, Francisco, Morgan
// (So.), Rath (Fy.). Offensive Linemen haben keine Box-Score-Statistik; bei
// ihnen ist die Conference-Auswahl der Leistungsnachweis.
// Idempotent.
import fs from "node:fs";

const talentsPath = new URL("../../data/europe-talents.json", import.meta.url);
const radarPath = new URL("../../data/europe-radar.json", import.meta.url);
const talents = JSON.parse(fs.readFileSync(talentsPath, "utf8"));
const radar = JSON.parse(fs.readFileSync(radarPath, "utf8"));

const CC = "https://centennial.org/news/2026/11/10/all-cc-football-2026-.aspx";
const AFI = "https://www.americanfootballinternational.com/ncaa-div-iii-trick-or-treat-as-dickinson-devils-snatch-halloween-thriller-in-overtime/";
const D3 = "NCAA Division III";
const basis = {
  europlayers_url: null, hudl_url: null, instagram: null, nfl_note: null, europe_note: null,
  transfer_note: null, stats_2025: null, stats_source: null, pro_note: null, passport: null, has_detail: false,
};

const NEU = [
  {
    name: "Chuk Uwechue", position: "OL", college: "Dickinson", division: D3, class_year: "Senior",
    height: "6'6\"", weight: "320 lbs", hometown: "London, United Kingdom",
    honors: ["All-Centennial-Conference First Team 2026"],
    sources: {
      "dickinsonathletics.com": "https://dickinsonathletics.com/roster.aspx?rp_id=9466",
      "centennial.org": CC,
      "americanfootballinternational.com": AFI,
    },
    availability: "verfuegbar",
    eligibility_note: "Laut Kaderangabe im Abschlussjahr – für die europäische Saison 2027 zu haben.",
    stats_2026: "Offensive Lineman neben Alexander Pellikka in einer Line mit 221,4 Rushing-Yards pro Spiel; über die NFL Academy in London ans College gekommen (Dickinson, Stand 20.12.2026)",
  },
  {
    name: "Nico Reitz", position: "OL", college: "Dickinson", division: D3, class_year: "Junior",
    height: "6'9\"", weight: "330 lbs", hometown: "Bueren, Germany",
    honors: ["All-Centennial-Conference Honorable Mention 2026"],
    sources: {
      "dickinsonathletics.com": "https://dickinsonathletics.com/roster.aspx?rp_id=9461",
      "centennial.org": CC,
      "americanfootballinternational.com": AFI,
    },
    availability: "gebunden",
    eligibility_note: "Spielt 2026 als Junior für Dickinson – voraussichtlich noch ein College-Jahr 2027, frühestens 2028 verfügbar.",
    stats_2026: "Offensive Lineman, keine Box-Score-Statistik (Stand 20.12.2026)",
  },
];
let neu = 0;
for (const p of NEU) {
  if (radar.players.some((r) => r.name === p.name && r.division === p.division)) continue;
  radar.players.push({ ...basis, ...p });
  neu++;
}

const fj = radar.players.find((p) => p.name === "Frederik Fjeldseth");
const hm = "All-Centennial-Conference Honorable Mention 2026";
if (!fj.honors.includes(hm)) fj.honors.push(hm);
if (!Object.values(fj.sources).includes(CC)) fj.sources["centennial.org"] = CC;
const fjd = talents.players.find((p) => p.name === "Frederik Fjeldseth");
if (!Object.values(fjd.source_urls).includes(CC)) {
  fjd.source_urls["centennial.org"] = CC;
  fjd.sources.push("centennial.org");
}
if (!fjd.report_de.includes(hm)) fjd.report_de = `${fjd.report_de.trimEnd()} Die Centennial Conference nahm ihn als Honorable Mention in ihr All-Conference-Team 2026 auf.`;

const DIV_ORDER = { "NCAA Division II": 0, [D3]: 1, NAIA: 2 };
const POS_ORDER = ["QB", "RB", "WR", "TE", "OL", "T", "G", "C", "DL", "DE", "DT", "LB", "DB", "CB", "S", "K", "P", "LS", "RS", "RET", "APB", "AP", "ATH", "ST"];
radar.players.sort(
  (a, b) =>
    DIV_ORDER[a.division] - DIV_ORDER[b.division] ||
    (POS_ORDER.indexOf(a.position) + 1 || 99) - (POS_ORDER.indexOf(b.position) + 1 || 99) ||
    a.name.localeCompare(b.name),
);
fs.writeFileSync(talentsPath, JSON.stringify(talents, null, 2) + "\n");
fs.writeFileSync(radarPath, JSON.stringify(radar, null, 2) + "\n");
console.log(`Dickinson: neu im Radar ${neu}`);
