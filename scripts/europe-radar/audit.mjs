// Qualitaetsmessung fuer /europa-talente. Laeuft vor und nach jedem
// Wochenlauf, damit "verbessert" eine Zahl ist und kein Gefuehl.
//
// Aufruf:  node audit.mjs            Bericht auf der Konsole
//          node audit.mjs --json     maschinenlesbar (fuer den Wochenbericht)
//
// Die Pruefungen entsprechen den Regeln, die im Seitenfuss stehen: zwei
// unabhaengige Quellen je Spieler, Profil-Links nur bei belegter Zuordnung,
// keine Behauptung ohne Quelle. Was hier als "Luecke" auftaucht, ist deshalb
// kein Schoenheitsfehler, sondern eine Abweichung von einem Versprechen.
import fs from "node:fs";

const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const t = read("../../data/europe-talents.json");
const r = read("../../data/europe-radar.json");
const talents = t.players;
const radar = r.players;

const norm = (s) => (s ?? "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
const radarKeys = new Set(radar.map((p) => `${norm(p.name)}|${p.division}`));

const doppelt = (liste) => {
  const seen = new Set(), dup = [];
  for (const p of liste) {
    const k = `${norm(p.name)}|${p.college}`;
    if (seen.has(k)) dup.push(p.name);
    seen.add(k);
  }
  return dup;
};

const bericht = {
  stand: { detailprofile: t.updated, radar: r.updated },
  umfang: {
    detailprofile: talents.length,
    radar: radar.length,
    eindeutige_spieler: new Set([...talents, ...radar].map((p) => norm(p.name))).size,
  },
  detailprofile: {
    ohne_zwei_quellen: talents.filter((p) => (p.sources ?? []).length < 2).map((p) => p.name),
    quelle_ohne_url: talents.flatMap((p) =>
      (p.sources ?? []).filter((s) => !p.source_urls?.[s]).map((s) => `${p.name}: ${s}`),
    ),
    report_unter_400: talents.filter((p) => (p.report_de ?? "").length < 400).map((p) => p.name),
    ohne_groesse: talents.filter((p) => !p.height).map((p) => `${p.name} (${p.college})`),
    ohne_gewicht: talents.filter((p) => !p.weight).map((p) => `${p.name} (${p.college})`),
    // Umlaute als ae/oe/ue sind ein Zeichen dafuer, dass ein Text durch eine
    // Konsole gelaufen ist, statt sauber geschrieben zu werden.
    umlaut_defekt: talents
      .filter((p) => /(?:^|[a-z])(?:ae|oe|ue)(?:[a-z]|$)/.test(p.report_de ?? "") === false ? false : /Koerper|Groesse|fuer|ueber|waehlte|naechste/.test(p.report_de ?? ""))
      .map((p) => p.name),
    doppelt: doppelt(talents),
    fehlen_im_radar: talents
      .filter((p) => !radarKeys.has(`${norm(p.name)}|${p.division}`))
      .map((p) => `${p.name} (${p.position}, ${p.division})`),
  },
  radar: {
    ohne_zwei_quellen: radar.filter((p) => Object.keys(p.sources ?? {}).length < 2).map((p) => p.name),
    ohne_groesse: radar.filter((p) => !p.height).map((p) => `${p.name} (${p.college})`),
    ohne_hometown: radar.filter((p) => !p.hometown).map((p) => p.name),
    status_unbekannt: radar.filter((p) => p.availability === "unbekannt" || !p.availability).map((p) => p.name),
    doppelt: doppelt(radar),
    verfuegbar: radar.filter((p) => p.availability === "verfuegbar").length,
    gebunden: radar.filter((p) => p.availability === "gebunden").length,
    mit_stats_2025: radar.filter((p) => p.stats_2025).length,
    mit_stats_2026: radar.filter((p) => p.stats_2026).length,
    mit_europlayers: radar.filter((p) => p.europlayers_url).length,
    mit_hudl: radar.filter((p) => p.hudl_url).length,
    mit_instagram: radar.filter((p) => p.instagram).length,
    in_europa: radar.filter((p) => p.europe_note).length,
    nfl_oder_transfer: radar.filter((p) => p.nfl_note || p.transfer_note).length,
  },
  pass: {
    europaeisch: radar.filter((p) => p.passport?.status === "europaeisch").map((p) => p.name),
    abstammung: radar.filter((p) => p.passport?.status === "abstammung").map((p) => p.name),
    pruefen: radar.filter((p) => p.passport?.status === "pruefen").map((p) => p.name),
    a_kennzeichnung: radar.filter((p) => p.passport?.status === "a-kennzeichnung").length,
    nicht_belegt: radar.filter((p) => !p.passport).length,
  },
};

// Was als Mangel gilt: alles, was einem Versprechen im Seitenfuss widerspricht.
bericht.maengel = [
  ["Detailprofile ohne zwei Quellen", bericht.detailprofile.ohne_zwei_quellen.length],
  ["Quellen ohne Deeplink", bericht.detailprofile.quelle_ohne_url.length],
  ["Reports unter 400 Zeichen", bericht.detailprofile.report_unter_400.length],
  ["Detailprofile ohne Radar-Eintrag", bericht.detailprofile.fehlen_im_radar.length],
  ["Radar-Eintraege ohne zwei Quellen", bericht.radar.ohne_zwei_quellen.length],
  ["Eintraege mit unbekanntem Status", bericht.radar.status_unbekannt.length],
  ["Doppelte Eintraege", bericht.detailprofile.doppelt.length + bericht.radar.doppelt.length],
].filter(([, n]) => n > 0);

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(bericht, null, 2));
  process.exit(bericht.maengel.length ? 1 : 0);
}

