"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MatchRow } from "@/components/MatchRow";
import { SportGlyph } from "@/components/SportGlyph";
import { FacultyBadge } from "@/components/TeamBadge";
import { Card, EmptyState, SectionHeading } from "@/components/ui";
import { FACULTIES, SPORTS, faculty } from "@/lib/data";
import { useSeason } from "@/lib/season";

export default function SearchPage() {
  const { views, ready } = useSeason();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const sports = useMemo(
    () =>
      q
        ? SPORTS.filter(
            (sp) => sp.name.toLowerCase().includes(q) || sp.short.toLowerCase().includes(q),
          )
        : [],
    [q],
  );

  const faculties = useMemo(
    () =>
      q
        ? FACULTIES.filter(
            (f) => f.name.toLowerCase().includes(q) || f.full.toLowerCase().includes(q),
          )
        : [],
    [q],
  );

  const matches = useMemo(
    () =>
      q
        ? views
            .filter((m) => {
              const names = `${faculty(m.home).name} ${faculty(m.away).name} ${
                faculty(m.home).full
              } ${faculty(m.away).full} ${m.sport}`.toLowerCase();
              return names.includes(q);
            })
            .sort((a, b) => Math.abs(a.startsAt - Date.now()) - Math.abs(b.startsAt - Date.now()))
            .slice(0, 12)
        : [],
    [q, views],
  );

  const hasResults = sports.length + faculties.length + matches.length > 0;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">Поиск</p>
        <h1 className="mt-1 text-[23px] font-bold tracking-tight sm:text-[27px]">
          Команды, виды спорта, матчи
        </h1>
      </header>

      <div className="relative">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" strokeLinecap="round" />
        </svg>
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Например: АВТФ, волейбол, ФПМИ — ФЭН"
          aria-label="Строка поиска"
          className="w-full rounded-2xl border border-line bg-surface py-3.5 pl-11 pr-4 text-[13.5px] outline-none transition focus:border-brand"
        />
      </div>

      {!q ? (
        <div className="space-y-4">
          <SectionHeading title="Популярное" />
          <div className="flex flex-wrap gap-2">
            {["Мини-футбол", "Баскетбол", "АВТФ", "Волейбол", "ФПМИ", "Самбо"].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-muted transition hover:text-brand"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : !ready ? (
        <div className="h-40 animate-pulse rounded-[18px] bg-surface-2" />
      ) : !hasResults ? (
        <EmptyState
          title={`Ничего не найдено по запросу «${query.trim()}»`}
          hint="Попробуйте название факультета (АВТФ, ФЭН) или вид спорта."
        />
      ) : (
        <div className="space-y-5">
          {faculties.length ? (
            <section>
              <SectionHeading title="Сборные" />
              <div className="grid gap-2 sm:grid-cols-2">
                {faculties.map((f) => (
                  <Link key={f.slug} href={`/teams/${f.slug}`}>
                    <Card className="flex items-center gap-3 p-3 transition hover:border-brand/40">
                      <FacultyBadge slug={f.slug} size={34} />
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold">{f.name}</div>
                        <div className="truncate text-[11.5px] text-muted">{f.full}</div>
                      </div>
                      <span className="ml-auto text-muted">→</span>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {sports.length ? (
            <section>
              <SectionHeading title="Виды спорта" />
              <div className="grid gap-2 sm:grid-cols-2">
                {sports.map((sp) => (
                  <Link key={sp.slug} href={`/sports/${sp.slug}`}>
                    <Card className="flex items-center gap-3 p-3 transition hover:border-brand/40">
                      <span
                        className="grid h-9 w-9 place-items-center rounded-xl text-white"
                        style={{ background: sp.accent }}
                      >
                        <SportGlyph sport={sp.slug} size={18} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold">{sp.name}</div>
                        <div className="truncate text-[11.5px] text-muted">{sp.stage}</div>
                      </div>
                      <span className="ml-auto text-muted">→</span>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {matches.length ? (
            <section>
              <SectionHeading title="Матчи" subtitle={`${matches.length} ближайших к текущей дате`} />
              <Card className="overflow-hidden">
                {matches.map((m) => (
                  <MatchRow key={m.id} match={m} showDate />
                ))}
              </Card>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
