"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/", label: "Главная", icon: "home" },
  { href: "/sports", label: "Виды спорта", icon: "grid" },
  { href: "/schedule", label: "Календарь", icon: "calendar" },
  { href: "/medals", label: "Медали", icon: "cup" },
  { href: "/account", label: "Кабинет", icon: "edit" },
] as const;

const iconPaths: Record<string, React.ReactNode> = {
  home: <path d="M4 10.5 12 4l8 6.5V20H4v-9.5Z" strokeLinecap="round" strokeLinejoin="round" />,
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.6" />
      <rect x="13" y="4" width="7" height="7" rx="1.6" />
      <rect x="4" y="13" width="7" height="7" rx="1.6" />
      <rect x="13" y="13" width="7" height="7" rx="1.6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3.5V6M16 3.5V6" strokeLinecap="round" />
    </>
  ),
  cup: (
    <>
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" strokeLinejoin="round" />
      <path d="M7 5.5H4.5V8a3 3 0 0 0 3 3M17 5.5h2.5V8a3 3 0 0 1-3 3M12 14v3.5M8.5 20.5h7" strokeLinecap="round" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4l10-10-4-4L4 16v4Z" strokeLinejoin="round" />
      <path d="M13.5 5.5 16.5 2.5l4 4-3 3" strokeLinejoin="round" />
    </>
  ),
};

function NavIcon({ name, active }: { name: string; active: boolean }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2 : 1.7}
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-line bg-surface/80 px-4 py-6 backdrop-blur lg:flex">
        <Link href="/" className="mb-7 px-1">
          <Wordmark />
        </Link>
        <nav className="flex flex-col gap-1" aria-label="Основная навигация">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition ${
                  active
                    ? "bg-brand/10 text-brand"
                    : "text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                <NavIcon name={item.icon} active={active} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/search"
          className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2 text-[13px] text-muted transition hover:border-brand/40 hover:text-ink"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" strokeLinecap="round" />
          </svg>
          Найти команду или матч
        </Link>

        <div className="mt-auto space-y-3">
          <div className="rounded-2xl bg-surface-2 p-3.5">
            <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-brand-bright" />
              Кабинет
            </div>
            <p className="text-[11.5px] leading-snug text-muted">
              Представители факультетов вносят матчи и счёт в{" "}
              <Link href="/account" className="font-medium text-brand hover:underline">
                личном кабинете
              </Link>
              .
            </p>
          </div>
          <div className="flex items-center justify-between px-1">
            <span className="text-[12px] font-medium text-muted">Тема оформления</span>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-bg/85 px-4 py-3 backdrop-blur-md sm:px-6 lg:hidden">
          <Link href="/">
            <Wordmark compact />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/search"
              aria-label="Поиск"
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:text-brand"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" strokeLinecap="round" />
              </svg>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1180px] px-4 pb-28 pt-4 sm:px-6 sm:pt-6 lg:pb-12">
          {children}
        </main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
        aria-label="Навигация по разделам"
      >
        <div className="mx-auto flex max-w-md items-stretch justify-between px-2">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 flex-col items-center gap-1 py-2 text-[11.5px] font-semibold transition ${
                  active ? "text-[#9c0036]" : "text-[#20302c]"
                }`}
              >
                <NavIcon name={item.icon} active={active} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
