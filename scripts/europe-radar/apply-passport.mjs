// Traegt den belegten Pass-Status aus passport-status.json in die beiden
// Datendateien der Seite ein. Siehe check-passport.mjs fuer die Regel (§ 68/69
// BSO) und dafuer, warum nur Belegtes eingetragen wird.
import fs from "node:fs";

const src = JSON.parse(fs.readFileSync(new URL("passport-status.json", import.meta.url), "utf8"));
const paths = {
  talents: new URL("../../data/europe-talents.json", import.meta.url),
  radar: new URL("../../data/europe-radar.json", import.meta.url),
};

let gesetzt = 0, quellen = 0, entfernt = 0;
for (const [key, name] of [["talents", "Detailprofile"], ["radar", "Radar"]]) {
  const data = JSON.parse(fs.readFileSync(paths[key], "utf8"));
  for (const p of data.players) {
    const eintrag = src.spieler[`${p.name}|${p.division}`];
    if (!eintrag) {
      // passport-status.json ist die einzige Wahrheit: Wer dort nicht steht,
      // hat hier auch keinen Status - sonst bliebe ein zurueckgezogener oder
      // versehentlich gesetzter Eintrag unbemerkt in den Daten stehen.
      if (p.passport) entfernt++;
      p.passport = null;
      continue;
    }
    p.passport = {
      status: eintrag.status,
      label: eintrag.label,
      note: eintrag.note,
      source: eintrag.source,
      // Nur bei "abstammung"/"pruefen" gesetzt: der konkrete Weg zum Pass,
      // damit auf der Seite nicht nur "moeglich" steht, sondern wie.
      route: eintrag.route ?? null,
    };
    gesetzt++;
    // Der Beleg gehoert als Quelle an den Eintrag, sonst steht die Aussage
    // auf der Seite ohne nachpruefbaren Link.
    if (key === "radar" && eintrag.source && !p.sources[eintrag.host]) {
      p.sources[eintrag.host] = eintrag.source;
      quellen++;
    }
    if (key === "talents" && eintrag.source && !p.source_urls[eintrag.host]) {
      p.source_urls[eintrag.host] = eintrag.source;
      p.sources.push(eintrag.host);
      quellen++;
    }
  }
  fs.writeFileSync(paths[key], JSON.stringify(data, null, 2) + "\n");
  console.log(`${name}: geschrieben`);
}
console.log(`Pass-Status gesetzt: ${gesetzt}, entfernt: ${entfernt}, Quellen ergaenzt: ${quellen}`);
