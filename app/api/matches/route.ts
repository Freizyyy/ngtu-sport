import { NextResponse } from "next/server";
import { FACULTIES, SPORTS, sport } from "@/lib/data";
import { isCabinetUser } from "@/lib/auth";
import { readMatches, writeMatches } from "@/lib/store";
import type { Match } from "@/lib/types";

export const dynamic = "force-dynamic";

const facultySlugs = new Set(FACULTIES.map((f) => f.slug));
const sportSlugs = new Set(SPORTS.map((s) => s.slug));

export async function GET() {
  return NextResponse.json({ matches: await readMatches() });
}

export async function POST(request: Request) {
  if (!(await isCabinetUser())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as
    | { sport?: string; home?: string; away?: string; startsAt?: number }
    | null;
  if (!body) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const { sport: sportSlug, home, away, startsAt } = body;
  if (!sportSlug || !sportSlugs.has(sportSlug))
    return NextResponse.json({ error: "unknown sport" }, { status: 400 });
  if (!home || !away || !facultySlugs.has(home) || !facultySlugs.has(away) || home === away)
    return NextResponse.json({ error: "bad teams" }, { status: 400 });
  if (typeof startsAt !== "number" || !Number.isFinite(startsAt))
    return NextResponse.json({ error: "bad date" }, { status: 400 });

  const matches = await readMatches();
  const sp = sport(sportSlug);
  const round = matches.filter((m) => m.sport === sportSlug).length + 1;
  const match: Match = {
    id: `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    sport: sportSlug,
    round,
    home,
    away,
    startsAt,
    homeScore: 0,
    awayScore: 0,
    played: false,
    events: [],
    venue: sp.venue,
  };
  matches.push(match);
  await writeMatches(matches);
  return NextResponse.json({ match }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await isCabinetUser())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as
    | { id?: string; homeScore?: number | null; awayScore?: number | null }
    | null;
  if (!body?.id) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const matches = await readMatches();
  const target = matches.find((m) => m.id === body.id);
  if (!target) return NextResponse.json({ error: "not found" }, { status: 404 });

  if (body.homeScore == null && body.awayScore == null) {
    target.played = false;
    target.homeScore = 0;
    target.awayScore = 0;
  } else {
    const home = Number(body.homeScore);
    const away = Number(body.awayScore);
    if (!Number.isInteger(home) || !Number.isInteger(away) || home < 0 || away < 0 || home > 999 || away > 999)
      return NextResponse.json({ error: "bad score" }, { status: 400 });
    target.homeScore = home;
    target.awayScore = away;
    target.played = true;
  }

  await writeMatches(matches);
  return NextResponse.json({ match: target });
}

export async function DELETE(request: Request) {
  if (!(await isCabinetUser())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const matches = await readMatches();
  const rest = matches.filter((m) => m.id !== id);
  if (rest.length === matches.length) return NextResponse.json({ error: "not found" }, { status: 404 });
  await writeMatches(rest);
  return NextResponse.json({ ok: true });
}
