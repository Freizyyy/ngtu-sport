import Link from "next/link";

export function Card({
  children,
  className = "",
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section";
}) {
  const Tag = as;
  return (
    <Tag
      className={`rounded-[18px] border border-line bg-surface card-shadow ${className}`}
    >
      {children}
    </Tag>
  );
}

export function SectionHeading({
  title,
  action,
  href,
  subtitle,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  href?: string;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-[11.5px] text-muted">{subtitle}</p> : null}
      </div>
      {action && href ? (
        <Link href={href} className="text-[12px] font-medium text-brand hover:underline">
          {action}
        </Link>
      ) : null}
    </div>
  );
}

export function LiveChip({ minute }: { minute?: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-brand-bright/12 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-bright">
      <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-brand-bright" />
      {minute ? `${minute}′` : "live"}
    </span>
  );
}

export function StatusChip({ status }: { status: string }) {
  const label = status === "scheduled" ? "Скоро" : status === "live" ? "Идёт" : "Завершён";
  const tone =
    status === "live"
      ? "bg-brand-bright/12 text-brand-bright"
      : status === "finished"
        ? "bg-surface-2 text-muted"
        : "bg-blue/10 text-blue";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${tone}`}>{label}</span>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-[18px] border border-dashed border-line px-5 py-9 text-center">
      <p className="text-[13.5px] font-medium text-ink">{title}</p>
      {hint ? <p className="mx-auto mt-1 max-w-xs text-[12px] text-muted">{hint}</p> : null}
    </div>
  );
}

export function Trend({ value }: { value: "up" | "down" | "flat" }) {
  if (value === "flat") return <span className="text-muted">→</span>;
  return (
    <span className={value === "up" ? "text-green" : "text-brand"}>
      {value === "up" ? "▲" : "▼"}
    </span>
  );
}
