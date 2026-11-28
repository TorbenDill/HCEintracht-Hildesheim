// Holt die Saisonzahlen eines Spielers aus der offiziellen Statistikseite
// seines Colleges.
//
// Warum: Ein Teil der Liste stand nur mit "wurde ins All-America-Team gewaehlt"
// da. Fuer einen europaeischen Klub ist das zu wenig - er will wissen, was der
// Spieler produziert hat. Die Auswahlteams von AP und AFCA liefern diese Zahlen
// nicht mit, die Statistikseite der Hochschule schon.
//
// Die Sidearm-Statistiktabellen markieren jede Zelle mit data-label ("Solo",
// "TFL", "SACK", "INT"), deshalb laesst sich die Zeile eines Spielers zuverlaessig
// auslesen, ohne die Spaltenreihenfolge zu kennen - die ist je Hochschule anders.
//
// Aufruf: node crawl-stats.mjs <host> <saison> "<Nachname, Vorname>"
//   node crawl-stats.mjs umwbulldogs.com 2025 "Walker, Tyler"
// Ohne Argumente laeuft die in AUFTRAEGE hinterlegte Liste.
import fs from "node:fs";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

// Spieler, deren Report ohne Zahlen auskam. Nachname, Vorname - so schreiben
// die Tabellen die Namen.
const AUFTRAEGE = [
  { name: "Logan Carrington", host: "muknights.com", season: "2025", zeile: "Carrington, Logan" },
  { name: "Reece Byerly", host: "muknights.com", season: "2025", zeile: "Byerly, Reece" },
  { name: "Trystin Voss", host: "nwcraiders.com", season: "2025", zeile: "Voss, Trystin" },
  { name: "Tyler Walker", host: "umwbulldogs.com", season: "2025", zeile: "Walker, Tyler" },
  { name: "Vincie Solano", host: "iwuwildcats.com", season: "2025", zeile: "Solano, Vincie" },
  // Siena Heights (A.J. Knox, Clarke Hamilton) liefert auf die Statistikseite
  // einen 403 an Skripte. Diese beiden brauchen eine andere Quelle.
];

async function seite(host, season) {
  const res = await fetch(`https://${host}/sports/football/stats/${season}`, {
    headers: { "user-agent": UA },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// Alle Tabellenzeilen, in denen der Name steht - ein Spieler taucht in mehreren
// Tabellen auf (Defense, Return, Special Teams).
function zeilen(html, zeile) {
  const out = [];
  let pos = 0;
  for (;;) {
    const i = html.indexOf(zeile, pos);
    if (i < 0) break;
    pos = i + zeile.length;
    const start = html.lastIndexOf("<tr", i);
    const end = html.indexOf("</tr>", i);
    if (start < 0 || end < 0) continue;
    const row = html.slice(start, end);
    const werte = {};
    for (const m of row.matchAll(/data-label="([^"]+)"[^>]*>\s*([^<]*)</g)) {
      werte[m[1].trim()] = m[2].trim();
    }
    if (Object.keys(werte).length) out.push(werte);
  }
  return out;
}

const args = process.argv.slice(2);
const liste =
  args.length === 3
    ? [{ name: args[2], host: args[0], season: args[1], zeile: args[2] }]
    : AUFTRAEGE;

const ergebnis = {};
for (const a of liste) {
  try {
    const html = await seite(a.host, a.season);
    const rows = zeilen(html, a.zeile);
    ergebnis[a.name] = { host: a.host, season: a.season, rows };
    console.log(`=== ${a.name} (${a.host}, ${a.season}) – ${rows.length} Tabellenzeile(n)`);
    for (const r of rows) {
      const kurz = Object.entries(r)
        .filter(([, v]) => v && v !== "0" && v !== "-")
        .map(([k, v]) => `${k} ${v}`)
        .join(", ");
      console.log(`    ${kurz || "(nur Nullwerte)"}`);
    }
  } catch (e) {
    ergebnis[a.name] = { host: a.host, season: a.season, error: e.message };
    console.log(`=== ${a.name} (${a.host}) FEHLER: ${e.message}`);
  }
}
fs.writeFileSync(new URL("stats-found.json", import.meta.url), JSON.stringify(ergebnis, null, 2));
