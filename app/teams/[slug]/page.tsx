"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { MatchRow } from "@/components/MatchRow";
import { SportGlyph } from "@/components/SportGlyph";
import { FacultyBadge, FormPips } from "@/components/TeamBadge";
import { Card, EmptyState, SectionHeading } from "@/components/ui";
import { SPORTS, faculty, sport } from "@/lib/data";
import { facultyForm, medalTable, standings } from "@/lib/queries";
import { useSeason } from "@/lib/season";

export default function TeamPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const f = faculty(slug);
  const { views, ready } = useSeason();

  const teamMatches = useMemo(
    () => views.filter((m) => m.home === slug || m.away === slug),
    [views, slug],
  );

  const medals = useMemo(() => medalTable(views), [views]);
  const myMedals = medals.find((r) => r.faculty === slug);
  const medalIndex = medals.findIndex((r) => r.faculty === slug) + 1;

  const perSport = useMemo(
    () =>
      SPORTS.map((sp) => {
        const table = standings(sp.slug, views);
        const row = table.find((r) => r.faculty === slug);
        const place = table.findIndex((r) => r.faculty === slug) + 1;
        return { sp, row, place };
      }).filter((x) => x.row && x.row.played > 0),
    [views, slug],
  );

  const upcoming = teamMatches.filter((m) => m.status !== "finished").slice(0, 8);
  const results = teamMatches
    .filter((m) => m.status === "finished")
    .sort((a, b) => b.startsAt - a.startsAt)
    .slice(0, 10);
  const form = facultyForm(slug, views);

  const wins = results.filter((m) => {
    const isHome = m.home === slug;
    const own = isHome ? m.finalHome ?? 0 : m.finalAway ?? 0;
    const opp = isHome ? m.finalAway ?? 0 : m.finalHome ?? 0;
    return own > opp;
  }).length;

  return (
    <div className="space-y-5">
      <Link href="/medals" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted hover:text-brand">
        ← Медальный зачёт
      </Link>

      <Card className="overflow-hidden">
        <div className="h-16" style={{ background: `linear-gradient(120deg, ${f.accent}, ${f.accent}b0 55%, #781c33)` }} />
        <div className="-mt-8 px-5 pb-4">
          <span
            className="grid h-16 w-16 place-items-center rounded-2xl text-[19px] font-bold text-white ring-4 ring-surface"
            style={{ background: f.accent }}
          >
            {f.name}
          </span>
          <h1 className="mt-2 text-[22px] font-bold tracking-tight sm:text-[25px]">{f.full}</h1>
          <p className="mt-0.5 text-[12.5px] text-muted">
            Сборные {f.name} во всех видах спартакиады НГТУ · {teamMatches.length} матчей сезона
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11.5px] font-medium">
              Форма: <FormPips form={form} />
            </span>
            <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11.5px] font-medium">
              Побед в последних {results.length}: <b className="text-green">{wins}</b>
            </span>
            <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11.5px] font-medium">
              Место в зачёте: <b>{medalIndex || "—"}</b> из {medals.length}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-line border-t border-line">
          {[
            ["Золото", myMedals?.gold ?? 0, "#ffab00"],
            ["Серебро", myMedals?.silver ?? 0, "#9aa5a0"],
            ["Бронза", myMedals?.bronze ?? 0, "#bd7b3c"],
          ].map(([label, value, color]) => (
            <div key={String(label)} className="px-4 py-3 text-center">
              <div className="tnum text-[20px] font-bold" style={{ color: String(color) }}>
                {value}
              </div>
              <div className="text-[10.5px] uppercase tracking-wide text-muted">{label}</div>
            </div>
          ))}
        </div>
      </Card>

      {!ready ? (
        <div className="h-72 animate-pulse rounded-[18px] bg-surface-2" />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <section>
              <SectionHeading title="Ближайшие матчи" action="Календарь" href="/schedule" />
              {upcoming.length ? (
                <Card className="overflow-hidden">
                  {upcoming.map((m) => (
                    <MatchRow key={m.id} match={m} showDate />
                  ))}
                </Card>
              ) : (
                <EmptyState title="Предстоящих матчей нет" />
              )}
            </section>

            <section>
              <SectionHeading title="Результаты" />
              {results.length ? (
                <Card className="overflow-hidden">
                  {results.map((m) => (
                    <MatchRow key={m.id} match={m} showDate />
                  ))}
                </Card>
              ) : (
                <EmptyState title="Сборная ещё не играла" />
              )}
            </section>
          </div>

          <aside className="space-y-5">
            <section>
              <SectionHeading title="Позиции по видам" subtitle="Место в турнирной таблице" />
              <Card className="divide-y divide-line/70">
                {perSport.length ? (
                  perSport.map(({ sp, row, place }) => (
                    <Link
                      key={sp.slug}
                      href={`/sports/${sp.slug}`}
                      className="flex items-center gap-2.5 px-3.5 py-2 transition hover:bg-surface-2/60"
                    >
                      <span
                        className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white"
                        style={{ background: sp.accent }}
                      >
                        <SportGlyph sport={sp.slug} size={13} />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{sp.short}</span>
                      <span className="tnum text-[11.5px] text-muted">
                        {row?.points} {sport(sp.slug).unit === "голы" ? "очк." : "очк."}
                      </span>
                      <span
                        className={`tnum grid h-5 w-5 place-items-center rounded-md text-[10.5px] font-bold ${
                          place <= 3 ? "text-white" : "bg-surface-2 text-muted"
                        }`}
                        style={place <= 3 ? { background: ["#bd0040", "#8c664d", "#0f8259"][place - 1] } : undefined}
                      >
                        {place}
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="px-4 py-5 text-[12px] text-muted">Пока нет сыгранных матчей.</p>
                )}
              </Card>
            </section>

            <Card className="p-4">
              <div className="flex items-center gap-2">
                <FacultyBadge slug={slug} size={26} />
                <div>
                  <div className="text-[13px] font-semibold">Сборная {f.name}</div>
                  <div className="text-[11px] text-muted">{f.full}</div>
                </div>
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                Состав формируется из студентов факультета. Заявки и допуски — через спортивный
                клуб НГТУ.
              </p>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
