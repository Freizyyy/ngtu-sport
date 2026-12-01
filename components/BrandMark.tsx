export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <clipPath id="brand-round">
          <rect width="48" height="48" rx="13" />
        </clipPath>
      </defs>
      <g clipPath="url(#brand-round)">
        <rect width="48" height="48" fill="#0f8259" />
        <path d="M0 0h48L0 48Z" fill="#bd0040" />
        <path d="M48 0v20L20 0Z" fill="#ffab00" />
        <path d="M48 48H28L48 28Z" fill="#034a7d" />
        <path d="M24 40l16-16v16Z" fill="#00cc73" opacity="0.9" />
      </g>
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <BrandMark size={compact ? 34 : 40} />
      <div className="leading-tight">
        <div className="text-[15px] font-bold tracking-tight text-ink">НГТУ Спорт</div>
        <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
          {compact ? "НЭТИ" : "Спартакиада НЭТИ"}
        </div>
      </div>
    </div>
  );
}
