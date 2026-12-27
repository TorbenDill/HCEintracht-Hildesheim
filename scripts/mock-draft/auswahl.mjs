// Spielerwahl des Mock Drafts aus gespeicherten Fakten (quellen.json).
// Aufruf: node scripts/mock-draft/auswahl.mjs            zeigt die Auswahl
//         node scripts/mock-draft/auswahl.mjs --schreiben 2026-12-27
// Regel und Ablauf: scripts/mock-draft/ANLEITUNG.md
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { pickListe } from "../draft-order/reihenfolge.mjs";

const mittel = (a) => a.reduce((x, y) => x + y, 0) / a.length;

/**
 * Geht die Picks 1 bis 32 der Reihe nach durch. Je Pick gewinnt unter den noch
 * freien Spielern, wen die meisten Mocks zu diesem Team schicken; bei Gleichstand
 * die niedrigere mittlere Position über alle Mocks, dann der bessere Rang im
 * eigenen Board. Hat ein Team noch n Picks, nimmt es aus seinen n
 * bestplatzierten Kandidaten zuerst den mit der niedrigsten mittleren Position.
 */
export function waehle({ quellen, ausgeschlossen = [] }, teams, spieler) {
  const profile = new Map(spieler.map((p) => [p.name, p]));
  const raus = new Set(ausgeschlossen.map((a) => a.player));
  const positionen = new Map();
  const nennungen = new Map();
  for (const q of quellen)
    for (const { pick, team, player } of q.picks) {
      positionen.set(player, [...(positionen.get(player) ?? []), pick]);
      const t = nennungen.get(team) ?? nennungen.set(team, new Map()).get(team);
      t.set(player, [...(t.get(player) ?? []), q.id]);
    }
  const pos = (n) => mittel(positionen.get(n));
  const rang = (n) => profile.get(n)?.ranking_overall ?? Infinity;
  const nachPosition = (a, b) => pos(a.player) - pos(b.player) || rang(a.player) - rang(b.player);
  const vergeben = new Set();
  const liste = pickListe(teams);

  return liste.map(({ pick, team, von }, i) => {
    const offen = liste.slice(i).filter((e) => e.team === team).length;
    const alle = [...(nennungen.get(team.teamAbbr) ?? [])]
      .map(([player, ids]) => ({ player, ids }))
      .sort((a, b) => b.ids.length - a.ids.length || nachPosition(a, b));
    const frei = alle.filter(({ player }) => {
      const p = profile.get(player);
      return p && !p.naechste_generation && !raus.has(player) && !vergeben.has(player);
    });
    const wahl = frei.slice(0, offen).sort(nachPosition)[0];
    if (!wahl) throw new Error(`Pick ${pick} (${team.teamAbbr}): keine Quelle nennt einen noch freien Spieler`);
    vergeben.add(wahl.player);
    return {
      pick, team, von, player: profile.get(wahl.player), stuetzen: wahl.ids, position: pos(wahl.player),
      andere: alle
        .filter((a) => a !== wahl)
        .map((a) => ({
          player: a.player,
          anzahl: a.ids.length,
          status: raus.has(a.player) ? "raus" : frei.includes(a) ? "frei" : vergeben.has(a.player) ? "vergeben" : "ohne Profil",
        })),
    };
  });
}

/**
 * Uneinigkeit der Quellen in einem Satz: wer für dieses Team mindestens ebenso
 * oft genannt wird wie die Wahl. Eigene weitere Picks des Teams zählen nicht,
 * vergebene Spieler erst ab zwei Nennungen.
 */
export function uneinig(eintrag, auswahl) {
  const eigene = new Set(auswahl.filter((a) => a.team === eintrag.team).map((a) => a.player.name));
  const nenne = (status, mindestens = 1) =>
    eintrag.andere
      .filter((a) => a.status === status && a.anzahl >= mindestens && a.anzahl >= eintrag.stuetzen.length && !eigene.has(a.player))
      .map((a) => `${a.player} (${a.anzahl})`)
      .join(", ");
  return [
    ["Ebenso oft genannt", nenne("frei")],
    ["Schon vergeben", nenne("vergeben", 2)],
    ["Bleibt am College", nenne("raus")],
  ]
    .filter(([, namen]) => namen)
    .map(([text, namen]) => `${text}: ${namen}.`)
    .join(" ");
}

const datei = (n) => new URL(`../../data/${n}`, import.meta.url);
const lade = (u) => JSON.parse(readFileSync(u, "utf8"));
const deutsch = (iso) => iso.split("-").reverse().join(".");

/** Mock-Einträge für die Website; bricht ab, wenn zu einer Wahl der Text fehlt. */
export function eintraege(auswahl, texte, anzahlMocks) {
  return auswahl.map((eintrag) => {
    const { pick, team, von, player, stuetzen } = eintrag;
    const hinweis = uneinig(eintrag, auswahl);
    const reason_de = texte[`${team.teamAbbr} | ${player.name}`];
    if (!reason_de) throw new Error(`Pick ${pick}: Begründung für „${team.teamAbbr} | ${player.name}“ fehlt in begruendungen.json`);
    return {
      pick, team: team.team, teamAbbr: team.teamAbbr,
      ...(von !== team && { viaTeam: von.team }),
      player: player.name, position: player.position, college: player.college,
      stuetzen: stuetzen.length, mocks: anzahlMocks, ...(hinweis && { uneinig: hinweis }), reason_de,
    };
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const fakten = lade(new URL("quellen.json", import.meta.url));
  const reihenfolge = lade(datei("nfl-teams.json"));
  const auswahl = waehle(fakten, reihenfolge.teams, lade(datei("data.json")));
  const n = fakten.quellen.length;
  for (const a of auswahl)
    console.log(
      `${String(a.pick).padStart(2)} ${a.team.teamAbbr.padEnd(3)} ${a.player.name.padEnd(22)} ${a.stuetzen.length}/${n}  ø ${a.position.toFixed(1).padStart(4)}  ` +
        `[${a.stuetzen.join(", ")}]  sonst: ${a.andere.map((x) => `${x.player} ${x.anzahl}`).join(", ")}`
    );
  const s = process.argv.indexOf("--schreiben");
  if (s > 0) {
    const stand = process.argv[s + 1];
    if (!/^\d{4}-\d\d-\d\d$/.test(stand ?? "")) throw new Error("Datum fehlt: --schreiben JJJJ-MM-TT");
    const mock = eintraege(auswahl, lade(new URL("begruendungen.json", import.meta.url)), n);
    const research = lade(datei("research2027.json"));
    research.mockdraft = mock;
    writeFileSync(datei("research2027.json"), JSON.stringify(research, null, 2) + "\n");
    writeFileSync(datei("mockdraft.json"), JSON.stringify(mock, null, 2));
    const meta = {
      stand,
      reihenfolgeStand: reihenfolge.stand,
      quellen: fakten.quellen.map(({ medium, autor, datum, url }) => ({ name: `${medium} – ${autor}, ${deutsch(datum)}`, datum, url })),
    };
    writeFileSync(datei("mock-meta.json"), JSON.stringify(meta, null, 2) + "\n");
    console.log(`\nGeschrieben: mockdraft.json, research2027.json, mock-meta.json (Stand ${stand})`);
  }
}
