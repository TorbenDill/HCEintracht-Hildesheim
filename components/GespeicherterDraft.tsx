"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  abonniereDraft,
  ladeRoh,
  leseDraft,
  speichereRoh,
  type DraftMode,
  type DraftStand,
} from "@/lib/draft-speicher";
import type { DraftSlot } from "@/lib/draft-order";

const MODUS: Record<DraftMode, string> = { team: "Team-Modus", gm: "GM-Modus", party: "Party-Modus" };

const serverRoh = () => null;

/** Angebot über der Moduswahl, einen begonnenen Draft fortzusetzen. */
export default function GespeicherterDraft({
  slots,
  bekannt,
  onWeiter,
}: {
  slots: DraftSlot[];
  bekannt: (slug: string) => boolean;
  onWeiter: (stand: DraftStand) => void;
}) {
  const roh = useSyncExternalStore(abonniereDraft, ladeRoh, serverRoh);
  const draft = useMemo(() => leseDraft(roh, slots, bekannt), [roh, slots, bekannt]);

  if (draft.art === "leer") return null;
  if (draft.art === "veraltet")
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border sm:col-span-3 bg-surface p-4">
        <p className="min-w-0 flex-1 basis-60 text-sm text-foreground/85">
          Dein gespeicherter Draft passt nicht mehr zur aktuellen Draft-Reihenfolge oder Spielerliste und
          lässt sich nicht fortsetzen. Starte einfach einen neuen.
        </p>
        <button
          type="button"
          onClick={() => speichereRoh(null)}
          className="rounded-full border border-border bg-background px-5 py-2 text-xs font-bold uppercase tracking-wider text-muted hover:border-primary hover:text-primary"
        >
          Ausblenden
        </button>
      </div>
    );

  const { stand } = draft;
  const fertig = stand.picks.length >= slots.length;
  return (
    <section
      aria-label="Gespeicherter Draft"
      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/40 sm:col-span-3 bg-primary-glow p-5"
    >
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="text-lg font-black uppercase tracking-tight text-foreground">
          {fertig ? "Dein letzter Draft" : "Dein Draft läuft noch"}
        </h2>
        <p className="mt-1 text-sm text-foreground/85">
          {MODUS[stand.mode]}
          {stand.yourTeam !== null && ` · ${slots[stand.yourTeam].team}`}
          {stand.mode === "party" && ` · ${stand.humanCount} Personen`} · {stand.picks.length} von {slots.length} Picks
        </p>
        <p className="mt-1 text-xs text-muted">
          Nur in diesem Browser gespeichert. Ein neuer Draft ersetzt ihn mit dem ersten Pick, auch
          wenn die CPU ihn macht.
        </p>
      </div>
      <button
        type="button"
        onClick={() => onWeiter(stand)}
        className="rounded-full bg-primary px-6 py-3 text-xs font-bold uppercase tracking-wider text-background hover:brightness-110"
      >
        {fertig ? "Ergebnis ansehen" : "Weitermachen"}
      </button>
    </section>
  );
}
