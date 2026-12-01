import Link from "next/link";
import { faculty, sport } from "@/lib/data";
import { fmtDate, fmtTime } from "@/lib/format";
import type { MatchView } from "@/lib/types";
import { FacultyBadge } from "./TeamBadge";
import { SportGlyph, SportTile } from "./SportGlyph";
import { LiveChip } from "./ui";

function TeamLine({
  slug,
  score,
  other,
  status,
  home,
}: {
  slug: string;
  score?: number;
  other?: number;
  status: string;
  home: boolean;
}) {
  const f = faculty(slug);
  const isWinner =
    status === "finished" && score !== undefined && other !== undefined && score > other;
  const isLoser =
    status === "finished" && score !== undefined && other !== undefined && score < other;
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <FacultyBadge slug={slug} size={home ? 24 : 24} />
        <span
          className={`truncate text-[13px] ${isWinner ? "font-semibold text-ink" : isLoser ? "text-muted" : "font-medium text-ink"}`}
        >
          {f.name}
        </span>
        <span className="hidden truncate text-[10.5px] text-muted xl:inline">
          {f.full}
        </span>
      </div>
      <span
        className={`tnum shrink-0 text-[14px] ${
          status === "scheduled"
            ? "text-muted"
            : isWinner
              ? "font-bold text-ink"
              : "font-semibold text-muted"
        }`}
      >
        {status === "scheduled" ? "–" : score}
      </span>
    </div>
  );
}

export function MatchRow({
  match,
  showDate = false,
  showSport = true,
}: {
  match: MatchView;
  showDate?: boolean;
  showSport?: boolean;
}) {
  const sp = sport(match.sport);
  return (
    <Link
      href={`/match/${match.id}`}
      className="group flex items-start gap-3 border-b border-line/70 px-3.5 py-2.5 transition last:border-0 hover:bg-surface-2/60"
    >
      <div className="flex w-[64px] shrink-0 flex-col justify-start gap-1 pt-0.5 leading-tight">
        {match.status === "live" ? (
          <LiveChip minute={match.minute} />
        ) : match.status === "scheduled" ? (
          <span className="tnum whitespace-nowrap text-[12.5px] font-semibold leading-tight text-ink">
            {fmtTime(match.startsAt)}
          </span>
        ) : (
          <span className="whitespace-nowrap text-[11px] font-semibold leading-tight text-muted">Итог</span>
        )}
        {showDate ? (
          <span className="whitespace-nowrap text-[10px] leading-tight text-muted">
            {fmtDate(match.startsAt)}
          </span>
        ) : null}
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        {showSport ? (
          <div className="mb-1 flex min-w-0 items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
            <SportGlyph sport={match.sport} size={12} />
            <span className="truncate">{sp.name}</span>
          </div>
        ) : null}
        <TeamLine slug={match.home} score={match.finalHome} other={match.finalAway} status={match.status} home />
        <TeamLine slug={match.away} score={match.finalAway} other={match.finalHome} status={match.status} home={false} />
      </div>

      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-2 text-muted transition group-hover:text-brand">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}

export function MatchMini({ match }: { match: MatchView }) {
  const sp = sport(match.sport);
  return (
    <Link
      href={`/match/${match.id}`}
      className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition hover:bg-surface-2"
    >
      <span className="flex min-w-0 items-center gap-2">
        <SportTile sport={match.sport} size={24} />
        <span className="truncate text-[12px] font-medium">
          {faculty(match.home).name} — {faculty(match.away).name}
        </span>
      </span>
      <span className="tnum shrink-0 text-[11.5px] text-muted">
        {match.status === "scheduled"
          ? fmtTime(match.startsAt)
          : `${match.finalHome}:${match.finalAway}`}
      </span>
    </Link>
  );
}
