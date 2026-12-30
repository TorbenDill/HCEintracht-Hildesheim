import { test } from "node:test";
import assert from "node:assert/strict";
import { packeDraft, leseDraft } from "../lib/draft-speicher.ts";

const SLOTS = ["MIA", "NYJ", "TEN", "NYJ"].map((teamAbbr, i) => ({ pick: i + 1, teamAbbr }));
const bekannt = (s) => ["a", "b", "c", "d", "e"].includes(s);
const TEAM = { mode: "team", yourTeam: 1, picks: ["a", "b"], humanCount: 2, assignments: {}, cpuMs: 600, clockLen: 120 };
const PARTY = { ...TEAM, mode: "party", yourTeam: null, assignments: { 0: 1, 1: 2, 3: 2 } };
const lies = (roh, slots = SLOTS) => leseDraft(roh, slots, bekannt);
const mit = (aenderung, basis = TEAM) => lies(JSON.stringify({ ...JSON.parse(packeDraft(basis, SLOTS)), ...aenderung }));

test("jeder Modus kommt unverändert zurück", () => {
  for (const s of [TEAM, PARTY, { ...TEAM, mode: "gm", yourTeam: null, clockLen: 0 }, { ...TEAM, picks: ["a", "b", "c", "d"] }])
    assert.deepEqual(lies(packeDraft(s, SLOTS)), { art: "ok", stand: s });
});

test("geänderte Reihenfolge oder fehlender Spieler: veraltet", () => {
  const roh = packeDraft(TEAM, SLOTS);
  const getauscht = SLOTS.map((s, i) => (i === 0 ? { ...s, teamAbbr: "TEN" } : s));
  assert.equal(lies(roh, getauscht).art, "veraltet");
  assert.equal(lies(roh, SLOTS.slice(0, 1)).art, "veraltet");
  assert.equal(mit({ picks: ["a", "weg"] }).art, "veraltet");
});

test("beschädigter Stand gilt als leer und wirft nie", () => {
  for (const roh of [null, "", "{", "null", "[]", "5", '"x"', "{}", '{"reihenfolge":1}']) assert.equal(lies(roh).art, "leer", roh);
  for (const a of [
    { mode: "x" }, { picks: null }, { picks: [] }, { picks: [1] }, { picks: ["a", "a"] }, { yourTeam: null }, { yourTeam: 9 },
    { yourTeam: "1" }, { humanCount: 99 }, { cpuMs: -1 }, { cpuMs: null }, { clockLen: "120" },
  ])
    assert.equal(mit(a).art, "leer", JSON.stringify(a));
  for (const a of [{ assignments: null }, { assignments: {} }, { assignments: { 0: 1 } }, { assignments: { 0: 1, 9: 2 } }, { assignments: { 0: 1, 1: 7 } }])
    assert.equal(mit(a, PARTY).art, "leer", JSON.stringify(a));
});
