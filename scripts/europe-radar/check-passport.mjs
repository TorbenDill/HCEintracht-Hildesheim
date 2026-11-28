// Sucht Spieler der Liste, die nach § 68 BSO KEINE A-Kennzeichnung brauchen -
// also Staatsbuerger eines EU-Staates oder eines mit der EU assoziierten
// europaeischen Staates (einschliesslich Grossbritannien, Israel, Russland).
//
// Warum das der wertvollste Treffer der ganzen Liste ist: § 69 BSO erlaubt je
// Mannschaft und Saison nur zehn Spielerpaesse mit "A", sechs davon pro
// Spielberichtsbogen und zwei gleichzeitig auf dem Feld. Ein Spieler mit
// europaeischem Pass bringt College-Produktion, ohne einen dieser Plaetze zu
// belegen - fuer einen GFL-Klub ist er damit praktisch doppelt so viel wert.
//
// Das Skript BEHAUPTET nichts. Es sammelt Indizien und nennt, was zu pruefen
// ist; eingetragen wird nur, was belegt ist, und zwar in passport-status.json.
//
// Drei Signale:
//  1. Europlayers-Profil: dort steht "Citizenship:" - die Angabe des Spielers
//     selbst auf einer Profi-Plattform.
//  2. Hometown aus den Auswahlteams bzw. den College-Kadern: endet sie nicht
//     auf einen US-Bundesstaat, ist der Spieler ein Kandidat.
//  3. Nationalmannschafts- oder Geburtsorthinweise in der Fachpresse - die
//     laufen ueber check-europe.mjs und die Recherche, nicht automatisch.
import fs from "node:fs";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const EU_EUROPA = new Set([
  // EU
  "Belgium", "Bulgaria", "Denmark", "Germany", "Estonia", "Finland", "France", "Greece",
  "Ireland", "Italy", "Croatia", "Latvia", "Lithuania", "Luxembourg", "Malta",
  "Netherlands", "Austria", "Poland", "Portugal", "Romania", "Sweden", "Slovakia",
  "Slovenia", "Spain", "Czech Republic", "Czechia", "Hungary", "Cyprus",
  // mit der EU assoziierte Staaten in Europa + die in § 68 ausdruecklich
  // genannten Faelle
  "Switzerland", "Norway", "Iceland", "Liechtenstein", "United Kingdom",
  "Great Britain", "England", "Scotland", "Wales", "Northern Ireland",
  "Israel", "Russia", "Serbia", "Albania", "North Macedonia", "Montenegro",
  "Bosnia and Herzegovina", "Moldova", "Georgia", "Ukraine", "Turkey",
]);

const US_STAATEN = new Set([
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada",
  "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina",
  "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island",
  "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
  "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
  "District of Columbia",
]);
// Abkuerzungen, wie die Agenturlisten sie schreiben ("Manheim, Pa").
const US_KURZ = new Set([
  "Ala", "Ariz", "Ark", "Calif", "Colo", "Conn", "Del", "Fla", "Ga", "Ill", "Ind",
  "Kan", "Ky", "La", "Md", "Mass", "Mich", "Minn", "Miss", "Mo", "Mont", "Neb",
  "Nev", "Okla", "Ore", "Pa", "Tenn", "Tex", "Va", "Vt", "Wash", "Wis", "Wyo",
  "N.C", "S.C", "N.D", "S.D", "N.Y", "N.J", "N.H", "N.M", "W.Va", "R.I", "D.C",
  "Ohio", "Iowa", "Utah", "Idaho", "Maine", "Alaska", "Hawaii",
]);

const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const radar = read("../../data/europe-radar.json").players;
const talents = read("../../data/europe-talents.json").players;
const bekannt = read("passport-status.json").spieler;

// 1) Europlayers-Staatsangehoerigkeit
console.log("— Europlayers: Staatsangehoerigkeit —");
for (const p of radar.filter((x) => x.europlayers_url)) {
  let cit = "nicht lesbar";
  try {
    const html = await (await fetch(p.europlayers_url, { headers: { "user-agent": UA } })).text();
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    const m = /Citizenship:\s*([^:]+?)\s+Current location/.exec(text);
    if (m) cit = m[1].trim();
  } catch (e) {
    cit = `Abruf fehlgeschlagen (${e.message})`;
  }
  const eu = EU_EUROPA.has(cit);
  console.log(`  ${p.name.padEnd(22)} ${cit.padEnd(22)} ${eu ? "KEINE A-Kennzeichnung" : "A-Kennzeichnung"}`);
}

// 2) Hometown ausserhalb der USA
const land = (h) => (h ? h.split(",").pop().trim().replace(/\.$/, "") : null);
const verdacht = radar.filter((p) => {
  const l = land(p.hometown);
  return l && !US_STAATEN.has(l) && !US_KURZ.has(l) && p.hometown.includes(",");
});
console.log(`\n— Hometown nicht in einem US-Bundesstaat (${verdacht.length}) —`);
for (const p of verdacht) {
  const l = land(p.hometown);
  console.log(
    `  ${p.name.padEnd(22)} ${p.hometown.padEnd(28)} ${EU_EUROPA.has(l) ? "EUROPA -> pruefen" : "unklar"}`,
  );
}

// 3) Bestand
const eingetragen = Object.entries(bekannt);
console.log(`\n— Bereits belegt eingetragen (${eingetragen.length}) —`);
for (const [k, v] of eingetragen) console.log(`  ${k.padEnd(40)} ${v.status}`);
const offen = radar.length + talents.length - eingetragen.length;
console.log(
  `\nOhne belegten Pass-Status: ${offen} Eintraege. Das ist kein Mangel der Seite, sondern` +
    " der Stand der Belege - behauptet wird nur, was eine Quelle hergibt.",
);
