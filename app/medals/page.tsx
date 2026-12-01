"use client";

import Link from "next/link";
import { useMemo } from "react";
import { SportGlyph } from "@/components/SportGlyph";
import { MedalTable, StandingsTable } from "@/components/tables";
import { Card, EmptyState, SectionHeading } from "@/components/ui";
import { FacultyBadge } from "@/components/TeamBadge";
import { SPORTS, faculty } from "@/lib/data";
import { medalTable, standings } from "@/lib/queries";
import { useSeason } from "@/lib/season";

const tone = { gold: "#ffab00", silver: "#9aa5a0", bronze: "#bd7b3c" } as const;
const toneName = { gold: "золото", silver: "серебро", bronze: "бронза" } as const;

export default function MedalsPage() {
  const { views, ready } = useSeason();
  const rows = useMemo(() => medalTable(views), [views]);

  const sportPodiums = useMemo(
    () =>
      SPORTS.map((sp) => {
        const table = standings(sp.slug, views).filter((r) => r.played >= 3);
        return { sp, podium: table.slice(0, 3), played: table[0]?.played ?? 0 };
      }).sort((a, b) => b.played - a.played),
    [views],
  );

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Общий зачёт
        </p>
        <h1 className="mt-1 text-[23px] font-bold tracking-tight sm:text-[27px]">Медальный зачёт</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted">
          Медали начисляются по итогам турнирных таблиц видов спорта: первое место — золото,
          второе — серебро, третье — бронза. Зачёт пересчитывается при любом изменении результатов.
        </p>
      </header>

      {!ready ? (
        <div className="h-80 animate-pulse rounded-[18px] bg-surface-2" />
      ) : rows.every((r) => r.total === 0) ? (
        <EmptyState
          title="Медали ещё не разыграны"
          hint="Как только в виде спорта сыграют по три матча у каждой сборной, зачёт появится здесь."
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {rows.slice(0, 3).map((row, i) => {
              const medal = (["gold", "silver", "bronze"] as const)[i];
              return (
                <Card key={row.faculty} className="relative overflow-hidden p-4">
                  <span
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ background: tone[medal] }}
                    aria-hidden="true"
                  />
                  <div className="flex items-center gap-2.5">
                    <FacultyBadge slug={row.faculty} size={36} />
                    <div className="min-w-0">
                      <div className="truncate text-[13.5px] font-semibold">
                        {faculty(row.faculty).name}
                      </div>
                      <div className="text-[11px] text-muted">{i + 1} место · {toneName[medal]}</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-end gap-3">
                    <div className="tnum text-[26px] font-bold leading-none">{row.total}</div>
                    <div className="text-[11px] leading-tight text-muted">
                      всего медалей
                      <br />
                      {row.gold} золотых
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <section>
            <SectionHeading title="Сводная таблица" subtitle="Все десять сборных" />
            <Card className="overflow-hidden">
              <MedalTable rows={rows} />
            </Card>
          </section>
        </>
      )}

      <section>
        <SectionHeading title="Медали по видам спорта" subtitle="Пьедесталы текущих таблиц" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {sportPodiums.map(({ sp, podium }) => (
            <Card key={sp.slug} className="p-3.5">
              <Link href={`/sports/${sp.slug}`} className="group flex items-center gap-2">
                <span
                  className="grid h-7 w-7 place-items-center rounded-lg text-white"
                  style={{ background: sp.accent }}
                >
                  <SportGlyph sport={sp.slug} size={14} />
                </span>
                <span className="text-[13px] font-semibold group-hover:underline">{sp.name}</span>
                <span className="ml-auto text-[11px] text-muted">→</span>
              </Link>
              <ol className="mt-2.5 space-y-1.5">
                {podium.length ? (
                  podium.map((row, i) => (
                    <li key={row.faculty} className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ background: (["#ffab00", "#9aa5a0", "#bd7b3c"] as const)[i] }}
                      />
                      <Link
                        href={`/teams/${row.faculty}`}
                        className="min-w-0 flex-1 truncate text-[12px] font-medium hover:underline"
                      >
                        {faculty(row.faculty).name}
                      </Link>
                      <span className="tnum text-[11px] text-muted">{row.points} очк.</span>
                    </li>
                  ))
                ) : (
                  <li className="text-[11.5px] text-muted">Таблица ещё не сформирована</li>
                )}
              </ol>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading title="Лидеры среди факультетов" subtitle="Сортировка по золоту" />
        <Card className="overflow-hidden">
          <StandingsTable
            rows={rows.map((r) => ({
              faculty: r.faculty,
              played: r.total,
              won: r.gold,
              drawn: r.silver,
              lost: r.bronze,
              scored: r.score,
              conceded: 0,
              diff: r.score,
              points: r.score,
              form: [],
            }))}
          />
        </Card>
        <p className="mt-2 text-[11px] text-muted">
          В этой таблице: В — золото, Н — серебро, П — бронза, О — суммарный балл (3/2/1).
        </p>
      </section>
    </div>
  );
}
