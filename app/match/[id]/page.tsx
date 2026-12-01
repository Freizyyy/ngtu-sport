"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { MatchRow } from "@/components/MatchRow";
import { SportGlyph } from "@/components/SportGlyph";
import { FacultyBadge, FormPips } from "@/components/TeamBadge";
import { Card, EmptyState, LiveChip, SectionHeading } from "@/components/ui";
import { faculty, sport } from "@/lib/data";
import { DURATION } from "@/lib/seed";
import { dayKey, fmtDateFull, fmtTime, fmtWeekdayFull, plural } from "@/lib/format";
import { facultyForm } from "@/lib/queries";
import { useSeason } from "@/lib/season";

export default function MatchPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : "";
  const { views, now, ready } = useSeason();

  const match = views.find((m) => m.id === id);

  const h2h = useMemo(() => {
    if (!match) return [];
    return views
      .filter(
        (m) =>
          m.id !== match.id &&
          m.sport === match.sport &&
          m.status === "finished" &&
          [m.home, m.away].includes(match.home) &&
          [m.home, m.away].includes(match.away) &&
          m.home !== m.away,
      )
      .sort((a, b) => b.startsAt - a.startsAt)
      .slice(0, 5);
  }, [views, match]);

  const sameDay = useMemo(() => {
    if (!match) return [];
    return views
      .filter((m) => m.id !== match.id && dayKey(m.startsAt) === dayKey(match.startsAt))
      .sort((a, b) => a.startsAt - b.startsAt)
      .slice(0, 8);
  }, [views, match]);

  if (!ready) return <div className="h-72 animate-pulse rounded-[18px] bg-surface-2" />;

  if (!match) {
    return (
      <div className="space-y-4">
        <EmptyState title="Матч не найден" hint="Возможно, ссылка устарела после смены дня." />
        <Link href="/schedule" className="text-[12.5px] font-medium text-brand hover:underline">
          Открыть календарь
        </Link>
      </div>
    );
  }

  const sp = sport(match.sport);
  const home = faculty(match.home);
  const away = faculty(match.away);
  const duration = DURATION[sp.format];
  const edited = match.played;
  const homeWin = match.status === "finished" && (match.finalHome ?? 0) > (match.finalAway ?? 0);
  const awayWin = match.status === "finished" && (match.finalAway ?? 0) > (match.finalHome ?? 0);

  return (
    <div className="space-y-5">
      <Link href={`/sports/${match.sport}`} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted hover:text-brand">
        ← {sp.name}
      </Link>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5 text-[11.5px] text-muted">
          <span className="flex items-center gap-1.5 font-medium">
            <SportGlyph sport={match.sport} size={13} />
            {sp.stage}
          </span>
          <span className="tnum">
            {fmtDateFull(match.startsAt)} · {fmtWeekdayFull(match.startsAt)} · {fmtTime(match.startsAt)} НСК
          </span>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-6 sm:gap-4 sm:px-6">
          <Link href={`/teams/${match.home}`} className="flex flex-col items-center gap-2 text-center">
            <FacultyBadge slug={match.home} size={54} />
            <span className={`text-[13px] ${homeWin ? "font-bold" : "font-medium"}`}>{home.name}</span>
            <span className="hidden text-[10.5px] text-muted sm:block">{home.full}</span>
          </Link>

          <div className="text-center">
            {match.status === "scheduled" ? (
              <>
                <div className="tnum text-[22px] font-bold sm:text-[26px]">{fmtTime(match.startsAt)}</div>
                <div className="text-[10.5px] uppercase tracking-wide text-muted">начало</div>
              </>
            ) : (
              <>
                <div className="tnum text-[30px] font-bold leading-none tracking-tight sm:text-[38px]">
                  {match.finalHome} : {match.finalAway}
                </div>
                <div className="mt-1.5 flex justify-center">
                  {match.status === "live" ? (
                    <LiveChip minute={match.minute} />
                  ) : (
                    <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-muted">
                      Завершён
                    </span>
                  )}
                </div>
              </>
            )}
          </div>

          <Link href={`/teams/${match.away}`} className="flex flex-col items-center gap-2 text-center">
            <FacultyBadge slug={match.away} size={54} />
            <span className={`text-[13px] ${awayWin ? "font-bold" : "font-medium"}`}>{away.name}</span>
            <span className="hidden text-[10.5px] text-muted sm:block">{away.full}</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 divide-x divide-line border-t border-line text-center">
          <div className="px-3 py-2.5">
            <div className="text-[10px] uppercase tracking-wide text-muted">Форма {home.name}</div>
            <div className="mt-1 flex justify-center">
              <FormPips form={facultyForm(match.home, views)} />
            </div>
          </div>
          <div className="px-3 py-2.5">
            <div className="text-[10px] uppercase tracking-wide text-muted">Форма {away.name}</div>
            <div className="mt-1 flex justify-center">
              <FormPips form={facultyForm(match.away, views)} />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <section>
            <SectionHeading
              title="Ход матча"
              subtitle={
                match.status === "scheduled"
                  ? "Матч ещё не начался"
                  : match.status === "live"
                    ? `Идёт ${match.minute}′ из ${duration}`
                    : "События по протоколу"
              }
            />
            <Card className="p-4">
              {match.status === "scheduled" ? (
                <div className="space-y-2 text-[12.5px] text-muted">
                  <p>
                    Начало в {fmtTime(match.startsAt)} НСК. Площадка: {match.venue}.
                  </p>
                  <p>
                    Счёт появится здесь, когда представитель факультета внесёт его в{" "}
                    <Link href="/account" className="font-medium text-brand hover:underline">
                      личном кабинете
                    </Link>
                    .
                  </p>
                </div>
              ) : edited ? (
                <p className="text-[12.5px] text-muted">
                  Результат внесён представителем факультета в личном кабинете.
                </p>
              ) : (
                <ol className="relative space-y-3 border-l border-line pl-4">
                  {match.events.map((e, i) => (
                    <li key={i} className="relative">
                      <span
                        className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ring-2 ring-surface"
                        style={{ background: e.side === "home" ? home.accent : away.accent }}
                      />
                      <div className="flex items-baseline justify-between gap-3">
                        <div className="min-w-0">
                          <span className="tnum mr-2 text-[11px] font-semibold text-muted">
                            {e.minute}′
                          </span>
                          <span className="text-[12.5px] font-medium">
                            {e.player ? `${e.player} · ` : ""}
                            {e.text}
                          </span>
                        </div>
                        <span className="shrink-0 text-[11px] font-semibold" style={{ color: e.side === "home" ? home.accent : away.accent }}>
                          {e.side === "home" ? home.name : away.name}
                        </span>
                      </div>
                    </li>
                  ))}
                  {match.events.length === 0 ? (
                    <li className="text-[12.5px] text-muted">Событий не зафиксировано.</li>
                  ) : null}
                </ol>
              )}
            </Card>
          </section>

          <section>
            <SectionHeading title="Личные встречи" subtitle={`Прошлые матчи в ${sp.name.toLowerCase()}`} />
            <Card className="overflow-hidden">
              {h2h.length ? (
                h2h.map((m) => <MatchRow key={m.id} match={m} showDate />)
              ) : (
                <p className="px-4 py-5 text-[12px] text-muted">Раньше эти сборные не встречались.</p>
              )}
            </Card>
          </section>
        </div>

        <aside className="space-y-5">
          <Card className="p-4">
            <h2 className="text-[14px] font-semibold">Информация</h2>
            <dl className="mt-2 space-y-1.5 text-[12.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Вид</dt>
                <dd className="font-medium">{sp.name}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Тур</dt>
                <dd className="tnum font-medium">{match.round + 1} из 9</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Площадка</dt>
                <dd className="text-right font-medium">{match.venue}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Зачёт</dt>
                <dd className="font-medium">
                  {sp.pointsWin} {plural(sp.pointsWin, "очко", "очка", "очков")} за победу
                </dd>
              </div>
            </dl>
          </Card>

          <section>
            <SectionHeading title="Ещё в этот день" />
            <Card className="p-1.5">
              {sameDay.length ? (
                sameDay.map((m) => (
                  <Link
                    key={m.id}
                    href={`/match/${m.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 transition hover:bg-surface-2"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="grid h-5 w-5 shrink-0 place-items-center rounded text-white"
                        style={{ background: sport(m.sport).accent }}
                      >
                        <SportGlyph sport={m.sport} size={11} />
                      </span>
                      <span className="truncate text-[11.5px]">
                        {faculty(m.home).name} — {faculty(m.away).name}
                      </span>
                    </span>
                    <span className="tnum shrink-0 text-[11px] text-muted">
                      {m.status === "scheduled" ? fmtTime(m.startsAt) : `${m.finalHome}:${m.finalAway}`}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="px-2 py-2 text-[11.5px] text-muted">Других матчей нет.</p>
              )}
            </Card>
          </section>
        </aside>
      </div>
    </div>
  );
}
