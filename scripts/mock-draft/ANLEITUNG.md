# Mock Draft erneuern

Der Mock entsteht aus mehreren öffentlich lesbaren Mock Drafts nach einer festen Regel. Gespeichert werden nur Fakten: Medium, Autor, Datum, Adresse sowie Pick, Team und Spieler. Texte und Begründungen der Quellen werden nicht übernommen.

**Quellen auswählen**
- vollständige erste Runde, möglichst nach dem letzten Spiel der verwendeten Reihenfolge erschienen (ältere aus derselben Woche sind zulässig, die Seite nennt ihre Zahl), mindestens vier, je Medium nur eine
- keine reinen Simulatoren und keine Szenarien wie „Was, wenn Spieler X zurückkehrt“
- lehnt eine Seite automatische Abrufe ab (z. B. NFL Mock Draft Database, Pro Football Network), wird sie nicht verwendet, auch nicht über Umwege
- weniger als drei brauchbare Quellen: alten Mock stehen lassen

**Regel** (`auswahl.mjs`), Pick 1 bis 32 der Reihe nach:
1. Es gewinnt der noch freie Spieler, den die meisten Mocks zu diesem Team schicken. Gezählt wird das Team, das ihn im Mock wählt, auch nach einem vom Autor erfundenen Tausch (`tausch`).
2. Gleichstand: niedrigere mittlere Position über alle Mocks, die den Spieler nennen.
3. Immer noch gleich: besserer Rang in unserem Board.
4. Hat ein Team noch n Picks, nimmt es aus seinen n bestplatzierten Kandidaten zuerst den mit der niedrigsten mittleren Position.

Nicht wählbar sind Spieler ohne Profil, Spieler mit `naechste_generation` und Einträge unter `ausgeschlossen` in `quellen.json` (Rückkehr ans College, mit Belegen).

**Ablauf**
1. Zuerst die Reihenfolge pflegen (`scripts/draft-order/ANLEITUNG.md`).
2. `quellen.json` neu füllen, Spielernamen wie im Board schreiben.
3. `node scripts/mock-draft/auswahl.mjs` zeigt Wahl, stützende Quellen und andere Nennungen.
4. `begruendungen.json` anpassen, Schlüssel „TEAM | Spieler“. Nur belegte Angaben: Bilanz, Bedarfsliste, Saisonzahlen mit Datum. Fehlt ein Text, bricht Schritt 5 ab.
5. `node scripts/mock-draft/auswahl.mjs --schreiben JJJJ-MM-TT` schreibt `mockdraft.json`, den Abschnitt `mockdraft` in `research2027.json` und `mock-meta.json` (Datum, Reihenfolge-Stand, Quellen).
6. `npm run data:check`, `npm test`.
