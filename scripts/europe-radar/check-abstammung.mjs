// Sucht in den College-Bios nach Hinweisen auf einen europaeischen Pass oder
// auf einen schnellen Weg dorthin.
//
// Hintergrund: Nach § 68 BSO braucht keine "A"-Kennzeichnung, wer Staatsbuerger
// eines EU-Staates oder eines mit der EU assoziierten europaeischen Staates
// ist. Entscheidend ist der Pass, nicht die Herkunft - aber mehrere
// europaeische Staaten geben ihn ueber die Abstammung heraus, teils bis zur
// Grosselterngeneration. Ein Spieler mit irischer Grossmutter kann also binnen
// eines Jahres EU-Buerger sein, ohne je in Europa gelebt zu haben.
//
// Das Skript BEHAUPTET nichts. Es liest die offiziellen Spielerbios und meldet
// Saetze, die einen Hinweis enthalten. Bewertet wird von Hand, eingetragen
// wird in passport-status.json.
//
// WICHTIG, damit daraus keine Falschaussage wird:
//  - Ein Nachname ist kein Hinweis. Es wird ausschliesslich Text gelesen, den
//    die Hochschule selbst veroeffentlicht hat.
//  - Ein Geburtsort in Europa ist KEIN Pass. Kinder von US-Soldaten kommen
//    haeufig in Deutschland oder Italien zur Welt; beide Staaten kennen kein
//    Geburtsortsrecht fuer Kinder auslaendischer Eltern. Solche Funde sind ein
//    Grund fuer eine Rueckfrage, nicht fuer eine Markierung.
//  - Umgekehrt ist Irland (Geburt vor 2005) und Grossbritannien (Geburt vor
//    1983) sehr wohl ein Geburtsortsrecht - da lohnt die Pruefung wirklich.
//
// Aufruf: node check-abstammung.mjs            alle erreichbaren Spieler
//         node check-abstammung.mjs "Name"     nur dieser
import fs from "node:fs";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

// Die Host-Tabelle steht in crawl-roster.mjs und wird hier mitgelesen, damit
// es nur eine Pflegestelle gibt.
const rosterQuelle = fs.readFileSync(new URL("crawl-roster.mjs", import.meta.url), "utf8");
const HOSTS = Object.fromEntries(
  [...rosterQuelle.matchAll(/^\s+"?([^":\n]+)"?:\s*"([a-z0-9.-]+)",/gm)].map((m) => [
    m[1].replace(/"/g, ""),
    m[2],
  ]),
);

const LAENDER = [
  "Germany", "German", "Austria", "Austrian", "Switzerland", "Swiss", "Ireland", "Irish",
  "Italy", "Italian", "Poland", "Polish", "Hungary", "Hungarian", "Croatia", "Croatian",
  "Lithuania", "Lithuanian", "Latvia", "Latvian", "Estonia", "Estonian", "Slovakia", "Slovak",
  "Slovenia", "Slovenian", "Czech", "Netherlands", "Dutch", "Belgium", "Belgian",
  "Denmark", "Danish", "Sweden", "Swedish", "Norway", "Norwegian", "Finland", "Finnish",
  "Iceland", "Icelandic", "Spain", "Spanish", "Portugal", "Portuguese", "Greece", "Greek",
  "Romania", "Romanian", "Bulgaria", "Bulgarian", "France", "French", "Luxembourg",
  "Malta", "Maltese", "Cyprus", "Cypriot", "Serbia", "Serbian", "Ukraine", "Ukrainian",
  "England", "English", "Scotland", "Scottish", "Wales", "Welsh", "Britain", "British",
  "United Kingdom", "Israel", "Israeli", "Russia", "Russian", "Albania", "Albanian",
  "Kosovo", "Macedonia", "Macedonian", "Montenegro", "Bosnia", "Moldova",
  // "Georgia" bewusst nicht: Im Lauf vom 13.12.2026 war es in allen vier
  // Treffern der US-Bundesstaat (Hometown, Highschool), nie das Land.
];

