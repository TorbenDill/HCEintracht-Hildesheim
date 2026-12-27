import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { suchtext, passt } from "../lib/suche.ts";

const findet = (eingabe, ...felder) => passt(eingabe, suchtext(...felder));

const FAELLE = [
  ["Matti Krüger", ["krueger", "krüger", "kruger", "KRÜGER", "kru\u0308ger", "matti kru", "krueg"]],
  ["Justin Hasenhuetl", ["hasenhütl", "hasenhuetl", "hasenhutl", "Hasenhü"]],
  ["David Höffken", ["hoeffken", "höffken", "hoffken"]],
  ["Zoë Peña", ["zoe", "pena", "peña"]],
  ["Ryan Coleman-Williams", ["coleman-williams", "coleman williams", "colemanwilliams", "coleman–williams", "williams ryan"]],
  ["Trey'Dez Green", ["trey'dez", "trey’dez", "treydez", "trey dez", "trey`dez"]],
  ["A'Mauri Washington", ["amauri", "a'mauri", "a mauri"]],
  ["C.J. Carr", ["cj", "c.j.", "c. j. carr", "cj carr"]],
  ["Jörg Weiß", ["weiss", "weiß", "jorg", "joerg"]],
  ["Emmanuel Samuel", ["samuel", "samue", "uel", "el"]],
];

for (const [name, eingaben] of FAELLE)
  test(name, () => {
    for (const e of eingaben) assert.ok(findet(e, name), `„${e}“ findet ${name} nicht`);
  });

test("kein Treffer bei anderem Namen, leere Eingabe zeigt alles", () => {
  assert.equal(findet("krueger", "Justin Hasenhuetl"), false);
  assert.equal(findet("smith texas", "Jeremiah Smith", "Ohio State"), false);
  assert.equal(findet("smith ohio", "Jeremiah Smith", "Ohio State"), true);
  assert.equal(findet("   ", "Jeremiah Smith"), true);
  assert.equal(findet("--", "Jeremiah Smith"), false);
  // Wörter dürfen nicht über zwei Felder hinweg zusammenwachsen.
  assert.equal(findet("smithohio", "Jeremiah Smith", "Ohio State"), false);
});

test("jeder Spieler ist über seinen vollen Namen und ohne Sonderzeichen auffindbar", () => {
  const spieler = Object.values(JSON.parse(readFileSync(new URL("../data/players-min.json", import.meta.url), "utf8")));
  for (const p of spieler) {
    const ohne = p.name.normalize("NFD").replace(/[^A-Za-z ]/g, "");
    for (const e of [p.name, ohne]) assert.ok(findet(e, p.name, p.college), `„${e}“`);
  }
});
