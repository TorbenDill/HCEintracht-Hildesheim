// Traegt die belegbaren Funde aus den College-Bios ein (check-abstammung.mjs).
//
// Bisher: Instagram-Accounts. Die Seite liess dieses Feld leer, weil weder
// Hudl noch Europlayers noch die Kaderseiten Accounts herausgeben - die
// ausfuehrliche Bio der Hochschule tut es aber, im PERSONAL-Block, unter dem
// Namen des Spielers. Das ist eine belegte Zuordnung und keine Ratesache:
// Quelle ist die Spielerseite des Colleges, die mit eingetragen wird.
//
// Abstammungshinweise werden hier NICHT automatisch uebernommen. Die gehoeren
// einzeln bewertet und von Hand nach passport-status.json - ein Laendername in
// einer Bio kann ein Studienfach, ein Mitspieler oder ein Gegner sein.
import fs from "node:fs";

const funde = JSON.parse(fs.readFileSync(new URL("bio-funde.json", import.meta.url), "utf8"));
const radarPath = new URL("../../data/europe-radar.json", import.meta.url);
const radar = JSON.parse(fs.readFileSync(radarPath, "utf8"));

const host = (url) => new URL(url).host.replace(/^www\./, "");

let gesetzt = 0, quellen = 0, uebersprungen = 0;
for (const [name, f] of Object.entries(funde)) {
  if (!f.instagram) continue;
  const eintrag = radar.players.find((p) => p.name === name && p.college === f.college);
  if (!eintrag) {
    uebersprungen++;
    continue;
  }
  if (eintrag.instagram === f.instagram) continue;
  eintrag.instagram = f.instagram;
  gesetzt++;
  // Ohne die Bio-URL stuende der Account ohne nachpruefbaren Beleg da.
  if (!eintrag.sources[host(f.url)]) {
    eintrag.sources[host(f.url)] = f.url;
    quellen++;
  }
  console.log(`${name.padEnd(22)} @${f.instagram.padEnd(24)} ${f.url}`);
}

fs.writeFileSync(radarPath, JSON.stringify(radar, null, 2) + "\n");
console.log(
  `\nInstagram gesetzt: ${gesetzt}, Quellen ergaenzt: ${quellen}` +
    (uebersprungen ? `, ohne Radar-Eintrag: ${uebersprungen}` : ""),
);
