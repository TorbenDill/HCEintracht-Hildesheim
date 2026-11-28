// Sucht die offizielle Athletics-Domain einer Hochschule, damit
// crawl-roster.mjs und check-abstammung.mjs dort Kader und Spielerbios lesen
// koennen.
//
// Warum automatisch: Die Liste umfasst ueber 120 Hochschulen, und die Domains
// sind nicht ableitbar - Wabash liegt auf sports.wabash.edu, Grove City auf
// athletics.gcc.edu, Marian auf muknights.com, Grand View auf gvvikings.com.
// Von Hand waere das ein Nachmittag pro Saison.
//
// Weg, in dieser Reihenfolge:
//  1. Wikipedia-Artikel der Hochschule holen, daraus den Namen des
//     Sportprogramms ("Grand View Vikings") und die .edu-Domain lesen.
//  2. Im Artikel des Sportprogramms stehen die externen Links, der erste ist
//     in aller Regel die Athletics-Seite.
//  3. Faellt das aus: athletics.<edu> und sports.<edu> probieren.
//
// Kein Treffer wird geglaubt: Ein Host zaehlt erst, wenn dort eine
// Football-Kaderseite mit rp_id-Profilen liegt - genau die brauchen wir.
//
// Aufruf: node find-hosts.mjs             alle noch fehlenden Hochschulen
//         node find-hosts.mjs "Hanover"   nur diese
import fs from "node:fs";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
// Wikimedia erwartet einen sprechenden Clientnamen und antwortet auf einen
// reinen Browser-String mit HTML statt JSON.
const WIKI_UA = "EuropeRadarBot/1.0 (Scouting-Datenpflege)";

// Eine Anfrage nach der anderen, mit Abstand: Wikipedia antwortet auf
// Stossverkehr mit HTTP 429.
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

const quelle = fs.readFileSync(new URL("crawl-roster.mjs", import.meta.url), "utf8");
const bekannt = new Set(
  [...quelle.matchAll(/^\s+"?([^":\n]+)"?:\s*"([a-z0-9.-]+)",/gm)].map((m) => m[1].replace(/"/g, "")),
);

const radar = JSON.parse(
  fs.readFileSync(new URL("../../data/europe-radar.json", import.meta.url), "utf8"),
).players;

const nur = process.argv[2];
const colleges = [...new Set(radar.map((p) => p.college))]
  .filter((c) => (nur ? c === nur : !bekannt.has(c)))
  .sort();

// Klammerzusaetze der Auswahlteams ("Carroll (Wis.)") stoeren die Suche.
const suchname = (c) => c.replace(/\s*\([^)]*\)/g, "").trim();

async function wikiJson(params) {
  const url = `https://en.wikipedia.org/w/api.php?format=json&${params}`;
  // Wikipedia drosselt schnelle Folgeabfragen mit HTTP 429. Eine kurze Pause
  // und ein zweiter Versuch sind billiger als ein abgebrochener Durchlauf
  // ueber 88 Hochschulen.
  await warte(1500);
  for (let versuch = 1; ; versuch++) {
    const res = await fetch(url, { headers: { "user-agent": WIKI_UA } });
    if (res.ok) return res.json();
    if (res.status !== 429 || versuch > 3) throw new Error(`Wikipedia HTTP ${res.status}`);
    await new Promise((r) => setTimeout(r, 2000 * versuch));
  }
}

async function suche(begriff) {
  const json = await wikiJson(
    `action=query&list=search&srlimit=3&srsearch=${encodeURIComponent(begriff)}`,
  );
  return (json.query?.search ?? []).map((s) => s.title);
}

async function wikitext(titel) {
  // redirects=1: "Adrian Bulldogs" ist eine Weiterleitung, ohne das Flag kommt
  // nur die 38 Zeichen lange Weiterleitungsseite zurueck.
  const json = await wikiJson(
    `action=parse&prop=wikitext&redirects=1&page=${encodeURIComponent(titel)}`,
  );
  return json.parse?.wikitext?.["*"] ?? "";
}

const RAUS =
  /wikipedia|wikimedia|facebook|twitter|instagram|youtube|ncaa\.(com|org)|naia\.org|espn\.com|web\.archive|archive\.org|doi\.org|google\.|books\.|cstv\.com|sidearmsports|nytimes|usnews/i;

const hosts = (text) => [
  ...new Set(
    [...text.matchAll(/https?:\/\/(?:www\.)?([a-z0-9.-]+\.[a-z]{2,})/gi)]
      .map((m) => m[1].toLowerCase())
      .filter((h) => !RAUS.test(h)),
  ),
];

// Ein Host zaehlt erst, wenn dort wirklich ein Football-Kader liegt.
async function taugt(host) {
  for (const season of ["2026", "2025"]) {
    try {
      const res = await fetch(`https://${host}/sports/football/roster/${season}`, {
        headers: { "user-agent": UA },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) continue;
      const html = await res.text();
      if (html.includes("rp_id=")) return season;
    } catch {
      /* naechste Saison bzw. naechster Host */
    }
  }
  return null;
}

async function ersterTauglicher(kandidaten, max = 8) {
  for (const host of kandidaten.slice(0, max)) {
    const season = await taugt(host);
    if (season) return { host, season };
  }
  return null;
}

const gefunden = {};
const offen = [];

for (const college of colleges) {
  let treffer = null;
  try {
    // Ohne den Zusatz landet die Suche bei der Stadt statt beim College
    // ("Hanover" -> Hannover).
    const titel = (await suche(`${suchname(college)} college athletics`))[0];
    if (titel) {
      const text = await wikitext(titel);

      // 1. Artikel des Sportprogramms: im Hochschulartikel steht er als
      //    verlinkter Spitzname ("[[Grand View Vikings]]").
      const nick = /\|\s*(?:athletics_nickname|sports_nickname|nickname)\s*=\s*\[\[([^\]|]+)/i.exec(text);
      if (nick) {
        const programm = await wikitext(nick[1].trim());
        if (programm.length > 200) treffer = await ersterTauglicher(hosts(programm));
      }

      // 2. Die Hochschulseite selbst nennt oft athletics.<edu>.
      if (!treffer) {
        const edu = hosts(text).find((h) => h.endsWith(".edu"));
        if (edu) treffer = await ersterTauglicher([`athletics.${edu}`, `sports.${edu}`, `go${edu.split(".")[0]}.com`], 3);
      }

      // 3. Zuletzt die uebrigen Links des Hochschulartikels.
      if (!treffer) treffer = await ersterTauglicher(hosts(text), 5);
    }
  } catch (e) {
    console.log(`${college.padEnd(28)} Fehler: ${e.message}`);
  }

  if (treffer) {
    gefunden[college] = treffer.host;
    console.log(`${college.padEnd(28)} ${treffer.host.padEnd(32)} (Kader ${treffer.season})`);
  } else {
    offen.push(college);
    console.log(`${college.padEnd(28)} – nicht gefunden`);
  }
}

fs.writeFileSync(new URL("hosts-found.json", import.meta.url), JSON.stringify(gefunden, null, 2));
console.log(`\nGefunden: ${Object.keys(gefunden).length} von ${colleges.length}`);
if (offen.length) console.log(`Offen: ${offen.join(", ")}`);
console.log("\nZum Eintragen in HOSTS in crawl-roster.mjs:");
for (const [c, h] of Object.entries(gefunden)) console.log(`  ${JSON.stringify(c)}: ${JSON.stringify(h)},`);
