#!/usr/bin/env node
/**
 * Datenprüfung über alle Spielerprofile und die abgeleiteten Dateien.
 * Liest nur, ändert nichts, braucht kein Netz und keine Abhängigkeiten.
 *
 *   node scripts/datenpruefung/pruefe-daten.mjs               Zusammenfassung
 *   node scripts/datenpruefung/pruefe-daten.mjs --alle        jede Meldung einzeln
 *   node scripts/datenpruefung/pruefe-daten.mjs --md datei.md Liste für die Redaktion
 *   node scripts/datenpruefung/pruefe-daten.mjs --stand 2026-12-24
 *
 * FEHLER  = Dateien widersprechen sich oder eine Pflichtangabe fehlt (Exit-Code 1).
 * HINWEIS = von der Redaktion zu prüfen (Exit-Code 0). Das Skript entscheidet
 *           nie, welche von zwei abweichenden Angaben stimmt.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { abzug, pickListe, reihenfolgeFehler, veraltetSeit } from "../draft-order/reihenfolge.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lade = (f) => JSON.parse(readFileSync(path.join(ROOT, "data", f), "utf8"));
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
};

const spieler = lade("data.json");
const research = lade("research2027.json");
const min = lade("players-min.json");
const mock = lade("mockdraft.json");
const draftTeams = lade("draft-teams.json");
const nflTeams = lade("nfl-teams.json");
const mockMeta = lade("mock-meta.json");
const season = lade("season-2026.json");
const meta = lade("board-meta.json");
const fotos = lade("player-images.json");
const gone = lade("gone-players.json");

const HEUTE = arg("--stand") ?? new Date().toISOString().slice(0, 10);
const POSITIONEN = new Set(["QB", "RB", "WR", "TE", "OT", "IOL", "EDGE", "DT", "LB", "CB", "S", "K", "P", "LS"]);
const GEWICHT_TOLERANZ = 10; // lbs
const GROESSE_TOLERANZ = 1; // Zoll
const UPDATE_MAX_TAGE = 28;

// Identisch zu lib/slug.ts und scripts/build_2027.py.
const slugOf = (n) =>
  n.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .trim().replace(/\s+/g, "-").replace(/[.'’]/g, "");
const zoll = (h) => {
  const m = String(h ?? "").match(/^(\d)['-](\d{1,2})"?$/);
  return m ? Number(m[1]) * 12 + Number(m[2]) : null;
};
const tage = (von, bis) => Math.round((Date.parse(bis) - Date.parse(von)) / 864e5);
const istDatum = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "") && !Number.isNaN(Date.parse(d));

const meldungen = [];
const melde = (stufe, pruefung, wer, text) => meldungen.push({ stufe, pruefung, wer, text });
const fehler = (...a) => melde("FEHLER", ...a);
const hinweis = (...a) => melde("HINWEIS", ...a);

const bySlug = new Map();
for (const p of spieler) {
  const s = slugOf(p.name);
  if (bySlug.has(s)) fehler("Doppelter Spieler", p.name, `Slug ${s} mehrfach`);
  bySlug.set(s, p);
}

// ---------- Einzelprofil ----------
for (const p of spieler) {
  const s = slugOf(p.name);

  for (const f of ["name", "position", "college", "height", "weight", "class_year", "projection", "scouting_report_de", "kurzprofil"])
    if (!p[f]) fehler("Pflichtfeld fehlt", p.name, f);
  if (!POSITIONEN.has(p.position)) fehler("Unbekannte Position", p.name, String(p.position));

  const h = zoll(p.height);
  if (p.height && (h == null || h < 66 || h > 82)) fehler("Größe unplausibel", p.name, p.height);
  const w = /^\d{3} lbs$/.test(p.weight) ? parseInt(p.weight, 10) : null;
  if (p.weight && (w == null || w < 155 || w > 400)) fehler("Gewicht unplausibel", p.name, p.weight);

  // Quellen
  const src = p.sources ?? [];
  if (src.length < 2) fehler("Zu wenige Quellen", p.name, `${src.length}`);
  else if (src.length < 3) hinweis("Nur zwei Quellen", p.name, src.join(", "));
  if (p.quellen_anzahl !== src.length) fehler("Quellenzahl falsch", p.name, `${p.quellen_anzahl} statt ${src.length}`);
  if (new Set(src).size !== src.length) fehler("Quelle doppelt gezählt", p.name, src.filter((x, i) => src.indexOf(x) !== i).join(", "));
  for (const [dom, url] of Object.entries(p.source_urls ?? {})) {
    if (!src.includes(dom)) fehler("Quell-Link ohne Quelle", p.name, dom);
    let host = "";
    try {
      host = new URL(url).hostname.replace(/^www\./, "");
    } catch {
      fehler("Quell-Link ungültig", p.name, String(url));
      continue;
    }
    const basis = dom.replace(/^www\./, "").split("/")[0];
    if (host !== basis && !host.endsWith(`.${basis}`) && !basis.endsWith(`.${host}`))
      hinweis("Quell-Link zeigt auf andere Domain", p.name, `${dom} → ${host}`);
  }
  if (!Object.keys(p.source_urls ?? {}).length) hinweis("Kein direkter Quell-Link", p.name, src.join(", "));

  // Aktuelle Lage
  if (p.update_de) {
    if (!istDatum(p.update_stand)) fehler("Meldung ohne Datum", p.name, String(p.update_stand));
    else if (p.update_stand > HEUTE) fehler("Meldung aus der Zukunft", p.name, p.update_stand);
    else if (tage(p.update_stand, HEUTE) > UPDATE_MAX_TAGE)
      hinweis(`Meldung älter als ${UPDATE_MAX_TAGE} Tage`, p.name, p.update_stand);
    if (!Object.keys(p.update_sources ?? {}).length) hinweis("Meldung ohne Quelle", p.name, p.update_stand ?? "");
  } else hinweis("Keine aktuelle Meldung", p.name, "update_de leer");

  // Abgleich mit dem Kader 2026 (cfbstats.com)
  const e = season.board[s] ?? season.extra?.[s];
  if (!e) hinweis("Nicht im Statistikabgleich", p.name, p.college);
  else {
    const eh = zoll(e.ht);
    if (h && eh && Math.abs(h - eh) > GROESSE_TOLERANZ) hinweis("Größe weicht vom Kader ab", p.name, `Profil ${p.height}, Kader ${e.ht}`);
    if (w && Number(e.wt) && Math.abs(w - Number(e.wt)) > GEWICHT_TOLERANZ)
      hinweis("Gewicht weicht vom Kader ab", p.name, `Profil ${w}, Kader ${e.wt} lbs`);
    const jahr = { FR: /fresh/i, SO: /soph/i, JR: /junior/i, SR: /senior|grad|fifth|5th|6th/i }[String(e.yr).toUpperCase()];
    // „RS Junior“ und Kader „SR“ ist dieselbe Aussage: Kader zählen Studienjahre.
    const rsStufe = { SO: /fresh/i, JR: /soph/i, SR: /junior/i }[String(e.yr).toUpperCase()];
    const nurRedshirt = /^(rs|redshirt)\b/i.test(p.class_year ?? "") && rsStufe?.test(p.class_year);
    if (jahr && p.class_year && !jahr.test(p.class_year) && !nurRedshirt) hinweis("Jahrgang weicht vom Kader ab", p.name, `Profil ${p.class_year}, Kader ${e.yr}`);
    if (!e.stats && !["OT", "IOL"].includes(p.position)) hinweis("Keine Saisonzahlen", p.name, `${p.position}, ${p.college}`);
  }

  // Eigene Größen- und Gewichtsangaben im Fließtext
  for (const f of ["scouting_report_de", "kurzprofil", "forstner_statement"]) {
    const t = p[f] ?? "";
    for (const m of t.matchAll(/(\d{3})\s*(?:Pfund|lbs)\b/g)) {
      const v = Number(m[1]);
      const umfeld = t.slice(Math.max(0, m.index - 45), m.index + m[0].length + 30);
      // Kraftwerte und frühere/fremde Gewichte sind keine Widersprüche.
      if (/bank|bench|kniebeuge|squat|clean|wiederholung|gegner|gestemmt|drück|von \d{3} auf/i.test(umfeld)) continue;
      if (w && v >= 160 && Math.abs(v - w) > GEWICHT_TOLERANZ && Math.abs(v - w) < 60 && !t.includes(String(w)))
        hinweis("Gewicht im Text weicht ab", p.name, `${f}: ${v} statt ${w} lbs`);
    }
  }
  const alles = [p.scouting_report_de, p.kurzprofil, p.update_de, p.forstner_statement].join(" ");
  const falsch = alles.match(/\b(Torschütze\w*|Anpfiff|Abpfiff|Halbzeitpfiff|Mittelstürmer)\b/);
  if (falsch) hinweis("Fußballwort im Text", p.name, falsch[0]);
  if (/Stand vor der College-Saison 2026/.test(alles)) hinweis("Automatischer Platzhalter-Report", p.name, "report_de fehlt in research2027.json");

  // Rang und Tier
  if (p.naechste_generation && p.ranking_overall != null) fehler("Nicht berechtigt, aber im Board", p.name, `Rang ${p.ranking_overall}`);
  if (!p.naechste_generation && p.ranking_overall == null) hinweis("2027 berechtigt, ohne Gesamtrang", p.name, p.projection ?? "");
  if (!p.naechste_generation && /Draft 20(2[89]|3\d)/.test(p.projection ?? "")) fehler("Prognose passt nicht zum Jahrgang", p.name, p.projection);

  // Foto: Urheber, Lizenz und Fundstelle sind Pflicht
  const f = fotos[s];
  if (f?.url) for (const k of ["license", "artist", "sourceUrl"]) if (!f[k]) fehler("Bildnachweis unvollständig", p.name, k);
  if (f?.url && /\b(NC|ND)\b/.test(f.license ?? "")) fehler("Bildlizenz nicht nutzbar", p.name, f.license);
}
for (const s of Object.keys(fotos)) if (fotos[s]?.url && !bySlug.has(s)) hinweis("Foto ohne Profil", s, "player-images.json");

// ---------- Big Board und Positionsrankings ----------
const board = spieler.filter((p) => p.ranking_overall != null).sort((a, b) => a.ranking_overall - b.ranking_overall);
board.forEach((p, i) => {
  if (p.ranking_overall !== i + 1) fehler("Gesamtrang nicht lückenlos", p.name, `Rang ${p.ranking_overall}, erwartet ${i + 1}`);
});
for (const pos of new Set(board.map((p) => p.position))) {
  const r = board.filter((p) => p.position === pos);
  const gesehen = new Map();
  r.forEach((p, i) => {
    if (gesehen.has(p.ranking_pos)) fehler("Positionsrang doppelt", p.name, `${pos} ${p.ranking_pos} auch ${gesehen.get(p.ranking_pos)}`);
    gesehen.set(p.ranking_pos, p.name);
    if (p.ranking_pos !== i + 1) fehler("Positionsrang widerspricht Big Board", p.name, `${pos} ${p.ranking_pos}, nach Board ${i + 1}`);
  });
}

// ---------- Abgeleitete Dateien ----------
const feld = { position: "position", college: "college", projection: "projection", ranking_overall: "ranking_overall", name: "name" };
for (const [s, p] of bySlug) {
  if (!min[s]) { fehler("Fehlt in players-min.json", p.name, s); continue; }
  for (const f of Object.keys(feld)) if ((min[s][f] ?? null) !== (p[f] ?? null)) fehler("players-min.json veraltet", p.name, `${f}: ${min[s][f]} / ${p[f]}`);
}
for (const s of Object.keys(min)) if (!bySlug.has(s)) fehler("Zu viel in players-min.json", s, "kein Profil");
for (const s of gone) if (bySlug.has(s)) fehler("Aktives Profil liefert 410", s, "gone-players.json");
for (const r of research.players) {
  const p = bySlug.get(slugOf(r.name));
  if (!p) { fehler("Fehlt im Board trotz Eintrag", r.name, "research2027.json"); continue; }
  for (const [a, b] of [["position", "position"], ["school", "college"], ["height", "height"], ["weight", "weight"], ["overall_rank", "ranking_overall"], ["class_year", "class_year"]])
    if ((r[a] || null) !== (p[b] || null)) fehler("data.json nicht neu gebaut", r.name, `${a}: ${r[a]} / ${p[b]}`);
}

// ---------- Mock Draft ----------
if (mock.length !== 32) fehler("Mock Draft unvollständig", "Mock Draft", `${mock.length} Picks`);
if (JSON.stringify(mock) !== JSON.stringify(research.mockdraft)) fehler("mockdraft.json nicht neu gebaut", "Mock Draft", "weicht von research2027.json ab");
if (!istDatum(mockMeta.stand) || !istDatum(mockMeta.reihenfolgeStand)) fehler("Mock Draft ohne Datum", "mock-meta.json", `${mockMeta.stand} / ${mockMeta.reihenfolgeStand}`);
const gezogen = new Map();
mock.forEach((m, i) => {
  const wer = `Pick ${m.pick}`;
  if (m.pick !== i + 1) fehler("Pick-Reihenfolge", wer, `an Stelle ${i + 1}`);
  const p = bySlug.get(slugOf(m.player));
  if (gezogen.has(m.player)) fehler("Spieler doppelt gezogen", wer, `${m.player} auch Pick ${gezogen.get(m.player)}`);
  gezogen.set(m.player, m.pick);
  if (!(m.stuetzen >= 1 && m.stuetzen <= m.mocks && m.mocks === mockMeta.quellen.length))
    fehler("Zahl der Mocks unstimmig", wer, `${m.stuetzen} von ${m.mocks}, Quellen ${mockMeta.quellen.length}`);
  if (!p) fehler("Mock-Spieler ohne Profil", wer, m.player);
  else {
    if (p.position !== m.position) fehler("Position in Mock und Profil verschieden", wer, `${m.player}: ${m.position} / ${p.position}`);
    if (p.college !== m.college) fehler("College in Mock und Profil verschieden", wer, `${m.player}: ${m.college} / ${p.college}`);
    if (p.naechste_generation) fehler("Mock-Spieler geht nicht in den Draft 2027", wer, `${m.player}: ${p.projection}`);
    else if (p.ranking_overall > 64) hinweis("Mock Runde 1, Board hinter 64", wer, `${m.player}, Rang ${p.ranking_overall}`);
  }
});

// ---------- Draft-Reihenfolge (Quelle: nfl-teams.json) ----------
for (const f of reihenfolgeFehler(nflTeams.teams)) fehler("Draft-Reihenfolge widersprüchlich", "nfl-teams.json", f);
if (JSON.stringify(draftTeams) !== JSON.stringify(abzug(nflTeams.teams)))
  fehler("draft-teams.json passt nicht zu nfl-teams.json", "Abzug", "npm run data:order ausführen");
const anders = pickListe(nflTeams.teams).filter((e) => mock[e.pick - 1]?.teamAbbr !== e.team.teamAbbr);
if (anders.length) {
  // Ein Mock auf älterer Reihenfolge ist erlaubt; die Seiten kennzeichnen ihn dann.
  if (mockMeta.reihenfolgeStand < nflTeams.stand)
    hinweis("Mock Draft beruht auf älterer Reihenfolge", "Mock Draft", `Mock nach Reihenfolge vom ${mockMeta.reihenfolgeStand}, jetzt ${nflTeams.stand}, ${anders.length} Picks bei anderem Team`);
  else for (const e of anders) fehler("Reihenfolge und Mock verschieden", `Pick ${e.pick}`, `${e.team.teamAbbr} / ${mock[e.pick - 1]?.teamAbbr}; der Mock soll auf dieser Reihenfolge beruhen`);
}
for (const p of board.slice(0, 20)) if (!gezogen.has(p.name)) hinweis("Top 20 im Board, nicht im Mock", p.name, `Rang ${p.ranking_overall}`);
const alter = veraltetSeit(nflTeams.stand, HEUTE);
if (alter) hinweis("Draft-Reihenfolge veraltet", "Mock Draft, Simulator, Teams", `Stand ${nflTeams.stand}, ${alter} Tage alt, siehe scripts/draft-order/ANLEITUNG.md`);
if (tage(meta.updated, HEUTE) > 10) hinweis("Board-Stand veraltet", "board-meta.json", meta.updated);
if (tage(meta.consensus.stand, HEUTE) > 14) hinweis("Consensus-Stand veraltet", "board-meta.json", meta.consensus.stand);

// Dieselbe Klasse in mehreren Schreibweisen (Filter und Texte wirken uneinheitlich)
const klassen = new Map();
for (const p of spieler) {
  const c = p.class_year ?? "";
  const norm = c.toLowerCase().replace(/redshirt/g, "rs").replace(/5th|fifth/g, "5").replace(/[()-]/g, " ").replace(/\s+/g, " ").trim();
  const m = klassen.get(norm) ?? klassen.set(norm, new Map()).get(norm);
  m.set(c, (m.get(c) ?? 0) + 1);
}
for (const m of klassen.values())
  if (m.size > 1) hinweis("Klasse uneinheitlich geschrieben", [...m.keys()][0], [...m].map(([c, n]) => `„${c}“ ${n}×`).join(", "));

// ---------- Ausgabe ----------
const gruppen = new Map();
for (const m of meldungen) {
  const k = `${m.stufe}|${m.pruefung}`;
  (gruppen.get(k) ?? gruppen.set(k, []).get(k)).push(m);
}
const sortiert = [...gruppen].sort((a, b) => a[0].localeCompare(b[0]) || b[1].length - a[1].length);
const nF = meldungen.filter((m) => m.stufe === "FEHLER").length;
console.log(`Datenprüfung ${HEUTE}: ${spieler.length} Profile, ${board.length} im Big Board, ${mock.length} Mock-Picks`);
console.log(`Statistikstand ${season.meta.through}, Board-Stand ${meta.updated}, Draft-Reihenfolge ${nflTeams.stand}\n`);
for (const [k, ms] of sortiert) {
  const [stufe, pruefung] = k.split("|");
  console.log(`${stufe.padEnd(8)}${String(ms.length).padStart(4)}  ${pruefung}`);
  const zeigen = stufe === "FEHLER" || process.argv.includes("--alle") ? ms : [];
  for (const m of zeigen) console.log(`              ${m.wer}: ${m.text}`);
}
console.log(`\n${nF} Fehler, ${meldungen.length - nF} Hinweise`);

const md = arg("--md");
if (md) {
  const z = [`# Datenprüfung nfldraft-scouting.de, ${HEUTE}`, "", `${spieler.length} Profile, ${nF} Fehler, ${meldungen.length - nF} Hinweise.`, ""];
  for (const [k, ms] of sortiert) {
    z.push(`## ${k.replace("|", ": ")} (${ms.length})`, "", ...ms.map((m) => `- ${m.wer}: ${m.text}`), "");
  }
  writeFileSync(md, z.join("\n"), "utf8");
}
process.exitCode = nF ? 1 : 0;
