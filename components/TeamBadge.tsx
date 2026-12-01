import { faculty } from "@/lib/data";
import { onAccent } from "@/lib/contrast";
import Link from "next/link";

export function FacultyBadge({
  slug,
  size = 34,
  className = "",
}: {
  slug: string;
  size?: number;
  className?: string;
}) {
  const f = faculty(slug);
  return (
    <span
      className={`inline-grid shrink-0 place-items-center whitespace-nowrap rounded-[10px] font-bold ${className}`}
      style={{
        background: f.accent,
        color: onAccent(f.accent),
        minWidth: size,
        height: size,
        paddingInline: Math.max(3, Math.round(size * 0.14)),
        fontSize: Math.max(9, Math.round(size * 0.31)),
        letterSpacing: "-0.02em",
      }}
      aria-hidden="true"
    >
      {f.name}
    </span>
  );
}

export function TeamName({
  slug,
  withLink = true,
  size = 34,
  bold = false,
  align = "left",
}: {
  slug: string;
  withLink?: boolean;
  size?: number;
  bold?: boolean;
  align?: "left" | "right";
}) {
  const f = faculty(slug);
  const body = (
    <span
      className={`flex items-center gap-2.5 text-[13.5px] ${align === "right" ? "flex-row-reverse text-right" : ""} ${
        bold ? "font-semibold" : "font-medium"
      } text-ink`}
    >
      <FacultyBadge slug={slug} size={size} />
      <span className="leading-tight">
        <span className="block">{f.name}</span>
        <span className="hidden text-[10.5px] font-normal text-muted sm:block">
          {f.full.split(" ").slice(0, 2).join(" ")}
        </span>
      </span>
    </span>
  );
  if (!withLink) return body;
  return (
    <Link href={`/teams/${slug}`} className="min-w-0 transition hover:opacity-80">
      {body}
    </Link>
  );
}

export function FormPips({ form }: { form: ("W" | "D" | "L")[] }) {
  if (!form.length) return <span className="text-[11px] text-muted">—</span>;
  return (
    <span className="flex gap-1">
      {form.map((r, i) => (
        <span
          key={i}
          title={r === "W" ? "Победа" : r === "D" ? "Ничья" : "Поражение"}
          className="grid h-4 w-4 place-items-center rounded-[5px] text-[9px] font-bold text-white"
          style={{ background: r === "W" ? "#0f8259" : r === "D" ? "#c0a26a" : "#bd0040" }}
        >
          {r === "W" ? "В" : r === "D" ? "Н" : "П"}
        </span>
      ))}
    </span>
  );
}
