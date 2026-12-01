import Link from "next/link";
import { faculty } from "@/lib/data";
import type { MedalRow, StandingRow } from "@/lib/types";
import { FacultyBadge, FormPips } from "./TeamBadge";

export function StandingsTable({ rows, compact = false }: { rows: StandingRow[]; compact?: boolean }) {
  return (
    <div className="overflow-hidden">
      <table className="w-full border-collapse text-[12.5px]">
        <thead>
          <tr className="text-[10px] uppercase tracking-[0.08em] text-muted">
            <th className="w-8 py-2 pl-3.5 text-left font-semibold">#</th>
            <th className="py-2 text-left font-semibold">Команда</th>
            <th className="w-8 py-2 text-center font-semibold">И</th>
            <th className="w-8 py-2 text-center font-semibold">В</th>
            {!compact && <th className="w-8 py-2 text-center font-semibold">Н</th>}
            {!compact && <th className="w-8 py-2 text-center font-semibold">П</th>}
            <th className="w-10 py-2 text-center font-semibold">±</th>
            <th className="w-10 py-2 text-center font-semibold">О</th>
            <th className="hidden w-[96px] py-2 pr-3.5 text-right font-semibold sm:table-cell">Форма</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const f = faculty(row.faculty);
            const podium = i < 3;
            return (
              <tr key={row.faculty} className="border-t border-line/70 transition hover:bg-surface-2/50">
                <td className="py-2 pl-3.5">
                  <span
                    className={`tnum inline-grid h-5 w-5 place-items-center rounded-md text-[10.5px] font-bold ${
                      podium ? "text-white" : "text-muted"
                    }`}
                    style={
                      podium
                        ? { background: ["#bd0040", "#8c664d", "#0f8259"][i] }
                        : undefined
                    }
                  >
                    {i + 1}
                  </span>
                </td>
                <td className="py-2">
                  <Link href={`/teams/${row.faculty}`} className="flex items-center gap-2 hover:underline">
                    <FacultyBadge slug={row.faculty} size={20} />
                    <span className="font-medium">{f.name}</span>
                    <span className="hidden text-[10.5px] text-muted md:inline">
                      {f.full.split(" ").slice(0, 2).join(" ")}
                    </span>
                  </Link>
                </td>
                <td className="tnum py-2 text-center text-muted">{row.played}</td>
                <td className="tnum py-2 text-center">{row.won}</td>
                {!compact && <td className="tnum py-2 text-center text-muted">{row.drawn}</td>}
                {!compact && <td className="tnum py-2 text-center text-muted">{row.lost}</td>}
                <td className={`tnum py-2 text-center ${row.diff > 0 ? "text-green" : row.diff < 0 ? "text-brand" : "text-muted"}`}>
                  {row.diff > 0 ? `+${row.diff}` : row.diff}
                </td>
                <td className="tnum py-2 text-center font-bold">{row.points}</td>
                <td className="hidden py-2 pr-3.5 text-right sm:table-cell">
                  <span className="inline-flex justify-end">
                    <FormPips form={row.form} />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const medalTone = {
  gold: "#ffab00",
  silver: "#9aa5a0",
  bronze: "#bd7b3c",
};

export function MedalTable({ rows, limit }: { rows: MedalRow[]; limit?: number }) {
  const shown = limit ? rows.slice(0, limit) : rows;
  return (
    <table className="w-full border-collapse text-[12.5px]">
      <thead>
        <tr className="text-[10px] uppercase tracking-[0.08em] text-muted">
          <th className="w-8 py-2 pl-3.5 text-left font-semibold">#</th>
          <th className="py-2 text-left font-semibold">Факультет</th>
          {(["gold", "silver", "bronze"] as const).map((k) => (
            <th key={k} className="w-9 py-2 text-center font-semibold">
              <span
                className="mx-auto block h-2 w-2 rounded-full"
                style={{ background: medalTone[k] }}
                title={k === "gold" ? "Золото" : k === "silver" ? "Серебро" : "Бронза"}
              />
            </th>
          ))}
          <th className="w-11 py-2 pr-3.5 text-center font-semibold">Всего</th>
        </tr>
      </thead>
      <tbody>
        {shown.map((row, i) => (
          <tr key={row.faculty} className="border-t border-line/70 transition hover:bg-surface-2/50">
            <td className="tnum py-2 pl-3.5 text-[11px] font-bold text-muted">{i + 1}</td>
            <td className="py-2">
              <Link href={`/teams/${row.faculty}`} className="flex min-w-0 items-center gap-2 hover:underline">
                <FacultyBadge slug={row.faculty} size={22} />
                <span className="truncate font-medium">{faculty(row.faculty).name}</span>
              </Link>
            </td>
            <td className="tnum py-2 text-center font-semibold">{row.gold}</td>
            <td className="tnum py-2 text-center">{row.silver}</td>
            <td className="tnum py-2 text-center">{row.bronze}</td>
            <td className="tnum py-2 pr-3.5 text-center font-bold">{row.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
