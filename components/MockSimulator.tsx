"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { getRankedMinPlayers, type MinPlayer } from "@/lib/players-min";

// Im Simulator genügt die schlanke Spielerliste (Name, Position, College, Rang).
type Player = MinPlayer;
import {
  cpuPick,
  positionColor,
} from "@/lib/simulator";
import { SITE_URL } from "@/lib/site";
import { getDraftOrder, getOrderMeta } from "@/lib/draft-order";
import { suchtext, passt } from "@/lib/suche";
import { packeDraft, speichereRoh, type DraftMode, type DraftStand } from "@/lib/draft-speicher";
import GespeicherterDraft from "@/components/GespeicherterDraft";
import { cn } from "@/lib/utils";

type Mode = DraftMode;

const ALL_POS = [
  "ALL",
  "QB",
  "RB",
  "WR",
  "TE",
  "OT",
  "IOL",
  "EDGE",
  "DT",
  "LB",
  "CB",
  "S",
  "P",
];

const SPEED_OPTIONS: { label: string; ms: number }[] = [
  { label: "Langsam", ms: 1500 },
  { label: "Normal", ms: 600 },
  { label: "Schnell", ms: 200 },
  { label: "Sofort", ms: 0 },
];

const CLOCK_OPTIONS: { label: string; s: number }[] = [
  { label: "10:00 (Original)", s: 600 },
  { label: "2:00", s: 120 },
  { label: "1:00", s: 60 },
  { label: "0:30", s: 30 },
  { label: "Aus", s: 0 },
];

function fmtClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function MockSimulator() {
  const teams = getDraftOrder();
  // Nur draft-berechtigte, gerankte Spieler: Die "Nächste Generation"
  // (erst ab 2028 berechtigt) darf im Simulator nicht gedraftet werden.
  const pool = useMemo(() => getRankedMinPlayers(), []);
  const suchtexte = useMemo(
    () => new Map(pool.map((p) => [p.name, suchtext(p.name, p.college)])),
    [pool]
  );

  const nachSlug = useMemo(() => new Map(pool.map((p) => [p.slug, p])), [pool]);
  const bekannt = useCallback((slug: string) => nachSlug.has(slug), [nachSlug]);

  // Durch Trades kann ein Team mehrere Picks halten.
  // Für die Auswahl wird deshalb nach Team gruppiert; gewählt wird immer
  // das ganze Team mit all seinen Picks.
  const teamGroups = useMemo(() => {
    const groups = new Map<string, { team: (typeof teams)[number]; slots: number[] }>();
    teams.forEach((t, i) => {
      const g = groups.get(t.teamAbbr);
      if (g) g.slots.push(i);
      else groups.set(t.teamAbbr, { team: t, slots: [i] });
    });
    return [...groups.values()];
  }, [teams]);

  const [mode, setMode] = useState<Mode | null>(null);
  const [yourTeam, setYourTeam] = useState<number | null>(null);
  const yourSlots = useMemo(() => {
    if (yourTeam === null) return new Set<number>();
    const abbr = teams[yourTeam].teamAbbr;
    return new Set(teams.flatMap((t, i) => (t.teamAbbr === abbr ? [i] : [])));
  }, [teams, yourTeam]);
  const [picks, setPicks] = useState<(Player | null)[]>(
    Array(teams.length).fill(null)
  );
  const [onClock, setOnClock] = useState(0);
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [cpuMs, setCpuMs] = useState(600); // CPU-Tempo (Team/Party)
  const [humanCount, setHumanCount] = useState(2); // Party: Anzahl Personen
  const [assignments, setAssignments] = useState<Record<number, number>>({}); // Team-Index -> Spieler-Nr
  const [setupPlayer, setSetupPlayer] = useState(1);
  const [clockLen, setClockLen] = useState(120); // Pick-Uhr in Sek. (GM-Modus)
  const [timeLeft, setTimeLeft] = useState(120);
  const [fragtNeustart, setFragtNeustart] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const neustartRef = useRef<HTMLButtonElement | null>(null);
  const poolRef = useRef<HTMLDivElement | null>(null);
  const boardRef = useRef<HTMLOListElement | null>(null);

  const pickedNames = useMemo(
    () => new Set(picks.filter(Boolean).map((p) => (p as Player).name)),
    [picks]
  );
  const available = useMemo(
    () => pool.filter((p) => !pickedNames.has(p.name)),
    [pool, pickedNames]
  );

  const finished = onClock >= teams.length;
  // Bereit, sobald jede Person ein Team hat (ein Team kann mehrere Picks belegen).
  const partyReady =
    mode !== "party" || new Set(Object.values(assignments)).size >= humanCount;
  const isUserPick =
    !finished &&
    (mode === "gm" ||
      (mode === "team" && yourSlots.has(onClock)) ||
      (mode === "party" && partyReady && assignments[onClock] !== undefined));

  const makePick = useCallback(
    (player: Player) => {
      setPicks((prev) => {
        const next = [...prev];
        next[onClock] = player;
        return next;
      });
      setOnClock((c) => c + 1);
    },
    [onClock]
  );

  // CPU rückt automatisch vor, wenn im Team-Modus ein fremdes Team dran ist.
  useEffect(() => {
    if (finished || mode === null || mode === "gm" || fragtNeustart) return;
    if (mode === "team" && (yourTeam === null || yourSlots.has(onClock))) return;
    if (mode === "party" && (!partyReady || assignments[onClock] !== undefined))
      return;
    const team = teams[onClock];
    const t = setTimeout(() => {
      const choice = cpuPick(team.needs, available);
      if (choice) makePick(choice);
    }, cpuMs);
    return () => clearTimeout(t);
  }, [finished, mode, onClock, yourTeam, yourSlots, teams, available, makePick, cpuMs, partyReady, assignments, fragtNeustart]);

  // Stand nach jedem Pick sichern (nur in diesem Browser). Vor dem ersten Pick
  // bleibt ein älterer Draft erhalten.
  useEffect(() => {
    if (mode === null || onClock === 0) return;
    const slugs = picks.slice(0, onClock).map((p) => (p as Player).slug);
    speichereRoh(packeDraft({ mode, yourTeam, picks: slugs, humanCount, assignments, cpuMs, clockLen }, teams));
  }, [mode, yourTeam, picks, onClock, humanCount, assignments, cpuMs, clockLen, teams]);

  // Pick-Uhr (GM-Modus): bei jedem neuen Pick zurücksetzen. Als State-
  // Anpassung beim Rendern statt im Effekt (kein zusätzlicher Render-Durchlauf).
  const clockKey = `${onClock}-${clockLen}`;
  const [lastClockKey, setLastClockKey] = useState(clockKey);
  if (clockKey !== lastClockKey) {
    setLastClockKey(clockKey);
    setTimeLeft(clockLen);
  }

  // Countdown herunterzählen, solange der Nutzer am Zug ist.
  useEffect(() => {
    const clockActive = mode === "gm" || (mode === "party" && isUserPick);
    if (finished || !clockActive || clockLen === 0 || fragtNeustart) return;
    if (timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [finished, mode, clockLen, timeLeft, isUserPick, fragtNeustart]);

  // Zeit abgelaufen -> automatisch den besten verfügbaren Spieler picken.
  useEffect(() => {
    const clockActive = mode === "gm" || (mode === "party" && isUserPick);
    if (finished || !clockActive || clockLen === 0 || timeLeft > 0) return;
    // Reaktion auf ein externes Ereignis (Uhr abgelaufen), daher bewusst im Effekt.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (available.length > 0) makePick(available[0]);
  }, [finished, mode, clockLen, timeLeft, available, makePick, isUserPick]);

  // Draft-Board mitführen: der aktuelle Pick bleibt im Kasten sichtbar, ohne
  // dass die Seite selbst springt.
  useEffect(() => {
    const box = boardRef.current;
    const row = box?.children[Math.min(onClock, teams.length - 1)] as HTMLElement | undefined;
    if (!box || !row) return;
    const top = row.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = Math.max(0, top - box.clientHeight / 2);
  }, [onClock, teams.length]);

  /** Eigener Pick: Der Knopf verschwindet danach, also den Fokus in der Liste halten. */
  function pickByUser(p: Player) {
    if (!isUserPick) return;
    makePick(p);
    setFragtNeustart(false);
    poolRef.current?.focus({ preventScroll: true });
  }

  // Letzter eigener Pick; „Pick zurück“ setzt den Draft auf diesen Stand.
  const isHumanSlot = (i: number) =>
    mode === "gm" || (mode === "team" ? yourSlots.has(i) : assignments[i] !== undefined);
  let lastHuman = -1;
  for (let i = onClock - 1; i >= 0 && lastHuman < 0; i--) if (isHumanSlot(i)) lastHuman = i;
  function undoPick() {
    if (lastHuman < 0) return;
    if (lastHuman === 0) speichereRoh(null);
    setFragtNeustart(false);
    setPicks((prev) => prev.map((p, i) => (i >= lastHuman ? null : p)));
    setOnClock(lastHuman);
  }

  const ansage = finished
    ? "Draft komplett."
    : isUserPick
      ? `${mode === "party" ? `Spieler ${assignments[onClock]} ist dran` : "Du bist dran"}: Pick ${onClock + 1}, ${teams[onClock].team}.`
      : "";

  function reset(toMode: Mode | null) {
    setMode(toMode);
    setYourTeam(null);
    setPicks(Array(teams.length).fill(null));
    setOnClock(0);
    setFilter("ALL");
    setQuery("");
    setAssignments({});
    setSetupPlayer(1);
    setTimeLeft(clockLen);
    setFragtNeustart(false);
  }

  function neuStarten() {
    // Vor dem ersten Pick liegt im Speicher noch der ältere Draft: stehen lassen.
    if (onClock > 0) speichereRoh(null);
    reset(mode);
  }

  function weitermachen(s: DraftStand) {
    setMode(s.mode);
    setYourTeam(s.yourTeam);
    setPicks(teams.map((_, i) => nachSlug.get(s.picks[i]) ?? null));
    setOnClock(s.picks.length);
    setHumanCount(s.humanCount);
    setAssignments(s.assignments);
    setCpuMs(s.cpuMs);
    setClockLen(s.clockLen);
  }

  const visibleAvailable = available.filter((p) => {
    const okPos = filter === "ALL" || p.position === filter;
    return okPos && passt(query, suchtexte.get(p.name)!);
  });

  // ---------- PNG EXPORT ----------
  const drawAndDownload = useCallback(
    (ratio: "4:5" | "9:16") => {
      const W = 1080;
      const H = ratio === "4:5" ? 1350 : 1920;
      const canvas = canvasRef.current ?? document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Hintergrund
      ctx.fillStyle = "#0b0d10";
      ctx.fillRect(0, 0, W, H);
      const grad = ctx.createRadialGradient(120, 60, 40, 120, 60, 900);
      grad.addColorStop(0, "rgba(238,112,20,0.14)");
      grad.addColorStop(1, "rgba(11,13,16,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const pad = 64;
      // Header
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#ee7014";
      ctx.font = "700 26px Archivo, sans-serif";
      ctx.fillText("NFL MOCK DRAFT", pad, 92);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "900 88px Archivo, sans-serif";
      ctx.fillText("2027", pad, 176);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 24px Archivo, sans-serif";
      const subtitle =
        mode === "team" && yourTeam != null
          ? `${teams[yourTeam].team} · GM-Edition`
          : mode === "party"
            ? `${humanCount} Personen · Community Mock`
            : "Runde 1 · GM-Modus";
      ctx.fillText(subtitle, pad, 214);

      // Rows
      const headerH = 250;
      const footerH = 70;
      const n = teams.length;
      const rowH = (H - headerH - footerH) / n;
      const showCollege = rowH >= 40;

      for (let i = 0; i < n; i++) {
        const p = picks[i];
        const y = headerH + i * rowH;
        const mine =
          (mode === "team" && yourSlots.has(i)) ||
          (mode === "party" && assignments[i] !== undefined);

        if (mine) {
          ctx.fillStyle = "rgba(238,112,20,0.10)";
          ctx.fillRect(pad - 16, y, W - 2 * (pad - 16), rowH - 4);
          ctx.fillStyle = "#ee7014";
          ctx.fillRect(pad - 16, y, 5, rowH - 4);
        }

        const midY = y + rowH / 2;
        // Pick number
        ctx.fillStyle = "#475569";
        ctx.font = "800 22px Archivo, sans-serif";
        ctx.textBaseline = "middle";
        ctx.fillText(String(i + 1).padStart(2, "0"), pad - 4, midY);

        // Team abbr
        ctx.fillStyle = "#64748b";
        ctx.font = "800 20px Archivo, sans-serif";
        ctx.fillText(teams[i].teamAbbr, pad + 52, midY);

        if (p) {
          // Position dot
          ctx.fillStyle = positionColor(p.position);
          ctx.beginPath();
          ctx.arc(pad + 140, midY, 6, 0, Math.PI * 2);
          ctx.fill();
          // Name
          ctx.fillStyle = "#f8fafc";
          ctx.font = `800 ${rowH >= 44 ? 28 : 22}px Archivo, sans-serif`;
          ctx.fillText(p.name, pad + 158, midY);
          // Pos · College (rechts)
          ctx.fillStyle = "#94a3b8";
          ctx.font = "600 20px Archivo, sans-serif";
          ctx.textAlign = "right";
          const right = showCollege ? `${p.position} · ${p.college}` : p.position;
          ctx.fillText(right, W - pad, midY);
          ctx.textAlign = "left";
        } else {
          ctx.fillStyle = "#334155";
          ctx.font = "600 22px Archivo, sans-serif";
          ctx.fillText("-", pad + 158, midY);
        }
        ctx.textBaseline = "alphabetic";
      }

      // Footer
      ctx.fillStyle = "#64748b";
      ctx.font = "600 22px Archivo, sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText(
        `${SITE_URL.replace(/^https?:\/\//, "")} · Reihenfolge: Stand ${getOrderMeta().datum}`,
        pad,
        H - footerH / 2
      );
      ctx.textAlign = "right";
      ctx.fillStyle = "#ee7014";
      ctx.fillText("Forstner Scouting", W - pad, H - footerH / 2);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";

      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `mock-draft-2027-${ratio.replace(":", "x")}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, "image/png");
    },
    [picks, teams, mode, yourTeam, yourSlots, assignments, humanCount]
  );

  // ---------- RENDER ----------
  if (mode === null) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        <GespeicherterDraft slots={teams} bekannt={bekannt} onWeiter={weitermachen} />
        <button
          onClick={() => reset("team")}
          className="card-lift group rounded-xl border border-border bg-surface p-8 text-left hover:border-primary/50"
        >
          <h2 className="mb-2 text-xl font-black uppercase tracking-tight text-foreground group-hover:text-primary">
            Ein Team draften
          </h2>
          <p className="text-sm text-muted">
            Wähle dein Team – die CPU übernimmt alle übrigen Picks. Du bist an
            jedem Pick deines Teams am Zug (die Jets etwa dreimal).
          </p>
        </button>
        <button
          onClick={() => reset("gm")}
          className="card-lift group rounded-xl border border-border bg-surface p-8 text-left hover:border-primary/50"
        >
          <h2 className="mb-2 text-xl font-black uppercase tracking-tight text-foreground group-hover:text-primary">
            GM-Modus · Alle 32 Picks
          </h2>
          <p className="text-sm text-muted">
            Du entscheidest jeden einzelnen Pick der ersten Runde und lädst dein
            Ergebnis als Social-Media-Bild (4:5 & 9:16) herunter.
          </p>
        </button>
        <button
          onClick={() => reset("party")}
          className="card-lift group rounded-xl border border-border bg-surface p-8 text-left hover:border-primary/50"
        >
          <h2 className="mb-2 text-xl font-black uppercase tracking-tight text-foreground group-hover:text-primary">
            Party-Modus · 2-6 Personen
          </h2>
          <p className="text-sm text-muted">
            Jede Person übernimmt eine Franchise, die CPU draftet den Rest.
            Perfekt für Podcasts und Livestreams.
          </p>
        </button>
      </div>
    );
  }

  if (mode === "party" && !partyReady) {
    return (
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
            Party-Setup
          </h2>
          <button
            onClick={() => reset(null)}
            className="text-xs uppercase tracking-wider text-muted hover:text-primary"
          >
            &larr; Zurück
          </button>
        </div>
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted">
            Personen:
          </span>
          {[2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={humanCount === n}
              aria-label={`${n} Personen`}
              onClick={() => {
                setHumanCount(n);
                setAssignments({});
                setSetupPlayer(1);
              }}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-bold",
                humanCount === n
                  ? "bg-primary text-background"
                  : "border border-border bg-surface text-muted hover:text-primary"
              )}
            >
              {n}
            </button>
          ))}
        </div>
        <p role="status" className="mb-3 text-sm font-bold text-foreground">
          Spieler {setupPlayer} von {humanCount}: Franchise wählen
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {teamGroups.map(({ team: t, slots }) => {
            const taken = assignments[slots[0]];
            return (
              <button
                key={t.teamAbbr}
                disabled={taken !== undefined}
                onClick={() => {
                  setAssignments((prev) => ({
                    ...prev,
                    ...Object.fromEntries(slots.map((i) => [i, setupPlayer])),
                  }));
                  setSetupPlayer((n) => n + 1);
                }}
                className={cn(
                  "rounded border px-3 py-3 text-left",
                  taken !== undefined
                    ? "border-primary/40 bg-primary-glow opacity-80"
                    : "card-lift border-border bg-surface hover:border-primary/50"
                )}
              >
                <p className="text-[10px] font-mono text-muted">
                  {slots.length > 1 ? "Picks" : "Pick"} {slots.map((i) => teams[i].pick).join(", ")}
                  {taken !== undefined && (
                    <span className="ml-1 font-bold text-primary">
                      P{taken}
                    </span>
                  )}
                </p>
                <p className="text-sm font-bold text-foreground">{t.team}</p>
                <p className="mt-1 truncate text-[10px] text-muted">
                  Bedarf: {t.needs.join(", ")}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (mode === "team" && yourTeam === null) {
    return (
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
            Wähle dein Team
          </h2>
          <button
            onClick={() => reset(null)}
            className="text-xs uppercase tracking-wider text-muted hover:text-primary"
          >
            ← Zurück
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {teamGroups.map(({ team: t, slots }) => (
            <button
              key={t.teamAbbr}
              onClick={() => setYourTeam(slots[0])}
              className="card-lift rounded border border-border bg-surface px-3 py-3 text-left hover:border-primary/50"
            >
              <p className="text-[10px] font-mono text-muted">
                {slots.length > 1 ? "Picks" : "Pick"} {slots.map((i) => teams[i].pick).join(", ")}
              </p>
              <p className="text-sm font-bold text-foreground">{t.team}</p>
              <p className="mt-1 truncate text-[10px] text-muted">
                Bedarf: {t.needs.join(", ")}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="sr-only" role="status">{ansage}</p>
      {/* Statusleiste */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted">
            {mode === "team"
              ? `Deine Franchise: ${teams[yourTeam!].team}`
              : mode === "party"
                ? `Party-Modus: ${humanCount} Personen, Rest CPU`
                : "GM-Modus: alle Picks"}
          </p>
          {!finished ? (
            <p className="text-lg font-black uppercase tracking-tight text-foreground">
              Pick {onClock + 1} ·{" "}
              <span className="text-primary">{teams[onClock].team}</span>
              {isUserPick ? (
                <span className="ml-2 inline-block whitespace-nowrap rounded-full bg-primary px-2.5 py-0.5 text-[10px] text-background">
                  {mode === "party"
                    ? `SPIELER ${assignments[onClock]} IST DRAN`
                    : "DU BIST DRAN"}
                </span>
              ) : (
                <span className="ml-2 animate-pulse text-xs text-muted">
                  CPU wählt…
                </span>
              )}
            </p>
          ) : (
            <p className="text-lg font-black uppercase tracking-tight text-accent text-glow-accent">
              Draft komplett
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* GM-Modus: Pick-Uhr */}
          {(mode === "gm" || (mode === "party" && isUserPick)) &&
            !finished &&
            clockLen > 0 && (
            <div
              className={cn(
                "rounded border px-4 py-2 text-center font-mono",
                timeLeft <= 10
                  ? "animate-pulse border-red-700 bg-red-700/10 text-red-700"
                  : timeLeft <= 30
                    ? "border-accent/50 bg-accent-glow text-accent"
                    : "border-border bg-surface text-foreground"
              )}
            >
              <span className="block text-[9px] uppercase tracking-widest text-muted">
                On the Clock
              </span>
              <span className="text-2xl font-black tabular-nums">
                {fmtClock(timeLeft)}
              </span>
            </div>
          )}
          {lastHuman >= 0 && (
            <button
              type="button"
              onClick={undoPick}
              className="rounded-full border border-border bg-surface px-5 py-2 text-xs font-bold uppercase tracking-wider text-muted hover:border-primary hover:text-primary"
            >
              Pick zurück
            </button>
          )}
          <button
            ref={neustartRef}
            type="button"
            onClick={() => (lastHuman >= 0 ? setFragtNeustart((f) => !f) : neuStarten())}
            aria-expanded={lastHuman >= 0 ? fragtNeustart : undefined}
            className="rounded-full border border-border bg-surface px-5 py-2 text-xs font-bold uppercase tracking-wider text-muted hover:border-primary hover:text-primary"
          >
            Neu starten
          </button>
        </div>
      </div>

      {fragtNeustart && (
        <div
          role="group"
          aria-labelledby="sim-neustart"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary-glow p-4"
        >
          <p id="sim-neustart" className="text-sm text-foreground">
            Diesen Draft verwerfen und neu starten? Deine bisherigen Picks gehen verloren.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={neuStarten}
              className="rounded-full bg-primary px-5 py-2 text-xs font-bold uppercase tracking-wider text-background hover:brightness-110"
            >
              Ja, verwerfen
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                setFragtNeustart(false);
                neustartRef.current?.focus();
              }}
              className="rounded-full border border-border bg-surface px-5 py-2 text-xs font-bold uppercase tracking-wider text-muted hover:border-primary hover:text-primary"
            >
              Abbrechen
            </button>
          </div>
        </div>
      )}

      {/* Einstellungen: CPU-Tempo (Team) / Pick-Uhr (GM) */}
      {!finished && (
        <div className="mb-5 flex flex-wrap items-center gap-2 rounded border border-border bg-surface/60 px-4 py-2.5">
          {mode !== "gm" && (
            <>
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted">
                CPU-Tempo:
              </span>
              {SPEED_OPTIONS.map((o) => (
                <button
                  key={o.label}
                  type="button"
                  aria-pressed={cpuMs === o.ms}
                  aria-label={`CPU-Tempo ${o.label}`}
                  onClick={() => setCpuMs(o.ms)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider",
                    cpuMs === o.ms
                      ? "bg-primary text-background"
                      : "border border-border bg-surface text-muted hover:text-primary"
                  )}
                >
                  {o.label}
                </button>
              ))}
            </>
          )}
          {mode !== "team" && (
            <>
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted">
                Pick-Uhr:
              </span>
              {CLOCK_OPTIONS.map((o) => (
                <button
                  key={o.label}
                  type="button"
                  aria-pressed={clockLen === o.s}
                  aria-label={`Pick-Uhr ${o.label}`}
                  onClick={() => {
                    setClockLen(o.s);
                    setTimeLeft(o.s);
                  }}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider",
                    clockLen === o.s
                      ? "bg-primary text-background"
                      : "border border-border bg-surface text-muted hover:text-primary"
                  )}
                >
                  {o.label}
                </button>
              ))}
              <span className="ml-1 text-[10px] text-muted">
                Läuft die Uhr ab, pickt automatisch der beste verfügbare Spieler.
              </span>
            </>
          )}
        </div>
      )}

      {/* Download-Leiste bei Fertigstellung */}
      {finished && (
        <div className="mb-6 rounded-lg border border-primary/30 bg-primary-glow p-5">
          <p className="mb-3 text-sm font-bold uppercase tracking-wider text-primary-dark">
            Als Social-Media-Bild herunterladen
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => drawAndDownload("4:5")}
              data-ga-event="simulator_export"
              data-ga-label="png_feed"
              className="rounded-full bg-primary px-6 py-3 text-xs font-bold uppercase tracking-wider text-background glow-primary hover:brightness-110"
            >
              PNG 4:5 (Feed)
            </button>
            <button
              onClick={() => drawAndDownload("9:16")}
              data-ga-event="simulator_export"
              data-ga-label="png_story"
              className="rounded-full bg-primary px-6 py-3 text-xs font-bold uppercase tracking-wider text-background glow-primary hover:brightness-110"
            >
              PNG 9:16 (Story)
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        {/* Draft-Board: auf dem Handy unter der Spielerliste, damit der eigene
            Pick ohne langes Scrollen erreichbar ist. */}
        <div className="order-2 lg:order-1">
          <h2 id="sim-board" className="mb-3 text-xs font-bold uppercase tracking-widest text-muted">
            Draft-Board
          </h2>
          <ol
            ref={boardRef}
            tabIndex={0}
            aria-labelledby="sim-board"
            className="flex max-h-[70vh] flex-col gap-1 overflow-y-auto pr-1"
          >
            {teams.map((t, i) => {
              const p = picks[i];
              const current = i === onClock && !finished;
              const mine =
          (mode === "team" && yourSlots.has(i)) ||
          (mode === "party" && assignments[i] !== undefined);
              return (
                <li
                  key={t.pick}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "grid grid-cols-[32px_44px_1fr] items-center gap-2 rounded border px-3 py-2",
                    current
                      ? "border-primary bg-primary-glow"
                      : "border-border bg-surface",
                    mine && "ring-1 ring-primary/40"
                  )}
                >
                  <span className="font-mono text-sm font-black text-muted">
                    {t.pick}
                  </span>
                  <span className="text-xs font-bold text-muted">
                    {t.teamAbbr}
                  </span>
                  {p ? (
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="h-2 w-2 flex-shrink-0 rounded-full"
                        style={{ backgroundColor: positionColor(p.position) }}
                      />
                      <span className="truncate text-sm font-bold text-foreground">
                        {p.name}
                      </span>
                      <span className="text-[10px] text-primary">
                        {p.position}
                      </span>
                    </span>
                  ) : (
                    <span className="text-xs text-muted">
                      {current ? "am Zug…" : "-"}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Verfügbare Spieler */}
        <div className="order-1 lg:order-2">
          <h2 id="sim-pool" className="mb-3 text-xs font-bold uppercase tracking-widest text-muted">
            Verfügbare Spieler{" "}
            {isUserPick && (
              <span className="text-primary">– antippen zum Picken</span>
            )}
          </h2>
          <input
            type="search"
            aria-label="Verfügbare Spieler oder College suchen"
            placeholder="Spieler / College suchen…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="mb-2 w-full rounded border border-border bg-background px-3 py-2 text-base text-foreground placeholder-muted outline-none focus:border-primary md:text-sm"
          />
          <div role="group" aria-label="Verfügbare Spieler nach Position filtern" className="mb-3 flex flex-wrap gap-1.5">
            {ALL_POS.map((pos) => (
              <button
                key={pos}
                type="button"
                aria-pressed={filter === pos}
                onClick={() => setFilter(pos)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider",
                  filter === pos
                    ? "bg-primary text-background"
                    : "border border-border bg-surface text-muted hover:text-primary"
                )}
              >
                {pos === "ALL" ? "Alle" : pos}
              </button>
            ))}
          </div>
          <div
            ref={poolRef}
            tabIndex={0}
            role="group"
            aria-labelledby="sim-pool"
            className="flex max-h-[60vh] flex-col gap-1 overflow-y-auto pr-1"
          >
            {visibleAvailable.map((p) => (
              <button
                key={p.name}
                type="button"
                disabled={!isUserPick}
                onClick={() => pickByUser(p)}
                className={cn(
                  "grid grid-cols-[36px_1fr_auto] items-center gap-2 rounded border px-3 py-2 text-left transition-all",
                  isUserPick
                    ? "border-border bg-surface hover:border-primary/50 hover:bg-surface-light"
                    : "cursor-default border-border/50 bg-surface/50 opacity-70"
                )}
              >
                <span className="font-mono text-xs font-black text-muted">
                  {p.ranking_overall ?? "–"}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-foreground">
                    {p.name}
                  </span>
                  <span className="block truncate text-[10px] text-muted">
                    {p.college}
                  </span>
                </span>
                <span
                  className="flex items-center gap-1.5 rounded bg-surface-light px-1.5 py-0.5 text-[11px] font-bold text-foreground"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: positionColor(p.position) }}
                  />
                  {p.position}
                </span>
              </button>
            ))}
            {visibleAvailable.length === 0 && (
              <p className="py-8 text-center text-sm text-muted">
                Keine verfügbaren Spieler für diesen Filter.
              </p>
            )}
          </div>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        Fertig? Zurück zum{" "}
        <Link href="/" className="text-primary underline">
          Draft Board
        </Link>
        .
      </p>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
