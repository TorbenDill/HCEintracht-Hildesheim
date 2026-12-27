// Gemeinsamer Namensabgleich aller Suchfelder. Ohne Datenimporte, damit
// Client-Komponenten ihn verwenden können.
//
// Umlaute stehen in den Daten uneinheitlich („Krüger“, aber „Hasenhuetl“), und
// Besucher tippen ü, ue oder u. Jeder Text wird deshalb in mehreren
// Schreibweisen abgelegt, jedes Suchwort muss in einer davon vorkommen.

const STRICHE = /[-\u2010-\u2015/]/g;
const ZEICHEN = /[.'’‘`´ʼ]/g;

/** Klein, ohne Akzente; ü wird zu „u“ (umlaut = "") oder zu „ue“ (umlaut = "e"). */
function falten(s: string, umlaut: "" | "e"): string {
  return s
    .toLowerCase()
    .normalize("NFC")
    .replace(/[äöü]/g, (c) => ({ ä: "a", ö: "o", ü: "u" })[c]! + umlaut)
    .replace(/ø/g, "o" + umlaut)
    .replace(/ß/g, "ss")
    .replace(/æ/g, "ae")
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Alle Schreibweisen der Felder, einmal je Datensatz berechnen. */
export function suchtext(...felder: (string | null | undefined)[]): string {
  const formen = new Set<string>();
  for (const feld of felder) {
    if (!feld) continue;
    const kurz = falten(feld, "");
    for (const f of [kurz, falten(feld, "e"), kurz.replace(/([aou])e/g, "$1")]) {
      // Bindestrich und Apostroph: getrennt („trey dez“) und zusammen („treydez“).
      formen.add(f.replace(STRICHE, " ").replace(ZEICHEN, ""));
      formen.add(f.replace(STRICHE, "").replace(ZEICHEN, ""));
      formen.add(f.replace(STRICHE, " ").replace(ZEICHEN, " "));
    }
  }
  return ` ${[...formen].join(" | ")} `;
}

/** Suchwörter in ihren Schreibweisen; Bindestriche trennen Wörter. */
export function suchwoerter(eingabe: string): string[][] {
  return eingabe
    .replace(STRICHE, " ")
    .replace(ZEICHEN, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => [...new Set([falten(w, ""), falten(w, "e")])]);
}

/** Einzelne Buchstaben zählen nur am Wortanfang („a mauri“, „c. j.“). */
export function wortPasst(formen: string[], text: string): boolean {
  return formen.some((f) => text.includes(f.length === 1 ? ` ${f}` : f));
}

/** Kommt jedes Suchwort vor? Leere Eingabe trifft alles. */
export function passt(eingabe: string, text: string): boolean {
  if (!eingabe.trim()) return true;
  const woerter = suchwoerter(eingabe);
  return woerter.length > 0 && woerter.every((w) => wortPasst(w, text));
}
