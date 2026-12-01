import { onAccent } from "@/lib/contrast";

type Props = { sport: string; size?: number; className?: string };

const paths: Record<string, React.ReactNode> = {
  football: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5l3.4 2.5-1.3 4h-4.2L8.6 10 12 7.5Z" />
      <path d="M12 3v4.5M4.2 9.8l4.4.2M19.8 9.8l-4.4.2M7 19.5l2.9-5.5M17 19.5l-2.9-5.5" />
    </>
  ),
  "mini-football": (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M12 5v14M3 12h3M18 12h3" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  basketball: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3v18M6 5.6c3.6 3 3.6 9.8 0 12.8M18 5.6c-3.6 3-3.6 9.8 0 12.8" />
    </>
  ),
  volleyball: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3c2.6 3.4 3.4 7.6 2.2 11.8M4.6 8.2c4 .6 7 2.9 8.6 6.6M19.4 8.2c-3.4 2.2-7.6 2.9-11.4 1.4" />
    </>
  ),
  "table-tennis": (
    <>
      <ellipse cx="10" cy="10" rx="6.4" ry="6.8" />
      <path d="M14.6 14.6 20 20" strokeLinecap="round" />
      <circle cx="18.4" cy="7.2" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  badminton: (
    <>
      <path d="M8.4 15.6 4.8 19.2" strokeLinecap="round" />
      <path d="M9 6.4c1.6-2.6 4.4-3.4 6.4-2s2.4 4.6.6 7L12 18.4 6 12.4l3-6Z" />
      <path d="M9.6 15.2 13.2 11.6" />
    </>
  ),
  chess: (
    <>
      <circle cx="12" cy="6.4" r="2.6" />
      <path d="M9.4 9.2h5.2l1.2 5.4H8.2l1.2-5.4Z" />
      <path d="M7.2 17.6h9.6M8.6 20h6.8" strokeLinecap="round" />
    </>
  ),
  athletics: (
    <>
      <circle cx="14.4" cy="5.6" r="2" />
      <path d="M13.6 9.2 9.8 13l3 1.6-.8 4.8M13.6 9.2l3.2 2.8 2.6.4M9.8 13l-3.2 1.4M14.4 14.6l3.6 1.8" strokeLinecap="round" />
    </>
  ),
  skiing: (
    <>
      <circle cx="14.6" cy="5.4" r="1.9" />
      <path d="M13.4 9.2 10 12.6l3 1.4 1.4 3.4M13.4 9.2l3.4 2.2 2.8.2M3.6 19.8l16 .4" strokeLinecap="round" />
      <path d="M5.2 12.4l4 3.2M7.6 10.6l4.4 3.4" strokeLinecap="round" />
    </>
  ),
  swimming: (
    <>
      <circle cx="17.6" cy="7.2" r="1.8" />
      <path d="M3 12.6c2.4-2 4.2-2 6.4-.4l2.6 2c1.6 1.2 3.2 1.2 4.8 0M3 17.4c2-.6 3.4-.4 5 .6M3 20.6c2-.6 3.4-.4 5 .6M11 17.2c2-.6 3.4-.4 5 .6M11 20.4c2-.6 3.4-.4 5 .6M19.4 17h1.6M19.4 20.2h1.6" strokeLinecap="round" />
    </>
  ),
  sambo: (
    <>
      <path d="M4 9.4h16M4 14.4h16" />
      <rect x="9" y="8" width="6" height="8" rx="1.4" fill="currentColor" stroke="none" />
      <path d="M7 9.4v5M17 9.4v5" strokeLinecap="round" />
    </>
  ),
  judo: (
    <>
      <circle cx="12" cy="6.2" r="2.2" />
      <path d="M12 8.6v5.2M12 13.8 8.6 20M12 13.8 15.4 20M7.6 10.6 12 12l4.4-1.4" strokeLinecap="round" />
    </>
  ),
  boxing: (
    <>
      <path d="M7 9.6c0-2.4 1.8-4.2 4-4.2h2.6c2.6 0 4.4 1.8 4.4 4.4v1.6c0 1.4-.8 2.4-2 2.8v1.4c0 2-1.4 3.4-3.4 3.4h-2.4c-2 0-3.2-1.2-3.2-3.2V9.6Z" />
      <path d="M8.8 14.4h6.4" strokeLinecap="round" />
    </>
  ),
  kickboxing: (
    <>
      <circle cx="9.6" cy="6.4" r="2" />
      <path d="M9.6 8.6v4.8l-2.4 6.2M9.6 13.4l3.2 1.4 4.6-2.4M13.4 8.8l4 1.2M17.4 10l2.4 3.4" strokeLinecap="round" />
    </>
  ),
  aerobics: (
    <>
      <circle cx="12" cy="5.4" r="1.9" />
      <path d="M12 7.6v4.6M12 12.2 8 15M12 12.2 16 15M12 12.2v5.4M8.6 20.4h6.8" strokeLinecap="round" />
    </>
  ),
  cheerleading: (
    <>
      <circle cx="9" cy="6" r="1.8" />
      <path d="M7.4 9.4 4 8M7.4 9.4 4.6 12.4M9 8.8v6M9 14.8 6.6 20M9 14.8l2.6 5.2" strokeLinecap="round" />
      <path d="M15.2 5.2l1.2 3.2 3.2 1.2-3.2 1.2-1.2 3.2-1.2-3.2-3.2-1.2 3.2-1.2 1.2-3.2Z" />
    </>
  ),
  powerlifting: (
    <>
      <path d="M4 9v6M7 6.6v10.8M17 6.6v10.8M20 9v6M17 12h-3M7 12h3" strokeLinecap="round" />
      <path d="M10 12h4" strokeLinecap="round" />
    </>
  ),
  armwrestling: (
    <>
      <path d="M4.4 15.6h5.2v3.2H4.4zM9.6 9.2h5.2c1.6 0 2.8 1.2 2.8 2.8v3.6H9.6z" strokeLinejoin="round" />
      <path d="M14.8 9.2V6.4M18.4 4.8 20 6.4" strokeLinecap="round" />
    </>
  ),
  bowling: (
    <>
      <circle cx="9.6" cy="8.4" r="3.4" />
      <circle cx="17.2" cy="15.8" r="3.4" />
      <path d="M8.4 7.2h.01M10.8 7.2h.01M9.6 9.6h.01M16 14.4h.01M18.4 14.4h.01" strokeLinecap="round" />
    </>
  ),
};

