"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { MatchRow } from "@/components/MatchRow";
import { SportGlyph } from "@/components/SportGlyph";
import { StandingsTable } from "@/components/tables";
import { Card, EmptyState, SectionHeading } from "@/components/ui";
import { FACULTIES, sport } from "@/lib/data";
import { dayKey, plural } from "@/lib/format";
import { standings, topScorers } from "@/lib/queries";
import { useSeason } from "@/lib/season";

const TABS = ["Матчи", "Таблица", "Статистика", "О виде"] as const;

export default function SportPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const sp = sport(slug);
  const { views, now, ready } = useSeason();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Матчи");

  const sportMatches = useMemo(
    () => views.filter((m) => m.sport === slug),
    [views, slug],
  );

  const table = useMemo(() => standings(slug, views), [slug, views]);
  const scorers = useMemo(() => topScorers(slug, views), [slug, views]);

  const upcoming = sportMatches.filter((m) => m.status !== "finished").slice(0, 10);
  const results = sportMatches
    .filter((m) => m.status === "finished")
    .sort((a, b) => b.startsAt - a.startsAt)
    .slice(0, 12);
  const live = sportMatches.filter((m) => m.status === "live");

  const totalPlayed = results.length;
  const avgScore = totalPlayed
    ? (
        results.reduce((acc, m) => acc + (m.finalHome ?? 0) + (m.finalAway ?? 0), 0) /
        totalPlayed
      ).toFixed(1)
    : "—";

  return (
    <div className="space-y-5">
      <Link href="/sports" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted hover:text-brand">
        ← Все виды спорта
      </Link>

      <Card className="relative overflow-hidden border-0 p-5 text-white">
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, color-mix(in srgb, ${sp.accent} 68%, #0b1a17) 0%, color-mix(in srgb, ${sp.accent} 45%, #2a0d16) 55%, #3a1220 100%)`,
          }}
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute -right-8 -top-10 h-48 w-48 opacity-20" aria-hidden="true">
          <svg viewBox="0 0 100 100" className="h-full w-full">
            <path d="M0 100 100 0v100Z" fill="#fff" />
            <path d="M100 100 55 100 100 55Z" fill="#ffab00" />
          </svg>
        </div>
        <div className="relative flex flex-wrap items-start gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15 backdrop-blur">
            <SportGlyph sport={slug} size={28} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/75">
              {sp.stage}
            </p>
            <h1 className="mt-0.5 text-[24px] font-bold tracking-tight sm:text-[28px]">{sp.name}</h1>
            <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-white/85">
              {sp.description}
            </p>
          </div>
        </div>
        <div className="relative mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ["Матчей сезона", String(sportMatches.length)],
            ["Завершено", String(totalPlayed)],
            ["Средний счёт", avgScore],
            ["Участников", `${FACULTIES.length} сборных`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-white/18 px-3 py-2 backdrop-blur-sm">
              <div className="text-[10.5px] uppercase tracking-wide text-white">{label}</div>
              <div className="tnum text-[15px] font-bold">{value}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex gap-1 overflow-x-auto no-scrollbar rounded-full border border-line bg-surface p-1">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition ${
              tab === t ? "bg-brand text-white" : "text-muted hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {!ready ? (
        <div className="h-72 animate-pulse rounded-[18px] bg-surface-2" />
      ) : tab === "Матчи" ? (
        <div className="space-y-5">
          {live.length ? (
            <section>
              <SectionHeading title="Идёт сейчас" />
              <Card className="overflow-hidden">
                {live.map((m) => (
                  <MatchRow key={m.id} match={m} showSport={false} />
                ))}
              </Card>
            </section>
          ) : null}

          <section>
            <SectionHeading
              title="Ближайшие матчи"
              subtitle={`${upcoming.length} ${plural(upcoming.length, "матч", "матча", "матчей")} в расписании`}
            />
            {upcoming.length ? (
              <Card className="overflow-hidden">
                {upcoming.map((m) => (
                  <MatchRow key={m.id} match={m} showSport={false} showDate />
                ))}
              </Card>
            ) : (
              <EmptyState title="Все матчи сезона сыграны" hint="Итоги — во вкладке «Таблица»." />
            )}
          </section>

          <section>
            <SectionHeading title="Результаты" />
            {results.length ? (
              <Card className="overflow-hidden">
                {results.map((m) => (
                  <MatchRow key={m.id} match={m} showSport={false} showDate />
                ))}
              </Card>
            ) : (
              <EmptyState title="Ещё нет сыгранных матчей" />
            )}
          </section>
        </div>
      ) : tab === "Таблица" ? (
        <div className="space-y-3">
          <SectionHeading
            title="Турнирная таблица"
            subtitle="Считается по сыгранным матчам сезона"
          />
          <Card className="overflow-hidden">
            <StandingsTable rows={table} />
          </Card>
          <p className="text-[11.5px] text-muted">
            За победу — {sp.pointsWin} {plural(sp.pointsWin, "очко", "очка", "очков")}
            {sp.pointsDraw > 0 ? `, за ничью — ${sp.pointsDraw}` : ""}. При равенстве очков выше
            команда с лучшей разницей.
          </p>
        </div>
      ) : tab === "Статистика" ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <section>
            <SectionHeading title={sp.format === "goals" ? "Бомбардиры" : "Лидеры"} />
            <Card className="overflow-hidden">
              {scorers.length ? (
                <table className="w-full text-[12.5px]">
                  <tbody>
                    {scorers.map((row, i) => (
                      <tr key={`${row.player}-${row.faculty}`} className="border-b border-line/70 last:border-0">
                        <td className="w-8 py-2 pl-3.5 text-[11px] font-bold text-muted">{i + 1}</td>
                        <td className="py-2">
                          <Link href={`/teams/${row.faculty}`} className="font-medium hover:underline">
                            {row.player}
                          </Link>
                        </td>
                        <td className="py-2 pr-3.5 text-right text-[11.5px] text-muted">
                          {row.goals} {sp.unit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="px-4 py-6 text-center text-[12px] text-muted">
                  Персональная статистика для этого вида хранится в протоколах.
                </p>
              )}
            </Card>
          </section>
          <section>
            <SectionHeading title="Форма лидеров" subtitle="Последние пять матчей" />
            <Card className="overflow-hidden">
              <StandingsTable rows={table.slice(0, 5)} compact />
            </Card>
          </section>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <Card className="p-4">
            <h2 className="text-[14px] font-semibold">Формат и площадка</h2>
            <dl className="mt-2 space-y-1.5 text-[12.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Площадка</dt>
                <dd className="text-right font-medium">{sp.venue}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Состав</dt>
                <dd className="font-medium">{sp.players} чел. в заявке</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Счёт</dt>
                <dd className="font-medium">{sp.unit}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Ничьи</dt>
                <dd className="font-medium">{sp.hasDraw ? "возможны" : "не бывает"}</dd>
              </div>
            </dl>
          </Card>
          <Card className="p-4">
            <h2 className="text-[14px] font-semibold">Календарь этапа</h2>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
              Круговой турнир: каждая сборная играет с каждой. Сегодня{" "}
              {sportMatches.filter((m) => dayKey(m.startsAt) === dayKey(now)).length}{" "}
              {plural(
                sportMatches.filter((m) => dayKey(m.startsAt) === dayKey(now)).length,
                "матч",
                "матча",
                "матчей",
              )}{" "}
              по этому виду.
            </p>
            <Link
              href="/schedule"
              className="mt-3 inline-block rounded-full bg-brand px-3.5 py-2 text-[12px] font-semibold text-white transition hover:bg-brand-dark"
            >
              Открыть календарь
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}
