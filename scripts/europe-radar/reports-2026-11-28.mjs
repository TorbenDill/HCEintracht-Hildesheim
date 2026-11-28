// Schreibt die sieben Reports neu, die bisher nur aus "wurde ins
// All-America-Team gewaehlt" bestanden. Die Zahlen stammen aus den offiziellen
// Statistikseiten der Hochschulen bzw. der Conference (crawl-stats.mjs,
// Lauf vom 28.11.2026); jeder neue Satz hat eine Quelle, die unten mit
// eingetragen wird.
//
// Besonderheit Siena Heights: Die Universitaet hat zum Ende des Studienjahres
// 2025/26 geschlossen. Fuer Knox und Hamilton ist 2025 damit die letzte Saison
// eines Programms, das es nicht mehr gibt - das ist fuer einen europaeischen
// Klub die wichtigste Information ueberhaupt, weil es jede Rueckkehr ans
// College ausschliesst.
//
// Besonderheit Byerly: Er steht auch im Kader 2026 von Marian. Sein alter
// Report behauptete "mit dem Karriereende sofort verfuegbar" und widersprach
// damit dem Radar-Eintrag auf derselben Seite, der ihn als gebunden fuehrt.
import fs from "node:fs";

const path = new URL("../../data/europe-talents.json", import.meta.url);
const data = JSON.parse(fs.readFileSync(path, "utf8"));