export function SportGlyph({ sport, size = 20, className }: Props) {  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[sport] ?? paths.football}
    </svg>
  );
}

const TILE_ACCENTS: Record<string, string> = {
  football: "#0f8259",
  "mini-football": "#bd0040",
  basketball: "#ff7a00",
  volleyball: "#0596d6",
  "table-tennis": "#f20f38",
  badminton: "#00a86b",
  chess: "#5c6f69",
  athletics: "#ffab00",
  skiing: "#0596d6",
  swimming: "#034a7d",
  sambo: "#bd0040",
  judo: "#3d5a80",
  boxing: "#781c33",
  kickboxing: "#f20f38",
  aerobics: "#ff5c8a",
  cheerleading: "#8c664d",
  powerlifting: "#ffab00",
  armwrestling: "#00a86b",
  bowling: "#1558a0",
};

export function SportTile({
  sport,
  size = 24,
  className = "",
}: {
  sport: string;
  size?: number;
  className?: string;
}) {
  const accent = TILE_ACCENTS[sport] ?? "#bd0040";
  return (
    <span
      className={`grid shrink-0 place-items-center ${className}`}
      style={{
        background: accent,
        color: onAccent(accent),
        width: size,
        height: size,
        borderRadius: Math.max(6, Math.round(size * 0.3)),
      }}
      aria-hidden="true"
    >
      <SportGlyph sport={sport} size={Math.round(size * 0.56)} />
    </span>
  );
}
