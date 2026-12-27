# Draft-Reihenfolge aktualisieren

Mock-Draft-Seite, Simulator, Team-Seiten, Startseite und llms.txt lesen Reihenfolge und Datum nur aus `data/nfl-teams.json`. Texte im Code nicht anfassen.

**Wann:** in der Saison jeden Dienstag oder Mittwoch, wenn das Montagsspiel beendet ist. Nie mitten im Spieltag. `npm run data:check` meldet einen Stand, der älter als acht Tage ist (außerhalb der Saison 14).

**Quellen:** Bilanzen aus der [NFL-Tabelle](https://www.nfl.com/standings/league/2026/REG). Reihenfolge und getauschte Picks aus einer datierten Veröffentlichung nach dem abgeschlossenen Spieltag, abgeglichen mit [Tankathon](https://www.tankathon.com/nfl). Tankathon rechnet laufende Spieltage sofort ein, donnerstags bis montags passt es deshalb nicht zu einem Wochenstand. Weichen zwei Quellen ab und lässt es sich nicht klären, bleibt der alte Stand stehen.

**Felder in `data/nfl-teams.json`:**

| Feld | Inhalt |
|---|---|
| `stand` | Tag, an dem das letzte Spiel endete (JJJJ-MM-TT, deutsche Zeit) |
| `recordAfterWeek` | letzte vollständige Woche |
| `vorlaeufig` | `true` bis nach dem Super Bowl |
| `mockStand` | Datum des Mock Drafts, nur mit ihm zusammen ändern |
| `quellen` | Name und Adresse; der erste Eintrag muss die Reihenfolge belegen |
| je Team `record` | Bilanz, Unentschieden als dritte Zahl (`6-7-1`) |
| je Team `picks` | Picks, die das Team heute hält |
| je Team `traded_away` | eigener Platz und Empfänger, wenn der Pick getauscht ist |

**Danach:** `npm run data:order` (schreibt `data/draft-teams.json` neu, nicht von Hand ändern), `npm run data:check`, `npm test`.

**Mock Draft:** Er darf älter sein als die Reihenfolge. Die Seiten zeigen dann sein eigenes Datum, `data:check` gibt einen Hinweis. Wird er erneuert (`mockdraft` in `data/research2027.json`, dann `npm run data:build`), müssen die Teams je Pick zur Reihenfolge passen; `mockStand` auf das neue Datum setzen. Der Hinweis auf den Seiten verschwindet von selbst.
