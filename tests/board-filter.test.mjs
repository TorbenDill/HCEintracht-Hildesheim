import { test } from "node:test";
import assert from "node:assert/strict";
import { leseBoardFilter, schreibeBoardFilter, FILTER_VORGABE } from "../lib/board-filter.ts";

const POS = ["QB", "WR", "EDGE", "P"];

test("Filter und Ansicht überstehen den Weg durch die Adresse", () => {
  for (const view of ["vertical", "horizontal"])
    for (const filter of ["TOP", "ALL", ...POS])
      assert.deepEqual(leseBoardFilter(schreibeBoardFilter("", { view, filter }), POS), { view, filter });
});

test("Vorgabe hält die Adresse sauber", () => {
  assert.equal(schreibeBoardFilter("?pos=WR&ansicht=position", FILTER_VORGABE), "");
  assert.equal(schreibeBoardFilter("", { view: "vertical", filter: "WR" }), "?pos=WR");
});

test("fremde Parameter bleiben, unbekannte Positionen zeigen die Vorgabe", () => {
  assert.equal(schreibeBoardFilter("?utm_source=x", { view: "vertical", filter: "QB" }), "?utm_source=x&pos=QB");
  for (const s of ["", "?pos=", "?pos=XX", "?pos=<script>", "?pos=TOP", "?ansicht=quer", "?pos=%"])
    assert.deepEqual(leseBoardFilter(s, POS), FILTER_VORGABE);
  assert.equal(leseBoardFilter("?pos=wr", POS).filter, "WR");
});
