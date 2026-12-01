"use client";

import { useEffect, useMemo, useState } from "react";
import { SportGlyph } from "@/components/SportGlyph";
import { FacultyBadge } from "@/components/TeamBadge";
import { Card, EmptyState, SectionHeading } from "@/components/ui";
import { FACULTIES, SPORTS, faculty, sport } from "@/lib/data";
import { fmtDate, fmtTime } from "@/lib/format";
import { useSeason } from "@/lib/season";
import type { Match } from "@/lib/types";

function ResultRow({ match }: { match: Match }) {
  const { refresh } = useSeason();
  const [home, setHome] = useState(String(match.homeScore));
  const [away, setAway] = useState(String(match.awayScore));
  const [note, setNote] = useState<string | null>(null);
  const sp = sport(match.sport);

  useEffect(() => {
    setHome(String(match.homeScore));
    setAway(String(match.awayScore));
  }, [match.homeScore, match.awayScore]);

  const h = Number(home);
  const a = Number(away);
  const valid =
    Number.isInteger(h) && Number.isInteger(a) && h >= 0 && a >= 0 && h <= 999 && a <= 999;

  const send = async (body: Record<string, unknown>, message: string) => {
    const res = await fetch("/api/matches", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: match.id, ...body }),
    });
    if (res.ok) {
      setNote(message);
      await refresh();
    } else {
      setNote("Не сохранилось, попробуйте ещё раз");
    }
    setTimeout(() => setNote(null), 1800);
  };

  const remove = async () => {
    const res = await fetch(`/api/matches?id=${encodeURIComponent(match.id)}`, { method: "DELETE" });
    if (res.ok) await refresh();
  };

  return (
    <div className="border-b border-line/70 px-3.5 py-3 last:border-0">
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <SportGlyph sport={match.sport} size={12} />
          {sp.short} · {fmtDate(match.startsAt)} {fmtTime(match.startsAt)}
        </span>
        <span className={match.played ? "font-semibold text-emerald-700" : ""}>
          {match.played ? "результат внесён" : "ожидает результата"}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <span className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px] font-medium">
          <FacultyBadge slug={match.home} size={20} />
          <span className="min-w-0 truncate">{faculty(match.home).name}</span>
          <span className="text-muted">—</span>
          <FacultyBadge slug={match.away} size={20} />
          <span className="min-w-0 truncate">{faculty(match.away).name}</span>
        </span>

        <div className="flex shrink-0 items-center gap-1.5">
          <input
            inputMode="numeric"
            value={home}
            onChange={(e) => setHome(e.target.value.slice(0, 3))}
            className="tnum h-9 w-12 rounded-lg border border-line bg-surface text-center text-[13px] font-semibold outline-none focus:border-brand"
            aria-label="Счёт хозяев"
          />
          <span className="text-muted">:</span>
          <input
            inputMode="numeric"
            value={away}
            onChange={(e) => setAway(e.target.value.slice(0, 3))}
            className="tnum h-9 w-12 rounded-lg border border-line bg-surface text-center text-[13px] font-semibold outline-none focus:border-brand"
            aria-label="Счёт гостей"
          />
          <button
            type="button"
            disabled={!valid}
            onClick={() => send({ homeScore: h, awayScore: a }, "Сохранено")}
            className="h-9 rounded-lg bg-brand px-3 text-[12.5px] font-semibold text-white disabled:opacity-40"
          >
            Сохранить
          </button>
          {match.played ? (
            <button
              type="button"
              onClick={() => send({ homeScore: null, awayScore: null }, "Результат снят")}
              className="h-9 rounded-lg border border-line px-2.5 text-[12.5px] font-medium text-muted hover:text-brand"
            >
              Снять
            </button>
          ) : null}
          <button
            type="button"
            onClick={remove}
            className="h-9 rounded-lg px-2 text-[12.5px] font-medium text-muted hover:text-brand"
            aria-label="Удалить матч"
          >
            Удалить
          </button>
        </div>
      </div>
      {note ? <p className="mt-1.5 text-[11.5px] font-medium text-brand">{note}</p> : null}
    </div>
  );
}

