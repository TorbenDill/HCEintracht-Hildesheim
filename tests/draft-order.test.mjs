import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { abzug, pickListe, reihenfolgeFehler, veraltetSeit } from "../scripts/draft-order/reihenfolge.mjs";

const lade = (n) => JSON.parse(readFileSync(new URL(`../data/${n}`, import.meta.url), "utf8"));
const quelle = lade("nfl-teams.json");
const kopie = () => structuredClone(quelle.teams);

test("Stand gilt in der Saison acht, sonst vierzehn Tage", () => {
  assert.equal(veraltetSeit("2026-12-22", "2026-12-30"), null);
  assert.equal(veraltetSeit("2026-12-22", "2026-12-31"), 9);
  assert.equal(veraltetSeit("2026-12-29", "2027-01-07"), 9);
  assert.equal(veraltetSeit("2027-02-10", "2027-02-20"), null);
  assert.equal(veraltetSeit("2027-03-01", "2027-03-16"), 15);
});

test("gepflegte Reihenfolge ist widerspruchsfrei und der Abzug stimmt überein", () => {
  assert.equal(quelle.teams.length, 32);
  assert.deepEqual(reihenfolgeFehler(quelle.teams), []);
  assert.deepEqual(lade("draft-teams.json"), abzug(quelle.teams));
});

test("jeder Pick hat genau einen Inhaber und ein Ursprungsteam", () => {
  const liste = pickListe(quelle.teams);
  assert.equal(liste.length, 32);
  assert.equal(new Set(liste.map((e) => e.von.teamAbbr)).size, 32);
});

test("doppelter Pick, fehlender Trade und falsche Bilanz fallen auf", () => {
  let t = kopie();
  t.find((x) => x.picks.length === 1).picks = [32, 31];
  assert.match(reihenfolgeFehler(t)[0], /nicht genau 1 bis 32/);

  t = kopie();
  t.find((x) => x.traded_away.length).traded_away = [];
  assert.ok(reihenfolgeFehler(t).some((f) => /ursprüngliche Erstrundenpicks/.test(f)));

  t = kopie();
  pickListe(t)[9].von.record = "0-14";
  assert.ok(reihenfolgeFehler(t).some((f) => /steht hinter/.test(f)));
});
