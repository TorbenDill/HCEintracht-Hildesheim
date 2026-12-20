// Sucht Europaeer in den Kadern der hinterlegten Hochschulen.
//
// Warum: check-passport.mjs prueft nur Spieler, die schon im Radar stehen - und
// dorthin kommt man ueber All-America-Teams und Statistikfuehrer. Ein deutscher
// Defensive End mit 5,5 Sacks in der Division III taucht dort nie auf, ist fuer
// einen GFL-Klub aber womoeglich mehr wert als ein weiterer US-Receiver, weil
// er nach § 68 BSO keinen der A-Plaetze belegt. Der erste Lauf am 20.12.2026
// las 123 Kader und fand unter anderem Pellikka, Acuna, Fjeldseth und Weber.
//
// Das Skript BEHAUPTET nichts: Ein Heimatort in Europa ist kein Pass. Es nennt
// Kandidaten; Ramstein etwa deutet auf ein US-Soldatenkind. Aufgenommen wird
// nur, wer Einsaetze und Zahlen hat und eine zweite Quelle.
//
// Aufruf: node check-europakader.mjs [saison] [--alle]
//   ohne --alle werden nur Abschlussjahrgaenge ausgegeben
import fs from "node:fs";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const saison = process.argv.find((a) => /^20\d\d$/.test(a)) ?? "2026";
const alle = process.argv.includes("--alle");

// HOSTS in crawl-roster.mjs ist die einzige Pflegestelle.
const quelle = fs.readFileSync(new URL("crawl-roster.mjs", import.meta.url), "utf8");
const block = quelle.slice(quelle.indexOf("const HOSTS"), quelle.indexOf("};"));
const hosts = new Map();
for (const m of block.matchAll(/^\s*"?([^"\n]+?)"?:\s*"([^"]+)",/gm)) hosts.set(m[2], m[1]);

const LAENDER =
  "Sweden|Germany|Austria|Switzerland|Liechtenstein|Norway|Denmark|Finland|Iceland|Netherlands|Belgium|Luxembourg|France|Italy|Spain|Portugal|Poland|Czech Republic|Czechia|Slovakia|Hungary|Slovenia|Croatia|Serbia|Romania|Bulgaria|Greece|Estonia|Latvia|Lithuania|Ireland|Northern Ireland|England|Scotland|Wales|United Kingdom|Great Britain|U\\.K\\.|UK|Ukraine|Israel|Turkey";
const landRe = new RegExp(`, (${LAENDER})(?![A-Za-z])`);
const ABSCHLUSS = /\b(Sr\.|Senior|Gr\.|Graduate|5th|Fifth)/;
const text = (s) =>
  s.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

const radar = JSON.parse(
  fs.readFileSync(new URL("../../data/europe-radar.json", import.meta.url), "utf8"),
).players.map((p) => p.name.toLowerCase());

const funde = [];
const ausfall = [];
const liste = [...hosts];
let i = 0;
async function arbeiter() {
  while (i < liste.length) {
    const [host, college] = liste[i++];
    try {
      const res = await fetch(`https://${host}/sports/football/roster/${saison}`, {
        headers: { "user-agent": UA },
        signal: AbortSignal.timeout(45000),
      });
      const html = await res.text();
      if (!res.ok || html.length < 5000) throw new Error(`HTTP ${res.status}`);
      const gesehen = new Set();
      const zeilen =
        html.match(/<li[^>]*class="[^"]*sidearm-roster-player[\s\S]*?<\/li>|<tr[\s\S]*?<\/tr>/g) ?? [];
      for (const z of zeilen) {
        const t = text(z);
        const land = landRe.exec(t)?.[1];
        const url = /href="([^"]*\/roster\/[^"]+\/\d+)"/.exec(z)?.[1];
        if (!land || !url || gesehen.has(url) || t.length > 900) continue;
        gesehen.add(url);
        if (!alle && !ABSCHLUSS.test(t)) continue;
        const slug = url.split("/").at(-2).replace(/-/g, " ");
        funde.push({ college, land, slug, t: t.slice(0, 150), url: `https://${host}${url}`, bekannt: radar.includes(slug) });
      }
    } catch (e) {
      ausfall.push(`${college} (${e.message})`);
    }
  }
}
await Promise.all(Array.from({ length: 6 }, arbeiter));

funde.sort((a, b) => a.land.localeCompare(b.land) || a.college.localeCompare(b.college));
console.log(`${liste.length - ausfall.length} Kader gelesen, ${funde.length} Kandidaten${alle ? "" : " im Abschlussjahr"}`);
for (const f of funde) console.log(`${f.bekannt ? "  " : "* "}${f.land.padEnd(16)}${f.college.padEnd(24)}${f.t}\n      ${f.url}`);
console.log("\n* = noch nicht im Radar. Heimatort ist kein Pass: Nationalteam, Fachpresse oder Rueckfrage noetig.");
if (ausfall.length) console.log(`Nicht lesbar: ${ausfall.join("; ")}`);
