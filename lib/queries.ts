import { FACULTIES, SPORTS, sport } from "./data";
import { DURATION } from "./seed";
import type { Match, MatchStatus, MatchView, MedalRow, StandingRow } from "./types";

export function resolveMatch(m: Match, now: number): MatchView {
  const sp = sport(m.sport);
  const duration = DURATION[sp.format] * 60_000;
  let status: MatchStatus;
  if (m.played) status = "finished";
  else if (m.startsAt > now) status = "scheduled";
  else if (now - m.startsAt < duration) status = "live";
  else status = "scheduled";

  const shown = status === "finished" || status === "live";
  const minute =
    status === "live"
      ? Math.max(1, Math.min(DURATION[sp.format], Math.round((now - m.startsAt) / 60_000)))
      : undefined;

  return {
    ...m,
    status,
    minute,
    finalHome: shown ? m.homeScore : undefined,
    finalAway: shown ? m.awayScore : undefined,
  };
}

export function resolveAll(matches: Match[], now: number): MatchView[] {
  return matches.map((m) => resolveMatch(m, now));
}

export function standings(sportSlug: string, views: MatchView[]): StandingRow[] {
  const sp = sport(sportSlug);
  const rows = new Map<string, StandingRow & { history: { ts: number; res: "W" | "D" | "L" }[] }>();
  FACULTIES.forEach((f) =>
    rows.set(f.slug, {
      faculty: f.slug,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      scored: 0,
      conceded: 0,
      diff: 0,
      points: 0,
      form: [],
      history: [],
    }),
  );

  views
    .filter((m) => m.sport === sportSlug && m.status === "finished")
    .forEach((m) => {
      const h = rows.get(m.home);
      const a = rows.get(m.away);
      if (!h || !a) return;
      const hs = m.finalHome ?? 0;
      const as = m.finalAway ?? 0;
      h.played++;
      a.played++;
      h.scored += hs;
      h.conceded += as;
      a.scored += as;
      a.conceded += hs;
      if (hs > as) {
        h.won++;
        a.lost++;
        h.points += sp.pointsWin;
        h.history.push({ ts: m.startsAt, res: "W" });
        a.history.push({ ts: m.startsAt, res: "L" });
      } else if (hs < as) {
        a.won++;
        h.lost++;
        a.points += sp.pointsWin;
        a.history.push({ ts: m.startsAt, res: "W" });
        h.history.push({ ts: m.startsAt, res: "L" });
      } else {
        h.drawn++;
        a.drawn++;
        h.points += sp.pointsDraw;
        a.points += sp.pointsDraw;
        h.history.push({ ts: m.startsAt, res: "D" });
        a.history.push({ ts: m.startsAt, res: "D" });
      }
    });

  return [...rows.values()]
    .map((r) => {
      const { history, ...rest } = r;
      return {
        ...rest,
        diff: rest.scored - rest.conceded,
        form: history
          .sort((a, b) => a.ts - b.ts)
          .slice(-5)
          .map((x) => x.res),
      };
    })
    .sort((a, b) => b.points - a.points || b.diff - a.diff || a.faculty.localeCompare(b.faculty));
}

export function medalTable(views: MatchView[]): MedalRow[] {
  const rows = new Map<string, MedalRow>();
  FACULTIES.forEach((f) =>
    rows.set(f.slug, {
      faculty: f.slug,
      gold: 0,
      silver: 0,
      bronze: 0,
      total: 0,
      score: 0,
      bySport: {},
    }),
  );

  SPORTS.forEach((sp) => {
    const table = standings(sp.slug, views).filter((r) => r.played >= 3);
    if (table.length < 3) return;
    const podium: ("gold" | "silver" | "bronze")[] = ["gold", "silver", "bronze"];
    podium.forEach((medal, idx) => {
      const row = rows.get(table[idx].faculty);
      if (!row) return;
      row[medal]++;
      row.total++;
      row.bySport[sp.slug] = medal;
    });
  });

  return [...rows.values()]
    .map((r) => ({ ...r, score: r.gold * 3 + r.silver * 2 + r.bronze }))
    .sort((a, b) => b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze);
}

export type ScorerRow = { player: string; faculty: string; goals: number; matches: number };

export function topScorers(sportSlug: string, views: MatchView[], limit = 8): ScorerRow[] {
  const map = new Map<string, ScorerRow>();
  views
    .filter((m) => m.sport === sportSlug && m.status === "finished")
    .forEach((m) => {
      m.events
        .filter((e) => e.kind === "goal" && e.player)
        .forEach((e) => {
          const facultySlug = e.side === "home" ? m.home : m.away;
          const key = `${e.player}|${facultySlug}`;
          const row = map.get(key) ?? { player: e.player as string, faculty: facultySlug, goals: 0, matches: 0 };
          row.goals++;
          map.set(key, row);
        });
    });
  return [...map.values()].sort((a, b) => b.goals - a.goals).slice(0, limit);
}

export function facultyForm(facultySlug: string, views: MatchView[]): ("W" | "D" | "L")[] {
  return views
    .filter(
      (m) => m.status === "finished" && (m.home === facultySlug || m.away === facultySlug),
    )
    .slice(-5)
    .map((m) => {
      const hs = m.finalHome ?? 0;
      const as = m.finalAway ?? 0;
      const isHome = m.home === facultySlug;
      const own = isHome ? hs : as;
      const opp = isHome ? as : hs;
      return own > opp ? "W" : own < opp ? "L" : "D";
    });
}

export function scoreLine(m: MatchView): string {
  if (m.status === "scheduled") return "";
  return `${m.finalHome} : ${m.finalAway}`;
}