const liste = (arr, max = 8) =>
  arr.length ? `${arr.slice(0, max).join(", ")}${arr.length > max ? ` … (+${arr.length - max})` : ""}` : "—";

console.log(`Stand: Detailprofile ${bericht.stand.detailprofile}, Radar ${bericht.stand.radar}`);
console.log(
  `Umfang: ${bericht.umfang.detailprofile} Detailprofile, ${bericht.umfang.radar} Radar-Eintraege, ` +
    `${bericht.umfang.eindeutige_spieler} eindeutige Spieler`,
);
console.log("\nDetailprofile");
console.log(`  ohne zwei Quellen      ${liste(bericht.detailprofile.ohne_zwei_quellen)}`);
console.log(`  Quelle ohne Deeplink   ${liste(bericht.detailprofile.quelle_ohne_url)}`);
console.log(`  Report < 400 Zeichen   ${liste(bericht.detailprofile.report_unter_400)}`);
console.log(`  ohne Groesse           ${liste(bericht.detailprofile.ohne_groesse)}`);
console.log(`  fehlen im Radar        ${liste(bericht.detailprofile.fehlen_im_radar)}`);
console.log(`  doppelt                ${liste(bericht.detailprofile.doppelt)}`);
console.log("\nScouting-Radar");
console.log(`  ohne zwei Quellen      ${liste(bericht.radar.ohne_zwei_quellen)}`);
console.log(`  ohne Groesse           ${liste(bericht.radar.ohne_groesse)}`);
console.log(`  ohne Hometown          ${liste(bericht.radar.ohne_hometown)}`);
console.log(`  Status unbekannt       ${liste(bericht.radar.status_unbekannt)}`);
console.log(
  `  Verfuegbarkeit         ${bericht.radar.verfuegbar} verfuegbar / ${bericht.radar.gebunden} gebunden`,
);
console.log(
  `  Zahlen                 ${bericht.radar.mit_stats_2025} mit 2025, ${bericht.radar.mit_stats_2026} mit 2026`,
);
console.log(
  `  Profile                ${bericht.radar.mit_europlayers} Europlayers, ${bericht.radar.mit_hudl} Hudl,` +
    ` ${bericht.radar.mit_instagram} Instagram`,
);
console.log(
  `  Status                 ${bericht.radar.in_europa} in Europa, ${bericht.radar.nfl_oder_transfer} NFL/Transfer`,
);
console.log("\nPass-Status (§ 68 BSO)");
console.log(`  europaeisch (kein Importplatz)  ${liste(bericht.pass.europaeisch)}`);
console.log(`  EU-Pass ueber Abstammung moeglich  ${liste(bericht.pass.abstammung)}`);
console.log(`  Pass pruefen (Hinweis)             ${liste(bericht.pass.pruefen)}`);
console.log(`  A-Kennzeichnung belegt          ${bericht.pass.a_kennzeichnung}`);
console.log(`  nicht belegt                    ${bericht.pass.nicht_belegt}`);
console.log("\nMaengel gegen die Regeln im Seitenfuss:");
if (!bericht.maengel.length) console.log("  keine");
else for (const [name, n] of bericht.maengel) console.log(`  ${name}: ${n}`);
process.exit(bericht.maengel.length ? 1 : 0);
