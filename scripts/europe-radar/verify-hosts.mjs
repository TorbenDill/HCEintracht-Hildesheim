// Prueft die von find-hosts.mjs gefundenen Athletics-Domains, bevor sie in die
// HOSTS-Tabelle von crawl-roster.mjs wandern.
//
// Warum das noetig ist: find-hosts.mjs sucht bei Wikipedia nach dem
// Hochschulnamen OHNE den Klammerzusatz der Auswahlteams. "Carroll (Mont.)" und
// "Carroll (Wis.)" sind damit dieselbe Suche - und bekamen im ersten Lauf
// beide denselben Host. Ein falscher Host liefert im schlimmsten Fall die
// Masse eines gleichnamigen Spielers einer anderen Hochschule.
//
// Die Pruefung ist einfach und hart: Mindestens einer der Spieler, die wir fuer
// diese Hochschule fuehren, muss im Kader dieses Hosts stehen. Steht dort
// keiner, wird der Host verworfen.
//
// Aufruf: node verify-hosts.mjs            prueft hosts-found.json
//         node verify-hosts.mjs --schreiben  traegt die bestaetigten ein
import fs from "node:fs";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const gefunden = JSON.parse(fs.readFileSync(new URL("hosts-found.json", import.meta.url), "utf8"));
const radar = JSON.parse(
  fs.readFileSync(new URL("../../data/europe-radar.json", import.meta.url), "utf8"),
).players;

async function kader(host, season) {
  try {
    const res = await fetch(`https://${host}/sports/football/roster/${season}`, {
      headers: { "user-agent": UA },
      signal: AbortSignal.timeout(25000),
    });
    if (!res.ok) return null;
    return res.text();
  } catch {
    return null;
  }
}

const bestaetigt = {};
const verworfen = [];

for (const [college, host] of Object.entries(gefunden)) {
  const unsere = radar.filter((p) => p.college === college).map((p) => p.name);
  let treffer = null;
  for (const season of ["2026", "2025", "2024"]) {
    const html = await kader(host, season);
    if (!html) continue;
    // Kader schreiben Namen uneinheitlich ("Luke  Dehnicke " mit doppeltem
    // Leerzeichen, "BJ Stewart" statt "B.J. Stewart") - ohne Normalisierung
    // wurden korrekte Hosts verworfen.
    const norm = (s) => s.toLowerCase().replace(/[.'’]/g, "").replace(/\s+/g, " ").trim();
    const namen = [...html.matchAll(/"name":"([^"]+)","gender":"M"/g)].map((m) => norm(m[1]));
    const hit = unsere.find((n) => namen.some((k) => k === norm(n) || k.startsWith(norm(n) + " ")));
    if (hit) {
      treffer = { season, hit };
      break;
    }
  }
  if (treffer) {
    bestaetigt[college] = host;
    console.log(`OK        ${college.padEnd(28)} ${host.padEnd(30)} ${treffer.hit} (${treffer.season})`);
  } else {
    verworfen.push(`${college} -> ${host}`);
    console.log(`VERWORFEN ${college.padEnd(28)} ${host.padEnd(30)} keiner unserer Spieler im Kader`);
  }
}

console.log(`\nBestaetigt: ${Object.keys(bestaetigt).length}, verworfen: ${verworfen.length}`);
if (verworfen.length) console.log(verworfen.map((v) => `  ${v}`).join("\n"));

if (!process.argv.includes("--schreiben")) {
  console.log("\nZum Eintragen: node verify-hosts.mjs --schreiben");
  process.exit(0);
}

// Eintragen in die HOSTS-Tabelle von crawl-roster.mjs, alphabetisch am Ende
// des Blocks. Die Tabelle bleibt die einzige Pflegestelle.
const pfad = new URL("crawl-roster.mjs", import.meta.url);
let quelle = fs.readFileSync(pfad, "utf8");
const marke = "};\n\nconst txt =";
const markeWin = "};\r\n\r\nconst txt =";
const nl = quelle.includes("\r\n") ? "\r\n" : "\n";
const ziel = quelle.includes(markeWin) ? markeWin : marke;
if (!quelle.includes(ziel)) {
  console.error("Ende der HOSTS-Tabelle nicht gefunden - bitte von Hand eintragen.");
  process.exit(1);
}
const neu = Object.entries(bestaetigt)
  .filter(([c]) => !new RegExp(`^\\s+"?${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"?:`, "m").test(quelle))
  .map(([c, h]) => `  ${JSON.stringify(c)}: ${JSON.stringify(h)},`)
  .join(nl);
if (!neu) {
  console.log("Alle bestaetigten Hosts stehen schon in der Tabelle.");
  process.exit(0);
}
quelle = quelle.replace(
  ziel,
  `  // Per find-hosts.mjs ermittelt, per verify-hosts.mjs gegen den Kader geprueft.${nl}${neu}${nl}${ziel}`,
);
fs.writeFileSync(pfad, quelle);
console.log(`\n${neu.split(nl).length} Hosts in crawl-roster.mjs eingetragen.`);
