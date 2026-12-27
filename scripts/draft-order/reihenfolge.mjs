// Regeln rund um data/nfl-teams.json, die einzige gepflegte Quelle der
// Draft-Reihenfolge. Genutzt von data:check, data:order und den Tests.

export const SAISON_MAX_TAGE = 8;
export const SONST_MAX_TAGE = 14;

const tage = (von, bis) => Math.round((Date.parse(bis) - Date.parse(von)) / 864e5);

/** 1. September bis 15. Februar: Tabelle und Playoffs verschieben die Picks. */
export function inSaison(datum) {
  const md = datum.slice(5);
  return md >= "09-01" || md <= "02-15";
}

/** Alter in Tagen, wenn der Stand zu alt ist, sonst null. */
export function veraltetSeit(stand, heute) {
  const alter = tage(stand, heute);
  return alter > (inSaison(heute) ? SAISON_MAX_TAGE : SONST_MAX_TAGE) ? alter : null;
}

/** Pick -> { team, von }: heutiger Inhaber und Team, dessen Bilanz den Platz bestimmt. */
export function pickListe(teams) {
  const liste = [];
  for (const t of teams) for (const nr of t.picks) liste.push({ pick: nr, team: t, von: t });
  for (const t of teams)
    for (const x of t.traded_away) {
      const p = liste.find((e) => e.pick === x.pick);
      if (p) p.von = t;
    }
  return liste.sort((a, b) => a.pick - b.pick);
}

const quote = (record) => {
  const [s, n, u = 0] = record.split("-").map(Number);
  return (s + u / 2) / (s + n + u);
};

/** Widersprüche in den Teamdaten, leer = in Ordnung. */
export function reihenfolgeFehler(teams) {
  const f = [];
  const liste = pickListe(teams);
  if (liste.length !== 32 || liste.some((e, i) => e.pick !== i + 1))
    return [`Picks sind nicht genau 1 bis 32: ${liste.map((e) => e.pick).join(", ")}`];
  for (const t of teams) {
    for (const x of t.traded_away)
      if (liste[x.pick - 1].team.teamAbbr !== x.to)
        f.push(`Pick ${x.pick}: ${t.teamAbbr} gibt ihn an ${x.to} ab, geführt wird er bei ${liste[x.pick - 1].team.teamAbbr}`);
    const eigene = liste.filter((e) => e.von === t).length;
    if (eigene !== 1) f.push(`${t.teamAbbr}: ${eigene} ursprüngliche Erstrundenpicks statt einem (Trade fehlt oder ist doppelt)`);
  }
  // Plätze 1 bis 18 (keine Playoffs) folgen der Siegquote, danach zählen die Playoffs.
  for (let i = 1; i < 18; i++)
    if (quote(liste[i].von.record) < quote(liste[i - 1].von.record) - 1e-9)
      f.push(`Pick ${i + 1}: ${liste[i].von.teamAbbr} (${liste[i].von.record}) steht hinter ${liste[i - 1].von.teamAbbr} (${liste[i - 1].von.record})`);
  return f;
}

/** Inhalt von data/draft-teams.json (Abzug für Skripte außerhalb der Website). */
export function abzug(teams) {
  return pickListe(teams).map(({ pick, team }) => ({ pick, team: team.team, teamAbbr: team.teamAbbr, needs: team.needs }));
}
