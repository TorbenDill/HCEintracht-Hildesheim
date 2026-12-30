/**
 * Ersetzt die Adresse, ohne dass ein Seitenwechsel gemeldet wird. Next.js und
 * die GA4-Verlaufsmessung überschreiben `window.history.replaceState`; der Weg
 * über den Prototyp läuft daran vorbei, sonst zählte jeder Filterklick als
 * Seitenaufruf. Der vorhandene Eintrag (`state`) muss stehen bleiben, Next.js
 * braucht ihn für „Zurück“.
 */
export function ersetzeAdresseStill(url: string) {
  History.prototype.replaceState.call(window.history, window.history.state, "", url);
}
