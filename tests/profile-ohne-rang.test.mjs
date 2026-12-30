import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lies = (n) => JSON.parse(readFileSync(new URL(`../data/${n}`, import.meta.url), "utf8"));

// Grundlage des Satzes unter den Kennzahlen der Startseite.
test("Profile ohne Board-Rang gehen laut Projektion erst in einen späteren Draft", () => {
  const { draftYear } = lies("board-meta.json");
  const daten = lies("data.json");
  const spieler = Array.isArray(daten) ? daten : daten.players;
  for (const p of spieler) {
    const jahr = Number(p.projection?.match(/^Draft (20\d{2})/)?.[1] ?? draftYear);
    assert.equal(p.ranking_overall == null, jahr > draftYear, `${p.name}: ${p.projection}`);
    assert.equal(p.ranking_overall == null, p.naechste_generation, p.name);
  }
});
