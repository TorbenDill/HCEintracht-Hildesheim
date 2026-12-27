#!/usr/bin/env node
// Schreibt data/draft-teams.json aus data/nfl-teams.json (npm run data:order).
import { readFileSync, writeFileSync } from "node:fs";
import { abzug, reihenfolgeFehler } from "./reihenfolge.mjs";

const datei = (n) => new URL(`../../data/${n}`, import.meta.url);
const { stand, teams } = JSON.parse(readFileSync(datei("nfl-teams.json"), "utf8"));
const fehler = reihenfolgeFehler(teams);
if (fehler.length) {
  console.error(fehler.join("\n"));
  process.exit(1);
}
writeFileSync(datei("draft-teams.json"), JSON.stringify(abzug(teams), null, 2));
console.log(`data/draft-teams.json geschrieben, Stand ${stand}`);
