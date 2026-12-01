export type SportFormat = "goals" | "points" | "sets" | "duel";

export type Sport = {
  slug: string;
  name: string;
  short: string;
  format: SportFormat;
  hasDraw: boolean;
  pointsWin: number;
  pointsDraw: number;
  stage: string;
  unit: string;
  accent: string;
  venue: string;
  players: number;
  description: string;
};

export type Faculty = {
  slug: string;
  name: string;
  full: string;
  accent: string;
};

export type MatchEvent = {
  minute: number;
  kind: "goal" | "point" | "set" | "card";
  side: "home" | "away";
  player?: string;
  text: string;
};

export type Match = {
  id: string;
  sport: string;
  round: number;
  home: string;
  away: string;
  startsAt: number;
  homeScore: number;
  awayScore: number;
  played: boolean;
  events: MatchEvent[];
  venue: string;
};

export type MatchStatus = "scheduled" | "live" | "finished";

export type MatchView = Match & {
  status: MatchStatus;
  minute?: number;
  finalHome?: number;
  finalAway?: number;
};

export type Override = {
  homeScore: number;
  awayScore: number;
  status: "finished" | "live";
};

export type StandingRow = {
  faculty: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  scored: number;
  conceded: number;
  diff: number;
  points: number;
  form: ("W" | "D" | "L")[];
};

export type MedalRow = {
  faculty: string;
  gold: number;
  silver: number;
  bronze: number;
  total: number;
  score: number;
  bySport: Record<string, "gold" | "silver" | "bronze">;
};
