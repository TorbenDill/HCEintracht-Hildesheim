// Filter des Big Boards in der Adresse, z. B. „/?pos=WR“ oder
// „/?pos=QB&ansicht=position“. Ohne Angabe gilt die Vorgabe (Rangliste, Top 100).
// Die kanonische Adresse bleibt „/“; gelesen wird nur im Browser, damit die
// Startseite statisch und mit vollständigem Board ausgeliefert wird.

export type BoardView = "vertical" | "horizontal";
/** "TOP" = Top 100, "ALL" = alle, sonst eine Position. */
export type BoardFilter = { view: BoardView; filter: string };

export const FILTER_VORGABE: BoardFilter = { view: "vertical", filter: "TOP" };

export function leseBoardFilter(search: string, positionen: readonly string[]): BoardFilter {
  const q = new URLSearchParams(search);
  const pos = (q.get("pos") ?? "").toUpperCase();
  return {
    view: q.get("ansicht") === "position" ? "horizontal" : "vertical",
    // Unbekannte Werte fallen auf die Vorgabe zurück, nie auf ein leeres Board.
    filter: pos === "ALLE" ? "ALL" : positionen.includes(pos) ? pos : "TOP",
  };
}

/** Neue Suchzeichenkette; andere Parameter (etwa Kampagnen) bleiben stehen. */
export function schreibeBoardFilter(search: string, { view, filter }: BoardFilter): string {
  const q = new URLSearchParams(search);
  if (filter === "TOP") q.delete("pos");
  else q.set("pos", filter === "ALL" ? "alle" : filter);
  if (view === "horizontal") q.set("ansicht", "position");
  else q.delete("ansicht");
  const s = q.toString();
  return s ? `?${s}` : "";
}
