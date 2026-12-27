// Haelt das Scouting-Radar mit den Detailprofilen deckungsgleich.
//
// Das Problem, das es loest: Das Radar entstand aus den All-America-Teams der
// Saison 2025. Detailprofile, die ueber Produktion statt Auszeichnung in die
// Liste kommen (die Saison-2026-Statistikfuehrer der Divisionen), hatten
// deshalb keinen Radar-Eintrag - und fehlten damit in jedem Positions-,
// Divisions- und Verfuegbarkeitsfilter. Wer im Radar nach "RB, Division II,
// sofort verfuegbar" filterte, bekam den produktivsten Running Back der
// Division II nicht zu sehen, obwohl er oben auf derselben Seite stand.
//
// Regel: Jedes Detailprofil hat einen Radar-Eintrag. Die Zahlen kommen aus dem
// Feld highlight des Profils (dort steht die belegte Produktion), die Quellen
// aus source_urls - es wird nichts dazuerfunden. Auszeichnungen werden nur
// uebernommen, wenn sie im Profil ausdruecklich stehen.
import fs from "node:fs";

const talentsPath = new URL("../../data/europe-talents.json", import.meta.url);
const radarPath = new URL("../../data/europe-radar.json", import.meta.url);
const talents = JSON.parse(fs.readFileSync(talentsPath, "utf8"));
const radar = JSON.parse(fs.readFileSync(radarPath, "utf8"));

const key = (name, division) =>
  name.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim() + "|" + division;
const vorhanden = new Set(radar.players.map((p) => key(p.name, p.division)));

// Auszeichnungen aus dem Profiltext lesen, statt sie zu behaupten. Erkannt
// werden die Formulierungen, die die Profile tatsaechlich benutzen.
const AWARD_MUSTER = [
  /Harlon-Hill-(?:Nominee|Regionalkandidat|Finalist|Gewinner)(?:\s*20\d\d)?/g,
  /Gene-Upshaw-(?:Nominee|Finalist|Gewinner)\s*20\d\d/g,
  /Gagliardi-(?:Nominee|Halbfinalist|Finalist|Gewinner)\s*20\d\d/g,
  /Cliff-Harris-(?:Nominee|Finalist|Gewinner)\s*20\d\d/g,
  /Offensive Player of the Year der [A-Za-zÄÖÜäöüß\- ]+Conference/g,
  /(?:AP|AFCA|D2CCA|VSN|D3football\.com) (?:First|Second|Third|Fourth) Team All-America 20\d\d/g,
  /Walter Camp All-America 20\d\d/g,
  /(?:Walter Camp|D2CCA National Offensive) Player of the Year 20\d\d(?: \((?:Division III?|NAIA)\))?/g,
];
// Dieselbe Auszeichnung steht in den Profilen mal als Etikett, mal im Satz
// ("West Liberty nominierte ihn fuer die Harlon Hill Trophy"). Beides zaehlt,
// sonst fehlt der Spieler im Filter "Nur Auszeichnungen".
//
// Die Jahreszahl kommt aus dem Datenstand der Detailprofile: Vereinsnominierungen
// fuer die Harlon Hill Trophy werden im November der laufenden Saison gemeldet,
// und die Profile, die diese Formulierung benutzen, beschreiben genau diese
// Saison. Geraten wird nichts - steht im Profil ein Jahr, gewinnt das Jahr.
const SAISON = Number(talents.updated.slice(0, 4));
const PROSA = [
  [/nominierte ihn (?:im November )?f(?:ü|ue)r die Harlon Hill Trophy/i, `Harlon-Hill-Nominee ${SAISON}`],
  [/f(?:ü|ue)r die Harlon Hill Trophy nominiert/i, `Harlon-Hill-Nominee ${SAISON}`],
  [/nominierte ihn (?:im November )?f(?:ü|ue)r die Gene Upshaw/i, `Gene-Upshaw-Nominee ${SAISON}`],
  [/als einen von nur \w+ [A-Za-z ]+ f(?:ü|ue)r die Harlon Hill Trophy/i, `Harlon-Hill-Nominee ${SAISON}`],
];
const honorsVon = (p) => {
  const text = `${p.highlight} ${p.report_de}`;
  const out = new Set();
  for (const re of AWARD_MUSTER) for (const m of text.match(re) ?? []) out.add(m.trim());
  for (const [re, label] of PROSA) if (re.test(text)) out.add(label);
  // "Harlon-Hill-Nominee 2026" und "Harlon-Hill-Nominee" sind dieselbe Sache -
  // die unbestimmte Form fliegt raus, wenn die datierte vorhanden ist.
  for (const h of [...out]) {
    if (/ 20\d\d$/.test(h)) out.delete(h.replace(/ 20\d\d$/, ""));
  }
  // Die Vereinsnominierung geht in der hoeheren Stufe derselben Saison auf
  // (Regionalkandidat, Finalist, Gewinner) - sonst stuende sie doppelt da.
  for (const h of [...out]) {
    const m = h.match(/^Harlon-Hill-(?:Regionalkandidat|Finalist|Gewinner) (20\d\d)$/);
    if (m) out.delete(`Harlon-Hill-Nominee ${m[1]}`);
  }
  return [...out];
};

