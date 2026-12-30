"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { ersetzeAdresseStill } from "@/lib/adresse";
import { leseBoardFilter, schreibeBoardFilter, type BoardFilter } from "@/lib/board-filter";

const EVENT = "board-filter";

// Bewusst ohne useSearchParams: Das würde das Board in eine Suspense-Grenze
// zwingen und aus dem statischen HTML nehmen.
function subscribe(cb: () => void) {
  // Wechsel über Links (etwa „Big Board“ im Menü) meldet nur die Navigation API;
  // ältere Browser kommen mit popstate und dem eigenen Ereignis aus.
  const nav = (window as { navigation?: EventTarget }).navigation;
  window.addEventListener(EVENT, cb);
  window.addEventListener("popstate", cb);
  nav?.addEventListener("currententrychange", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("popstate", cb);
    nav?.removeEventListener("currententrychange", cb);
  };
}
const getSearch = () => window.location.search;
const getServerSearch = () => "";

/** Ansicht und Filter des Big Boards, gespeichert in der Adresse. */
export function useBoardFilter(positionen: readonly string[]) {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const stand = useMemo(() => leseBoardFilter(search, positionen), [search, positionen]);

  const setze = useCallback(
    (neu: Partial<BoardFilter>) => {
      const s = schreibeBoardFilter(
        window.location.search,
        { ...leseBoardFilter(window.location.search, positionen), ...neu }
      );
      // Ersetzen statt anhängen: „Zurück“ verlässt die Seite, statt Filter abzuspulen.
      ersetzeAdresseStill(window.location.pathname + s + window.location.hash);
      window.dispatchEvent(new Event(EVENT));
    },
    [positionen]
  );

  return { ...stand, setze };
}
