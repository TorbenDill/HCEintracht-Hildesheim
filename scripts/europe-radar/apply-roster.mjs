// Traegt die Ergebnisse von crawl-roster.mjs in die beiden Datendateien der
// Seite ein: data/europe-talents.json (Detailprofile) und data/europe-radar.json.
//
// Warum ueberhaupt ein eigener Schritt: europe-radar.json ist die
// Bestandsdatei, nicht nur ein Zwischenergebnis - die Zwischenstaende der
// Parser (pool-2plus.json usw.) liegen nicht im Repository. Ein Patch-Skript
// ist deshalb der ehrlichere Weg als ein Komplett-Neubau, der ohne diese
// Dateien gar nicht laufen koennte.
//
// Regeln:
//  - nur Luecken fuellen, nie bessere Angaben durch schlechtere ersetzen
//    ("Oshkosh, Wisconsin" bleibt stehen, "Oshkosh" ueberschreibt sie nicht)
//  - die Roster-Seite des Colleges kommt als Quelle mit dazu: sie ist die
//    offizielle, spielerbezogene Primaerquelle fuer Koerpermasse
//  - idempotent: ein zweiter Lauf aendert nichts mehr
import fs from "node:fs";

const found = JSON.parse(fs.readFileSync(new URL("roster-measured.json", import.meta.url), "utf8"));
const talentsPath = new URL("../../data/europe-talents.json", import.meta.url);
const radarPath = new URL("../../data/europe-radar.json", import.meta.url);
const talents = JSON.parse(fs.readFileSync(talentsPath, "utf8"));
const radar = JSON.parse(fs.readFileSync(radarPath, "utf8"));

const host = (url) => new URL(url).host.replace(/^www\./, "");
// Hometown zusammenfuehren statt stumpf ersetzen: Die Roster-Seite des Colleges
// hat die verbindliche Schreibweise des Ortes ("Hollidaysburg", nicht
// "Holidaysburg" aus der Agenturliste), die Auswahlteams nennen dafuer oft den
// Bundesstaat, den der Kader weglaesst ("Oshkosh, Wisconsin" statt "Oshkosh").
const mergeHometown = (alt, neu) => {
  if (!neu) return alt ?? null;
  if (!alt) return neu;
  const a = alt.split(",").map((x) => x.trim());
  const n = neu.split(",").map((x) => x.trim());
  return [n[0], n[1] ?? a[1]].filter(Boolean).join(", ");
};

let hAdd = 0, wAdd = 0, homeFix = 0, srcAdd = 0;

for (const [name, r] of Object.entries(found)) {
  if (r.error) continue;

  for (const p of talents.players.filter((x) => x.name === name)) {
    if (!p.height && r.height) { p.height = r.height; hAdd++; }
    if (!p.weight && r.weight) { p.weight = r.weight; wAdd++; }
    if (r.url) {
      const h = host(r.url);
      if (!p.source_urls[h]) { p.source_urls[h] = r.url; p.sources.push(h); srcAdd++; }
    }
  }

  for (const p of radar.players.filter((x) => x.name === name)) {
    if (!p.height && r.height) { p.height = r.height; hAdd++; }
    if (!p.weight && r.weight) { p.weight = r.weight; wAdd++; }
    const home = mergeHometown(p.hometown, r.hometown);
    if (home && home !== p.hometown) { p.hometown = home; homeFix++; }
    if (r.url && !p.sources[host(r.url)]) { p.sources[host(r.url)] = r.url; srcAdd++; }
  }
}

fs.writeFileSync(talentsPath, JSON.stringify(talents, null, 2) + "\n");
fs.writeFileSync(radarPath, JSON.stringify(radar, null, 2) + "\n");
console.log(`Groesse ergaenzt: ${hAdd}, Gewicht: ${wAdd}, Hometown praezisiert: ${homeFix}, Quellen ergaenzt: ${srcAdd}`);
