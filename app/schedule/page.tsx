"use client";

import { useMemo, useState } from "react";
import { MatchRow } from "@/components/MatchRow";
import { SportGlyph } from "@/components/SportGlyph";
import { Card, EmptyState, SectionHeading } from "@/components/ui";
import { SPORTS } from "@/lib/data";
import { DAY, dayKey, dayLabel, fmtDate, plural, startOfNskDay } from "@/lib/format";
import { onAccent } from "@/lib/contrast";
import { useSeason } from "@/lib/season";

export default function SchedulePage() {
  const { views, now, ready } = useSeason();
  const [sportFilter, setSportFilter] = useState("all");
  const [onlyMine, setOnlyMine] = useState(false);

  const today = startOfNskDay(now);
  const days = useMemo(
    () => Array.from({ length: 15 }, (_, i) => today + (i - 3) * DAY),
    [today],
  );

  const filtered = useMemo(
    () =>
      views
        .filter((m) => sportFilter === "all" || m.sport === sportFilter)
        .filter((m) => !onlyMine || m.status !== "finished")
        .sort((a, b) => a.startsAt - b.startsAt),
    [views, sportFilter, onlyMine],
  );

  const groups = useMemo(() => {
    const map = new Map<number, typeof filtered>();
    filtered.forEach((m) => {
      const key = dayKey(m.startsAt);
      const list = map.get(key) ?? [];
      list.push(m);
      map.set(key, list);
    });
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [filtered]);

  const visibleGroups = groups.filter(([key]) => key >= dayKey(today) - 3);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Расписание сезона
        </p>
        <h1 className="mt-1 text-[23px] font-bold tracking-tight sm:text-[27px]">Календарь матчей</h1>
        <p className="mt-1 text-[13px] text-muted">
          Все игры спартакиады НГТУ по датам. Время указано по Новосибирску (НСК, UTC+7).
        </p>
      </header>

      <Card className="p-2">
        <div className="flex gap-1 overflow-x-auto no-scrollbar">
          {days.map((ts) => {
            const key = dayKey(ts);
            const count = views.filter((m) => dayKey(m.startsAt) === key).length;
            const isToday = key === dayKey(now);
            return (
              <a
                key={key}
                href={`#day-${key}`}
                className={`min-w-[62px] flex-1 rounded-[13px] px-2 py-2 text-center transition hover:bg-surface-2 ${
                  isToday ? "bg-brand text-white hover:bg-brand" : ""
                }`}
              >
                <span className={`block text-[11px] uppercase ${isToday ? "text-white" : "text-muted"}`}>
                  {dayLabel(ts, now).split(",")[0].slice(0, 7)}
                </span>
                <span className={`tnum block text-[15px] font-bold ${isToday ? "text-white" : "text-ink"}`}>
                  {Number(fmtDate(ts).split(" ")[0])}
                </span>
                <span className={`block text-[10px] ${isToday ? "text-white" : "text-muted"}`}>
                  {count || "—"}
                </span>
              </a>
            );
          })}
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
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
          {SPORTS.map((sp) => (
            <button
              key={sp.slug}
              type="button"
              onClick={() => setSportFilter(sp.slug)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition ${
                sportFilter === sp.slug
                  ? "border-transparent"
                  : "border-line bg-surface text-muted hover:text-ink"
              }`}
              style={
                sportFilter === sp.slug
                  ? { background: sp.accent, color: onAccent(sp.accent) }
                  : undefined
              }
            >
              <SportGlyph sport={sp.slug} size={13} />
              {sp.short}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setOnlyMine((v) => !v)}
          className={`ml-auto shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-medium transition ${
            onlyMine ? "border-brand bg-brand/10 text-brand" : "border-line bg-surface text-muted"
          }`}
          aria-pressed={onlyMine}
        >
          Только предстоящие
        </button>
      </div>

      {!ready ? (
        <div className="h-64 animate-pulse rounded-[18px] bg-surface-2" />
      ) : visibleGroups.length === 0 ? (
        <EmptyState title="Ничего не найдено" hint="Снимите фильтры или выберите другой вид спорта." />
      ) : (
        <div className="space-y-5">
          {visibleGroups.map(([key, list]) => (
            <section key={key} id={`day-${key}`} className="scroll-mt-24">
              <SectionHeading
                title={dayLabel(list[0].startsAt, now)}
                subtitle={`${list.length} ${plural(list.length, "матч", "матча", "матчей")}`}
              />
              <Card className="overflow-hidden">
                {list.map((m) => (
                  <MatchRow key={m.id} match={m} showSport />
                ))}
              </Card>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
