import { test } from "node:test";
import assert from "node:assert/strict";
import { ersetzeAdresseStill } from "../lib/adresse.ts";

test("Adresswechsel läuft an überschriebenen Verlaufsfunktionen vorbei und behält den Eintrag", () => {
  const aufrufe = [];
  globalThis.History = class {
    state = { __NA: true };
    replaceState(...a) {
      aufrufe.push(a);
    }
  };
  const history = new globalThis.History();
  let gemeldet = 0;
  history.replaceState = () => gemeldet++; // so hängen sich Next.js und GA4 ein
  globalThis.window = { history };
  ersetzeAdresseStill("/?pos=WR");
  assert.equal(gemeldet, 0);
  assert.deepEqual(aufrufe, [[{ __NA: true }, "", "/?pos=WR"]]);
});
