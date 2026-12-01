"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { Card } from "@/components/ui";
import { SportGlyph } from "@/components/SportGlyph";
import { FacultyBadge } from "@/components/TeamBadge";
import { SPORTS, faculty, sport } from "@/lib/data";
import { fmtDate, fmtTime } from "@/lib/format";
import { useSeason } from "@/lib/season";

export default function SportsPage() {
  const { views, ready } = useSeason();

  useEffect(() => {
    document.title = "Виды спорта — НГТУ Спорт";
  }, []);

  const summary = useMemo(() => {
    const map = new Map<string, { total: number; finished: number; live: number }>();
    SPORTS.forEach((sp) => map.set(sp.slug, { total: 0, finished: 0, live: 0 }));
    views.forEach((m) => {
      const row = map.get(m.sport);
      if (!row) return;
      row.total++;
      if (m.status === "finished") row.finished++;
      if (m.status === "live") row.live++;
    });
    return map;
  }, [views]);

  const nextBySport = useMemo(() => {
    const map = new Map<string, (typeof views)[number]>();
    views
      .filter((m) => m.status !== "finished")
      .forEach((m) => {
        if (!map.has(m.sport)) map.set(m.sport, m);
      });
    return map;
  }, [views]);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Секции и сборные
        </p>
        <h1 className="mt-1 text-[23px] font-bold tracking-tight sm:text-[27px]">Виды спорта</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted">
          {SPORTS.length} видов спорта в спартакиаде НГТУ: игровые, единоборства, циклические и
          эстетические дисциплины. В каждом — таблица, календарь и статистика.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SPORTS.map((sp) => {
          const stats = summary.get(sp.slug);
          const next = nextBySport.get(sp.slug);
          return (
            <Link key={sp.slug} href={`/sports/${sp.slug}`} className="group">
              <Card className="h-full p-4 transition group-hover:border-brand/45 group-hover:shadow-md">
                <div className="flex items-start gap-3">
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white"
                    style={{ background: sp.accent }}
                  >
                    <SportGlyph sport={sp.slug} size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[15px] font-semibold tracking-tight">{sp.name}</h2>
                    <p className="mt-0.5 text-[11.5px] text-muted">{sp.stage}</p>
                  </div>
                  <span className="text-muted transition group-hover:translate-x-0.5 group-hover:text-brand">
                    →
                  </span>
                </div>

                <p className="mt-3 line-clamp-2 text-[12px] leading-relaxed text-muted">
                  {sp.description}
                </p>

                <div className="mt-3.5 flex items-center gap-3 text-[11px] leading-4 text-muted">
                  <span className="tnum inline-flex items-baseline gap-1">
                    <b className="text-ink">{stats?.total ?? 0}</b>
                    <span>матчей</span>
                  </span>
                  <span className="tnum inline-flex items-baseline gap-1">
                    <b className="text-ink">{stats?.finished ?? 0}</b>
                    <span>завершено</span>
                  </span>
                  {stats?.live ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-bright">
                      <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-brand-bright" />
                      live
                    </span>
                  ) : null}
                </div>

                <div className="mt-3.5 border-t border-line pt-3">
                  {next && ready ? (
                    <div className="flex items-center justify-between gap-2 leading-4">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="hidden shrink-0 items-center gap-1.5 sm:flex">
                          <FacultyBadge slug={next.home} size={18} />
                          <FacultyBadge slug={next.away} size={18} />
                        </span>
                        <span className="truncate text-[11.5px] font-medium">
                          {faculty(next.home).name} — {faculty(next.away).name}
                        </span>
                      </span>
                      <span className="tnum shrink-0 text-[11px] text-muted">
                        {next.status === "live"
                          ? "идёт"
                          : `${fmtDate(next.startsAt)} ${fmtTime(next.startsAt)}`}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[11.5px] text-muted">Матчи сезона завершены</span>
                  )}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card className="p-4">
        <h2 className="text-[14px] font-semibold">Как читать счёт</h2>
        <div className="mt-2 grid gap-2 text-[12px] text-muted sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Мини-футбол", "счёт по голам, 3 очка за победу"],
            ["Баскетбол", "очки за матч, 2 очка за победу"],
            ["Волейбол", "счёт по партиям, матч до 3 побед"],
            ["Единоборства, теннис, шахматы", "выигранные встречи или очки на досках"],
          ].map(([title, text]) => (
            <div key={title} className="rounded-xl bg-surface-2 px-3 py-2.5">
              <div className="text-[11.5px] font-semibold text-ink">{title}</div>
              <div className="mt-0.5 text-[11px] leading-snug">{text}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11.5px] text-muted">
          Результаты вносят представители факультетов. Официальные протоколы публикует спортивный
          клуб НГТУ.
        </p>
      </Card>
    </div>
  );
}
