import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { uneinig, waehle } from "../scripts/mock-draft/auswahl.mjs";

const lade = (n) => JSON.parse(readFileSync(new URL(`../${n}`, import.meta.url), "utf8"));
const fakten = lade("scripts/mock-draft/quellen.json");
const mock = lade("data/mockdraft.json");

const team = (teamAbbr, picks) => ({ teamAbbr, picks, traded_away: [] });
const quelle = (id, ...picks) => ({ id, picks: picks.map(([team, player], i) => ({ pick: i + 1, team, player })) });
const spieler = ["A", "B", "C", "D"].map((name, i) => ({ name, ranking_overall: i + 1 }));
const namen = (auswahl) => auswahl.map((a) => a.player.name).join("");

test("Häufigkeit je Team schlägt mittlere Position, diese den Board-Rang", () => {
  const teams = [team("X", [1]), team("Y", [2])];
  const quellen = [quelle("1", ["X", "B"], ["Y", "A"]), quelle("2", ["X", "B"], ["Y", "A"]), quelle("3", ["X", "A"], ["Y", "B"])];
  assert.equal(namen(waehle({ quellen }, teams, spieler)), "BA");
  const gleich = [quelle("1", ["X", "B"], ["Y", "A"]), quelle("2", ["X", "A"], ["Y", "B"])];
  assert.equal(namen(waehle({ quellen: gleich }, teams, spieler)), "AB");
});

test("bei mehreren Picks geht der früher erwartete Spieler zuerst", () => {
  const teams = [team("X", [1, 3]), team("Y", [2])];
  const quellen = [quelle("1", ["X", "B"], ["Y", "C"], ["X", "D"]), quelle("2", ["X", "A"], ["Y", "C"], ["X", "D"])];
  assert.equal(namen(waehle({ quellen }, teams, spieler)), "ACD");
});

test("Rückkehrer, fehlende Profile und vergebene Spieler scheiden aus", () => {
  const teams = [team("X", [1]), team("Y", [2])];
  const quellen = [quelle("1", ["X", "A"], ["Y", "B"]), quelle("2", ["X", "Z"], ["Y", "C"]), quelle("3", ["X", "B"], ["Y", "B"])];
  const a = waehle({ quellen, ausgeschlossen: [{ player: "A" }] }, teams, spieler);
  assert.equal(namen(a), "BC");
  assert.equal(uneinig(a[0], a), "Bleibt am College: A (1).");
  assert.equal(uneinig(a[1], a), "Schon vergeben: B (2).");
  assert.throws(() => waehle({ quellen: [quelle("1", ["X", "A"])] }, teams, spieler), /Pick 2/);
});

test("Quellen sind vollständig, datiert und je Medium einmalig", () => {
  assert.ok(fakten.quellen.length >= 4);
  assert.equal(new Set(fakten.quellen.map((q) => new URL(q.url).hostname)).size, fakten.quellen.length);
  for (const q of fakten.quellen) {
    assert.deepEqual(q.picks.map((p) => p.pick), Array.from({ length: 32 }, (_, i) => i + 1), q.id);
    assert.equal(new Set(q.picks.map((p) => p.player)).size, 32, q.id);
    assert.match(q.datum, /^\d{4}-\d\d-\d\d$/);
  }
});

test("die Zahl am Pick stimmt mit den gespeicherten Quellen überein", () => {
  for (const m of mock) {
    const n = fakten.quellen.filter((q) => q.picks.some((p) => p.team === m.teamAbbr && p.player === m.player)).length;
    assert.equal(m.stuetzen, n, `Pick ${m.pick}`);
    assert.equal(m.mocks, fakten.quellen.length);
  }
});