export function AccountClient() {
  const { matches, refresh } = useSeason();
  const [sportSlug, setSportSlug] = useState(SPORTS[0].slug);
  const [home, setHome] = useState(FACULTIES[0].slug);
  const [away, setAway] = useState(FACULTIES[1].slug);
  const today = new Date();
  const [date, setDate] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
  );
  const [time, setTime] = useState("18:00");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const sorted = useMemo(
    () => [...matches].sort((a, b) => b.startsAt - a.startsAt),
    [matches],
  );

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (home === away) {
      setError("Выберите два разных факультета.");
      return;
    }
    const startsAt = new Date(`${date}T${time}:00+07:00`).getTime();
    if (!Number.isFinite(startsAt)) {
      setError("Проверьте дату и время.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sport: sportSlug, home, away, startsAt }),
    });
    setBusy(false);
    if (!res.ok) {
      setError("Матч не создался, попробуйте ещё раз.");
      return;
    }
    await refresh();
  };

  const logout = async () => {
    await fetch("/api/login", { method: "DELETE" });
    window.location.replace("/");
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
            Личный кабинет
          </p>
          <h1 className="mt-1 text-[23px] font-bold tracking-tight sm:text-[27px]">
            Результаты матчей
          </h1>
          <p className="mt-1.5 text-[12.5px] text-muted">
            Добавляйте матчи и вносите счёт — изменения сразу видны на сайте.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="h-9 rounded-lg border border-line px-3 text-[12.5px] font-medium text-muted hover:text-brand"
        >
          Выйти
        </button>
      </header>

      <Card className="p-4">
        <SectionHeading title="Новый матч" />
        <form onSubmit={create} className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6 [&>*]:min-w-0">          <select
            value={sportSlug}
            onChange={(e) => setSportSlug(e.target.value)}
            className="h-10 w-full min-w-0 rounded-xl border border-line bg-surface px-2 text-[13px] lg:col-span-2"
            aria-label="Вид спорта"
          >
            {SPORTS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            value={home}
            onChange={(e) => setHome(e.target.value)}
            className="h-10 w-full min-w-0 rounded-xl border border-line bg-surface px-2 text-[13px] lg:col-span-2"
            aria-label="Хозяева"
          >
            {FACULTIES.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.name}
              </option>
            ))}
          </select>
          <select
            value={away}
            onChange={(e) => setAway(e.target.value)}
            className="h-10 w-full min-w-0 rounded-xl border border-line bg-surface px-2 text-[13px] lg:col-span-2"
            aria-label="Гости"
          >
            {FACULTIES.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 w-full min-w-0 rounded-xl border border-line bg-surface px-2 text-[13px] lg:col-span-2"
            aria-label="Дата"
          />
          <div className="flex min-w-0 gap-2 lg:col-span-4">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface px-2 text-[13px]"
              aria-label="Время"
            />
            <button
              type="submit"
              disabled={busy}
              className="h-10 shrink-0 rounded-xl bg-brand px-3.5 text-[12.5px] font-semibold text-white disabled:opacity-50"
            >
              Добавить
            </button>
          </div>
        </form>
        {error ? <p className="mt-2 text-[12px] font-medium text-brand">{error}</p> : null}
      </Card>

      <section>
        <SectionHeading title={`Матчи · ${matches.length}`} />
        <Card className="mt-3 overflow-hidden p-0">
          {sorted.length === 0 ? (
            <div className="p-4">
              <EmptyState
                title="Матчей пока нет"
                hint="Добавьте первый матч формой выше — он появится в расписании."
              />
            </div>
          ) : (
            sorted.map((m) => <ResultRow key={m.id} match={m} />)
          )}
        </Card>
      </section>
    </div>
  );
}
