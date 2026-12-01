"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { resolveAll } from "./queries";
import type { Match, MatchView } from "./types";

type SeasonState = {
  ready: boolean;
  now: number;
  matches: Match[];
  views: MatchView[];
  refresh: () => Promise<void>;
};

const SeasonContext = createContext<SeasonState | null>(null);

export function SeasonProvider({
  children,
  initialNow,
}: {
  children: React.ReactNode;
  initialNow?: number;
}) {
  const [now, setNow] = useState(() => initialNow ?? Date.now());
  const [matches, setMatches] = useState<Match[]>([]);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/matches", { cache: "no-store" });
      const data = (await res.json()) as { matches?: Match[] };
      setMatches(Array.isArray(data.matches) ? data.matches : []);
    } catch {
      setMatches([]);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    setNow(Date.now());
    void refresh();
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    const poll = setInterval(() => void refresh(), 60_000);
    return () => {
      clearInterval(tick);
      clearInterval(poll);
    };
  }, [refresh]);

  const views = useMemo(() => resolveAll(matches, now), [matches, now]);

  const value: SeasonState = { ready, now, matches, views, refresh };

  return <SeasonContext.Provider value={value}>{children}</SeasonContext.Provider>;
}

export function useSeason(): SeasonState {
  const ctx = useContext(SeasonContext);
  if (!ctx) throw new Error("useSeason must be used inside SeasonProvider");
  return ctx;
}
