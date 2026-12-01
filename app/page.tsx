"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MatchRow, MatchMini } from "@/components/MatchRow";
import { MedalTable } from "@/components/tables";
import { Card, EmptyState, SectionHeading } from "@/components/ui";
import { SportGlyph } from "@/components/SportGlyph";
import { SPORTS, sport } from "@/lib/data";
import { DAY, dayKey, dayLabel, fmtDate, fmtTime, plural, startOfNskDay } from "@/lib/format";
import { medalTable } from "@/lib/queries";
import { onAccent } from "@/lib/contrast";
import { useSeason } from "@/lib/season";

function Hero({
  totalMatches,
  liveCount,
}: {
  totalMatches: number;
  liveCount: number;
}) {
  return (
    <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-[#781c33] via-[#bd0040] to-[#f20f38] p-5 text-white sm:p-6">
      <div
        className="pointer-events-none absolute -right-10 -top-12 h-56 w-56 opacity-25"
        aria-hidden="true"
      >
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <path d="M0 100 100 0v100Z" fill="#ffab00" />
          <path d="M100 100 55 100 100 55Z" fill="#00cc73" />
        </svg>
      </div>
      <div className="relative">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em]">
          <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-white" />
          Спартакиада НЭТИ · 2026/27
        </div>
        <h1 className="max-w-md text-[22px] font-bold leading-tight tracking-tight sm:text-[26px]">
          Весь спорт НГТУ в одном месте
        </h1>
        <p className="mt-1.5 max-w-md text-[12.5px] leading-relaxed text-white/80">
          {SPORTS.length} видов спорта, {totalMatches} матчей сезона и медальный зачёт десяти
          факультетов и институтов.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link
            href="/schedule"
            className="keep-brand rounded-full bg-white px-3.5 py-2 text-[12.5px] font-semibold text-brand transition hover:bg-white/90"
          >
            Календарь матчей
          </Link>
          <Link
            href="/medals"
            className="rounded-full border border-white/40 px-3.5 py-2 text-[12.5px] font-semibold text-white transition hover:bg-white/10"
          >
            Медальный зачёт
          </Link>
          {liveCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1.5 text-[11.5px] font-semibold">
              <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-[#00cc73]" />
              {liveCount} {plural(liveCount, "матч идёт", "матча идут", "матчей идут")} сейчас
            </span>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4">
      <div className="h-[178px] animate-pulse rounded-[18px] bg-surface-2" />
      <div className="h-[64px] animate-pulse rounded-[18px] bg-surface-2" />
      <div className="h-[280px] animate-pulse rounded-[18px] bg-surface-2" />
    </div>
  );
}

export default function HomePage() {
  const { ready, views, now } = useSeason();
  const [selected, setSelected] = useState<number | null>(null);
  const [sportFilter, setSportFilter] = useState<string>("all");

  const today = startOfNskDay(now);
  const activeDay = selected ?? dayKey(now);

  const days = useMemo(
    () => Array.from({ length: 9 }, (_, i) => today + (i - 1) * DAY),
    [today],
  );

  const bySport = useMemo(
    () => (sportFilter === "all" ? views : views.filter((m) => m.sport === sportFilter)),
    [views, sportFilter],
  );

  const live = useMemo(() => bySport.filter((m) => m.status === "live"), [bySport]);

  const dayMatches = useMemo(
    () =>
      bySport
        .filter((m) => dayKey(m.startsAt) === activeDay)
        .sort((a, b) => a.startsAt - b.startsAt),
    [bySport, activeDay],
  );

  const recent = useMemo(
    () =>
      bySport
        .filter((m) => m.status === "finished" && dayKey(m.startsAt) < activeDay)
        .sort((a, b) => b.startsAt - a.startsAt)
        .slice(0, 6),
    [bySport, activeDay],
  );

  const upcoming = useMemo(
    () =>
      bySport
        .filter((m) => m.status === "scheduled" && dayKey(m.startsAt) > activeDay)
        .sort((a, b) => a.startsAt - b.startsAt)
        .slice(0, 6),
    [bySport, activeDay],
  );

  const medals = useMemo(() => medalTable(views), [views]);

  if (!ready) return <Skeleton />;

  return (
    <div className="space-y-5">
      <Hero
        totalMatches={views.length}
        liveCount={views.filter((m) => m.status === "live").length}
      />

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSportFilter("all")}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-medium transition ${
            sportFilter === "all"
              ? "border-transparent bg-ink text-bg"
              : "border-line bg-surface text-muted hover:text-ink"
          }`}
        >
          Все виды
        </button>
        {SPORTS.map((sp) => {
          const active = sportFilter === sp.slug;
          return (
            <button
              key={sp.slug}
              type="button"
              onClick={() => setSportFilter(sp.slug)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition ${
                active
                  ? "border-transparent"
                  : "border-line bg-surface text-muted hover:text-ink"
              }`}
              style={
                active
                  ? { background: sp.accent, color: onAccent(sp.accent) }
                  : undefined
              }
            >
              <SportGlyph sport={sp.slug} size={13} />
              {sp.short}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_322px]">
        <div className="min-w-0 space-y-5">
          <Card className="p-2">
            <div className="flex gap-1 overflow-x-auto no-scrollbar">
              {days.map((ts) => {
                const key = dayKey(ts);
                const active = key === activeDay;
                const count = bySport.filter((m) => dayKey(m.startsAt) === key).length;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelected(key)}
                    className={`min-w-[62px] flex-1 rounded-[13px] px-2 py-2 text-center transition ${
                      active ? "bg-brand text-white" : "hover:bg-surface-2"
                    }`}
                    aria-pressed={active}
                  >
                    <span className={`block text-[11px] uppercase ${active ? "text-white" : "text-muted"}`}>
                      {dayLabel(ts, now).split(",")[0].slice(0, 7)}
                    </span>
                    <span className={`tnum block text-[15px] font-bold ${active ? "text-white" : "text-ink"}`}>
                      {Number(fmtDate(ts).split(" ")[0])}
                    </span>
                    <span className={`block text-[10px] ${active ? "text-white" : "text-muted"}`}>
                      {count ? `${count} матч.` : "—"}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <section>
            <SectionHeading
              title="Идёт сейчас"
              subtitle={
                live.length
                  ? live.length === 1
                    ? "1 матч в прямом эфире"
                    : `${live.length} матча в прямом эфире`
                  : "Сейчас игр нет — расписание дня ниже"
              }
            />
            <Card className="overflow-hidden">
              {live.length ? (
                live.slice(0, 6).map((m) => <MatchRow key={m.id} match={m} />)
              ) : (
                <div className="flex items-center gap-2.5 px-3.5 py-3 text-[12.5px] text-muted">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-muted" />
                  Ни одна игра не идёт прямо сейчас. Матчи появятся здесь, когда их добавят в кабинете.
                </div>
              )}
            </Card>
          </section>

          <section>
            <SectionHeading
              title={`Матчи · ${dayLabel(today + (activeDay - dayKey(today)) * DAY, now)}`}
              subtitle={
                dayMatches.length
                  ? `${dayMatches.length} ${plural(dayMatches.length, "матч", "матча", "матчей")} в расписании`
                  : "На этот день матчей нет"
              }
              action="Весь календарь"
              href="/schedule"
            />
            {dayMatches.length ? (
              <Card className="overflow-hidden">
                {dayMatches.map((m) => (
                  <MatchRow key={m.id} match={m} />
                ))}
              </Card>
            ) : (
              <EmptyState
                title="Свободный день"
                hint={`Выберите другую дату или вид спорта — в сезоне ${views.length} матчей.`}
              />
            )}
          </section>

          <div className="grid gap-5 sm:grid-cols-2">
            <section>
              <SectionHeading title="Последние результаты" />
              <Card className="p-1.5">
                {recent.length ? (
                  recent.map((m) => <MatchMini key={m.id} match={m} />)
                ) : (
                  <p className="px-2 py-3 text-[12px] text-muted">Пока нет завершённых матчей.</p>
                )}
              </Card>
            </section>
            <section>
              <SectionHeading title="Ближайшие матчи" />
              <Card className="p-1.5">
                {upcoming.length ? (
                  upcoming.map((m) => (
                    <Link
                      key={m.id}
                      href={`/match/${m.id}`}
                      className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition hover:bg-surface-2"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white"
                          style={{ background: sport(m.sport).accent }}
                        >
                          <SportGlyph sport={m.sport} size={13} />
                        </span>
                        <span className="truncate text-[12px] font-medium">
                          {sport(m.sport).short}
                        </span>
                      </span>
                      <span className="tnum shrink-0 text-[11.5px] text-muted">
                        {fmtDate(m.startsAt)} · {fmtTime(m.startsAt)}
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="px-2 py-3 text-[12px] text-muted">Расписание пусто.</p>
                )}
              </Card>
            </section>
          </div>
        </div>

        <aside className="min-w-0 space-y-5">
          <section>
            <SectionHeading title="Медальный зачёт" action="Все виды" href="/medals" />
            <Card className="overflow-hidden">
              <MedalTable rows={medals} limit={10} />
            </Card>
          </section>

          <section>
            <SectionHeading title="Виды спорта" action="Все" href="/sports" />
            <Card className="p-2">
              <div className="grid grid-cols-2 gap-1.5">
                {SPORTS.slice(0, 8).map((sp) => (
                  <Link
                    key={sp.slug}
                    href={`/sports/${sp.slug}`}
                    className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-[11.5px] font-medium text-ink transition hover:bg-surface-2"
                  >
                    <span
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white"
                      style={{ background: sp.accent }}
                    >
                      <SportGlyph sport={sp.slug} size={13} />
                    </span>
                    <span className="truncate">{sp.short}</span>
                  </Link>
                ))}
              </div>
            </Card>
          </section>

          <Card className="p-3.5">
            <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-brand-bright" />
              Результаты
            </div>
            <p className="text-[11.5px] leading-snug text-muted">
              Матчи и счёт вносят представители факультетов в{" "}
              <Link href="/account" className="font-medium text-brand hover:underline">
                личном кабинете
              </Link>
              .
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