// Formulierungen, die auf Pass, Abstammung oder Nationalmannschaft deuten.
const SIGNALE = [
  /dual citizen\w*/i,
  /citizenship/i,
  /passport/i,
  /born in ([A-Z][a-z]+(?:[ ,][A-Z][a-z]+)*)/,
  /native of ([A-Z][a-z]+(?:[ ,][A-Z][a-z]+)*)/i,
  /moved to the (?:U\.?S\.?|United States)/i,
  /grand(?:mother|father|parents?)/i,
  /represent(?:ed|s|ing) (?:the )?[A-Z][a-z]+/,
  /national team/i,
  /grew up in/i,
  /emigrat\w+/i,
  /heritage/i,
  /descent/i,
  // Jugendnationalmannschaften sind ein starker Hinweis: Wer fuer eine
  // europaeische U19 oder U21 gespielt hat, hat dafuer in aller Regel den Pass
  // gebraucht.
  /\bU-?(?:16|17|18|19|20|21)\b/,
  /youth national/i,
  /eligible (?:to play )?for/i,
  /born abroad/i,
  /second passport/i,
];

const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8")).players;
const radar = read("../../data/europe-radar.json");
const nur = process.argv[2];

async function get(url) {
  const res = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

const klartext = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;|&#8217;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/\s+/g, " ");

// Nur der Bio-Block zaehlt. Der erste Versuch las stattdessen den Text ab dem
// Namen des Spielers - und fing damit die Kaderauswahl der Seite mit ein, in
// der Mitspieler stehen. Ergebnis: "Israel" als angeblicher Laenderhinweis,
// obwohl dort nur ein Teamkollege namens Israel Bauer im Auswahlfeld stand.
// Sidearm klammert die Bio sauber ein, also wird genau diese Sektion gelesen.
//
// Lehre vom 13.12.2026: Die klassische Sidearm-Vorlage setzt den Block als
// <section id="sidearm-roster-player-bio">, nicht als class. Gesucht wurde nur
// nach class - auf diesen Seiten las das Skript deshalb ausschliesslich die
// Meta-Kurzfassung. Die vermeintlich "per JavaScript nachgeladenen" Bios
// standen in Wahrheit im HTML. Beide Schreibweisen werden jetzt erkannt, dazu
// die neue Vorlage (/sports/football/roster/<slug>/<id>), die den Text unter
// einer Ueberschrift "Biography" ausliefert.
function bioBlock(html) {
  for (const marke of ['id="sidearm-roster-player-bio"', 'class="sidearm-roster-player-bio']) {
    const start = html.indexOf(marke);
    if (start < 0) continue;
    const ende = html.indexOf("</section>", start);
    if (ende > start) {
      const t = klartext(html.slice(html.indexOf(">", start) + 1, ende)).trim();
      if (t.length > 40) return t;
    }
  }
  // Neue Vorlage: Text ab der Ueberschrift "Biography" bis zum naechsten
  // Seitenbaustein. Der Knopf "Go to player biography" der Kaderauswahl zaehlt
  // nicht (kleines b, davor "player").
  const voll = klartext(html);
  const m = /(?<!player )\bBiography\b/.exec(voll);
  if (m) {
    const rest = voll.slice(m.index + 9);
    const stop = rest.search(/Related Content|Related Headlines|Season Statistics|Career Statistics|Skip Ad/);
    const t = rest.slice(0, stop > 0 ? stop : 3000).trim();
    if (t.length > 40) return t;
  }
  // Fallback: die Kurzfassung im description-Meta. Sie ist kurz, aber sauber.
  const meta = /<meta name="description" content="([^"]*)"/i.exec(html);
  return meta ? klartext(meta[1]) : "";
}