const NEU = {
  "Reece Byerly": {
    highlight:
      "AP Second Team All-America der NAIA in einer Offense, die 44,3 Punkte und 411 Yards pro Spiel produzierte – bei nur 15 abgegebenen Sacks in zwölf Spielen.",
    report_de:
      "Reece Byerly war 2025 Teil einer der produktivsten Offensive Lines der NAIA und wurde von der AP ins Second Team All-America gewählt, die AFCA würdigte ihn zusätzlich. Die Zahlen hinter dieser Line sind der eigentliche Beleg: Marian kam in zwölf Spielen auf 44,25 Punkte und 411,1 Yards pro Spiel, lief 2.856 Yards bei 5,5 Yards pro Versuch und 46 Rushing-Touchdowns – und gab dabei nur 15 Sacks für 106 Yards ab, also 1,25 pro Spiel. Bei 6'3\" und 285 Pfund bringt der Guard aus Franklin, Indiana, einen Rahmen mit, der in europäischen Ligen sofort als Innenposten funktioniert. Wichtig vor jeder Kontaktaufnahme: Byerly steht auch im Kader 2026 von Marian und wird dort weiter als Redshirt Junior geführt – er ist also kein Kandidat für sofort, sondern erst nach seiner letzten College-Saison. Genau das sagt auch sein Eintrag im Scouting-Radar weiter unten.",
    sources: {
      "muknights.com": "https://muknights.com/sports/football/stats/2025",
    },
  },
  "A.J. Knox": {
    highlight:
      "10,5 Sacks für 73 Yards und 17,5 Tackles for Loss in zehn Spielen – jeweils Bestwert der Mid-States Football Association 2025.",
    report_de:
      "A.J. Knox war 2025 der dominanteste Pass-Rusher seiner Conference: In zehn Spielen kam er auf 41 Tackles, 10,5 Sacks für 73 Yards und 17,5 Tackles for Loss für 112 Yards, dazu zwei erzwungene Fumbles. Bei Sacks, Sack-Yards, Tackles for Loss und TFL-Yards führte er laut der Statistik der Mid-States Football Association jeweils die gesamte Conference an; die AP wählte ihn ins First Team All-America der NAIA, die AFCA würdigte ihn zusätzlich. Bei 6'1\" und 230 Pfund ist er kein Raumfüller, sondern ein Edge-Rusher, der über den ersten Schritt und die Hebelarbeit gewinnt – ein Profil, das in europäischen Defenses als Impulsgeber in Nickel-Situationen funktioniert. Entscheidend für die Verfügbarkeit: Die Siena Heights University hat zum Ende des Studienjahres 2025/26 geschlossen. Es gibt kein Programm mehr, zu dem Knox zurückkehren könnte.",
    sources: {
      "mid-statesfootball.org":
        "https://www.mid-statesfootball.org/sports/fball/2025-26/teams/sienaheights",
      "highereddive.com": "https://www.highereddive.com/news/siena-heights-university-closure/752126/",
    },
  },
  "Clarke Hamilton": {
    highlight:
      "94 Tackles in zehn Spielen, dazu 14,5 Tackles for Loss und 8 Sacks – ein Linebacker, der nicht nur aufräumt, sondern selbst Druck erzeugt.",
    report_de:
      "Clarke Hamilton hat 2025 beides geliefert, was einen Linebacker in Europa wertvoll macht: Volumen und Durchschlagskraft. In zehn Spielen kam er auf 94 Tackles (55 davon ohne Hilfe), 9,4 pro Spiel, dazu 14,5 Tackles for Loss für 75 Yards, 8 Sacks für 60 Yards, zwei erzwungene Fumbles und eine Fumble-Eroberung. Die AP wählte ihn ins Second Team All-America der NAIA, die AFCA würdigte ihn zusätzlich. Bei 5'11\" und 215 Pfund ist er kompakt gebaut, spielt aber über Tempo und Aggressivität im Blitz – acht Sacks aus der zweiten Reihe sind in der NAIA ein Ausnahmewert. Zur Verfügbarkeit: Die Siena Heights University hat zum Ende des Studienjahres 2025/26 geschlossen, sein Programm existiert nicht mehr. Hamilton war in diesem letzten Jahr der Abwehrchef eines Teams, das 5:5 Spiele gewann.",
    sources: {
      "mid-statesfootball.org":
        "https://www.mid-statesfootball.org/sports/fball/2025-26/teams/sienaheights",
      "highereddive.com": "https://www.highereddive.com/news/siena-heights-university-closure/752126/",
    },
  },
  "Trystin Voss": {
    highlight:
      "5 Sacks, 7,5 Tackles for Loss und 15 Quarterback-Hurries in zehn Spielen – ein Defensive Lineman, der konstant Druck erzeugt.",
    report_de:
      "Trystin Voss wurde 2025 von der AP ins Second Team All-America der NAIA gewählt, die AFCA würdigte ihn zusätzlich. Die Statistik von Northwestern (Iowa) erklärt, warum: In zehn Spielen kam er auf 25 Tackles, 7,5 Tackles for Loss für 40 Yards, 5 Sacks für 36 Yards und 15 Quarterback-Hurries. Die Zahl der Hurries ist dabei aussagekräftiger als die Sack-Zahl – sie zeigt einen Spieler, der die Pass-Protection fast jedes dritte Mal an sich bindet, ohne dass es in der Sack-Spalte landet. Bei 6'3\" und 265 Pfund bringt der Senior aus Rogersville, Missouri, den Rahmen für eine europäische Defensive Line mit, auf der er sowohl als Three-Technique als auch über die Kante spielen kann. Mit dem Karriereende ist er sofort verfügbar.",
    sources: {
      "nwcraiders.com": "https://nwcraiders.com/sports/football/stats/2025",
    },
  },
  "Tyler Walker": {
    highlight:
      "21,5 Tackles for Loss, 8,5 Sacks und 70 Tackles in zehn Spielen – einer der produktivsten Defensive Linemen der gesamten NAIA 2025.",
    report_de:
      "Tyler Walker hat 2025 eine Saison gespielt, die für einen Innenverteidiger kaum zu übertreffen ist: 70 Tackles (33 davon ohne Hilfe) in zehn Spielen, dazu 21,5 Tackles for Loss für 81 Yards, 8,5 Sacks für 51 Yards, zwei Fumble-Eroberungen, ein erzwungener Fumble und drei abgewehrte Pässe. Dass ein Defensive Lineman 70 Tackles sammelt und gleichzeitig mehr als zwei Tackles for Loss pro Spiel verbucht, heißt: Er wird nicht umgangen, er wird nicht weggeschoben, und er wird in jedem zweiten Spielzug zum Problem. Die AP wählte ihn ins First Team All-America der NAIA, die AFCA würdigte ihn zusätzlich. Bei 6'1\" und 250 Pfund ist er für die Position kompakt, spielt aber genau daraus seinen Hebelvorteil. Der Senior aus Dillon, Montana, ist mit dem Karriereende sofort verfügbar. Hinweis: Auf Europlayers existiert ein zweiter Tyler Walker (Benedictine), der nicht dieser Spieler ist – deshalb steht hier kein Profil-Link.",
    sources: {
      "umwbulldogs.com": "https://umwbulldogs.com/sports/football/stats/2025",
    },
  },
  "Logan Carrington": {
    highlight:
      "8 Interceptions in zwölf Spielen – dazu 6 abgewehrte Pässe: ein Cornerback, den Quarterbacks 2025 konsequent gemieden haben sollten.",
    report_de:
      "Logan Carrington hat 2025 das geliefert, was einen Defensive Back in jeder Liga sofort wertvoll macht: Bälle. Acht Interceptions in zwölf Spielen, dazu sechs abgewehrte Pässe, 39 Tackles, ein Sack und ein erzwungener Fumble. Acht abgefangene Pässe in einer Saison sind selbst in der NAIA ein Ausnahmewert und der Grund, warum ihn die AP ins First Team All-America wählte und die AFCA zusätzlich würdigte. Dass er bei nur 39 Tackles bleibt, passt zum Bild eines Cornerbacks, der in seiner Zone selten angespielt wird. Marians Defense gab in diesen zwölf Spielen nur 19,1 Punkte pro Spiel ab, Carrington war ihr auffälligster Einzelspieler. Bei 6'0\" und 180 Pfund bringt der Senior aus Greencastle, Indiana, den schlanken, laufstarken Rahmen mit, den europäische Secondaries für Press-Coverage suchen. Mit dem Karriereende ist er sofort verfügbar.",
    sources: {
      "muknights.com": "https://muknights.com/sports/football/stats/2025",
    },
  },
  "Vincie Solano": {
    highlight:
      "71 Tackles und 6 Interceptions in elf Spielen – ein Safety, der sowohl den Ball holt als auch im Lauf aufräumt.",
    report_de:
      "Vincie Solano verbindet zwei Dinge, die bei Defensive Backs selten zusammenfallen: Er sammelt Tackles wie ein Linebacker und fängt gleichzeitig Bälle. 2025 kam er in elf Spielen auf 71 Tackles (34 ohne Hilfe), sechs Interceptions, zwei abgewehrte Pässe und 1,5 Tackles for Loss. Die AP wählte ihn ins First Team All-America der NAIA, zusätzlich steht er im Little All-America Team. Dieses Profil – ein Safety, der in der Lauf-Unterstützung die erste Reihe ist und trotzdem sechs Pässe abfängt – ist genau das, was europäische Defenses an der Position suchen, weil dort oft nur ein Import-Platz für die Secondary bleibt. Indiana Wesleyan gehört zu den stärksten Programmen der gesamten NAIA, Solano spielte dort seine komplette Karriere. Bei 6'0\" und 188 Pfund ist er mit dem Karriereende sofort verfügbar.",
    sources: {
      "iwuwildcats.com": "https://iwuwildcats.com/sports/football/stats/2025",
    },
  },
};

let geschrieben = 0, quellen = 0;
for (const p of data.players) {
  const neu = NEU[p.name];
  if (!neu) continue;
  p.highlight = neu.highlight;
  p.report_de = neu.report_de;
  for (const [host, url] of Object.entries(neu.sources)) {
    if (!p.source_urls[host]) {
      p.source_urls[host] = url;
      p.sources.push(host);
      quellen++;
    }
  }
  geschrieben++;
  console.log(`${p.name.padEnd(18)} ${String(neu.report_de.length).padStart(4)} Zeichen, Quellen: ${p.sources.length}`);
}
data.updated = "2026-11-28";
fs.writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
console.log(`\nReports neu geschrieben: ${geschrieben}, Quellen ergaenzt: ${quellen}`);