// Die Abschlusssaison steht in der Class-Angabe des Profils. Wer 2026 Senior
// ist, ist nach dieser Saison fertig - also fuer die europaeische Saison 2027
// zu haben, nicht fuer gestern.
const VERFUEGBAR = /^(Senior|Fifth-Year Senior|Redshirt Senior|Graduate|Graduate Student|5th-Year Senior)$/;

// Bereits aus einem Detailprofil erzeugte Eintraege auffrischen: Produktion
// und Auszeichnungen aendern sich im Saisonverlauf.
const radarByKey = new Map(radar.players.map((p) => [key(p.name, p.division), p]));
let aktualisiert = 0;
for (const p of talents.players) {
  const vorhandenerEintrag = radarByKey.get(key(p.name, p.division));
  if (!vorhandenerEintrag?.from_detail) continue;
  const honors = honorsVon(p);
  const alt = JSON.stringify([vorhandenerEintrag.honors, vorhandenerEintrag.stats_2026, vorhandenerEintrag.height, vorhandenerEintrag.weight]);
  vorhandenerEintrag.honors = honors;
  vorhandenerEintrag.stats_2026 = p.highlight;
  vorhandenerEintrag.height = p.height ?? null;
  vorhandenerEintrag.weight = p.weight ?? null;
  if (JSON.stringify([honors, p.highlight, p.height ?? null, p.weight ?? null]) !== alt) aktualisiert++;
}

const neu = [];
for (const p of talents.players) {
  if (vorhanden.has(key(p.name, p.division))) continue;
  const fertig = VERFUEGBAR.test(p.class_year ?? "");
  neu.push({
    name: p.name,
    position: p.position,
    college: p.college,
    division: p.division,
    class_year: p.class_year ?? null,
    height: p.height ?? null,
    weight: p.weight ?? null,
    hometown: null,
    honors: honorsVon(p),
    sources: { ...(p.source_urls ?? {}) },
    europlayers_url: null,
    hudl_url: null,
    instagram: null,
    nfl_note: null,
    europe_note: null,
    transfer_note: null,
    availability: fertig ? "verfuegbar" : "gebunden",
    eligibility_note: fertig
      ? "Laut Kaderangabe im Abschlussjahr – für die europäische Saison 2027 zu haben."
      : "Noch College-Eligibility laut Kaderangabe.",
    has_detail: true,
    // Markierung, damit ein spaeterer Lauf genau diese Eintraege auffrischen
    // kann, ohne die kuratierten All-America-Eintraege anzufassen.
    from_detail: true,
    stats_2025: null,
    stats_source: null,
    // Die Produktionszeile des Profils ist die belegte Saisonbilanz 2026.
    stats_2026: p.highlight,
    pro_note: null,
    passport: p.passport ?? null,
  });
}

if (!neu.length) {
  if (aktualisiert) {
    fs.writeFileSync(radarPath, JSON.stringify(radar, null, 2) + "\n");
    console.log(`Keine neuen Eintraege, ${aktualisiert} aufgefrischt.`);
  } else {
    console.log("Radar und Detailprofile sind deckungsgleich – nichts zu tun.");
  }
  process.exit(0);
}

// Einsortieren nach derselben Ordnung wie build-radar.mjs
const DIV_ORDER = { "NCAA Division II": 0, "NCAA Division III": 1, NAIA: 2 };
const POS_ORDER = ["QB","RB","WR","TE","OL","T","G","C","DL","DE","DT","LB","DB","CB","S","K","P","LS","RS","RET","APB","AP","ATH","ST"];
radar.players.push(...neu);
radar.players.sort(
  (a, b) =>
    DIV_ORDER[a.division] - DIV_ORDER[b.division] ||
    (POS_ORDER.indexOf(a.position) + 1 || 99) - (POS_ORDER.indexOf(b.position) + 1 || 99) ||
    a.name.localeCompare(b.name),
);
fs.writeFileSync(radarPath, JSON.stringify(radar, null, 2) + "\n");
console.log(`Neu ins Radar aufgenommen: ${neu.length}, aufgefrischt: ${aktualisiert}`);
for (const p of neu) {
  console.log(
    `  ${p.position.padEnd(4)}${p.name.padEnd(22)}${p.college.padEnd(24)}` +
      `${p.availability.padEnd(12)}${p.honors.join(" · ") || "keine Auszeichnung belegt"}`,
  );
}