async function spielerSeite(host, name) {
  for (const season of ["2026", "2025", "2024"]) {
    let roster;
    try {
      roster = await get(`https://${host}/sports/football/roster/${season}`);
    } catch {
      continue;
    }
    // Klassische Vorlage: roster.aspx?rp_id=…, neue Vorlage: /roster/<slug>/<id>.
    const re = /"name":"([^"]+)","gender":"M","url":"([^"]*(?:rp_id=\d+|\/sports\/football\/roster\/[a-z0-9-]+\/\d+))"/g;
    let m;
    while ((m = re.exec(roster))) {
      // Uneinheitliche Schreibweise in den Kadern ("Luke  Dehnicke ", "BJ").
      const norm = (s) => s.toLowerCase().replace(/[.'’]/g, "").replace(/\s+/g, " ").trim();
      const got = norm(m[1]);
      const want = norm(name);
      if (got === want || (got.startsWith(want) && /^(jr\.?|ii|iii|iv|sr\.?)$/.test(got.slice(want.length).trim()))) {
        return { url: m[2].startsWith("http") ? m[2] : `https://${host}${m[2]}`, season };
      }
    }
  }
  return null;
}

const zuPruefen = radar.filter((p) => (nur ? p.name === nur : HOSTS[p.college]));
console.log(
  `${zuPruefen.length} von ${radar.length} Spielern haben einen hinterlegten Athletics-Host.` +
    (nur ? "" : ` Fehlende Hochschulen: ${new Set(radar.filter((p) => !HOSTS[p.college]).map((p) => p.college)).size}`),
);

const funde = {};
let gelesen = 0, ohneSeite = 0, vollBio = 0;
for (const p of zuPruefen) {
  const host = HOSTS[p.college];
  let seite;
  try {
    seite = await spielerSeite(host, p.name);
  } catch {
    seite = null;
  }
  if (!seite) {
    ohneSeite++;
    continue;
  }
  let text;
  try {
    text = bioBlock(await get(seite.url));
  } catch {
    ohneSeite++;
    continue;
  }
  gelesen++;
  if (text.length > 300) vollBio++;

  const treffer = [];
  for (const re of SIGNALE) {
    const m = re.exec(text);
    if (!m) continue;
    const i = Math.max(0, m.index - 120);
    treffer.push({ muster: re.source.slice(0, 28), stelle: text.slice(i, m.index + 180).trim() });
  }
  // "Minor: Spanish" ist ein Studienfach, kein Hinweis auf einen Pass. Solche
  // Treffer fliegen raus, sonst erzeugt die Liste Arbeit statt Erkenntnis.
  const FACH = /(?:Major|Minor|Studies|Degree|Language)s?\s*:?\s*$/i;
  const laender = LAENDER.filter((l) => {
    const re = new RegExp(`\\b${l}\\b`, "g");
    let m;
    while ((m = re.exec(text))) {
      const davor = text.slice(Math.max(0, m.index - 25), m.index);
      // "New England" (Region, Hochschulen, Auswahlteams) ist kein England.
      if (l === "England" && /New\s*$/.test(davor)) continue;
      if (!FACH.test(davor)) return true;
    }
    return false;
  });

  // Dieselbe Bio beantwortet nebenbei eine zweite offene Frage: Die
  // Instagram-Spalte der Seite ist leer, weil Hudl und Europlayers keine
  // Accounts herausgeben. Die Hochschule tut es - im PERSONAL-Block ihrer
  // eigenen Bio, und damit belegt und eindeutig diesem Spieler zugeordnet.
  const ig = /Instagram[\s:–-]*@?([A-Za-z0-9._]{2,30})/.exec(text);
  const instagram = ig ? ig[1].replace(/\.$/, "") : null;

  if (!treffer.length && !laender.length && !instagram) continue;

  funde[p.name] = {
    college: p.college,
    url: seite.url,
    season: seite.season,
    laender,
    instagram,
    treffer,
  };
  console.log(`\n=== ${p.name} (${p.college}) ${seite.url}`);
  if (laender.length) console.log(`    Laender im Text: ${laender.join(", ")}`);
  if (instagram) console.log(`    Instagram laut College-Bio: @${instagram}`);
  for (const t of treffer.slice(0, 4)) console.log(`    [${t.muster}] …${t.stelle}…`);
}

fs.writeFileSync(new URL("bio-funde.json", import.meta.url), JSON.stringify(funde, null, 2));
const mitIg = Object.values(funde).filter((f) => f.instagram).length;
console.log(
  `\nBios gelesen: ${gelesen} (davon ${vollBio} mit ausfuehrlichem Text), ohne Spielerseite: ${ohneSeite}, mit Hinweis: ${Object.keys(funde).length}` +
    ` (davon ${mitIg} mit Instagram-Account im Bio-Text)`,
);
console.log(
  "Jeder Fund ist von Hand zu bewerten. Ein Geburtsort in Europa ist kein Pass;" +
    " eingetragen wird nur, was eine Quelle wirklich hergibt.",
);
