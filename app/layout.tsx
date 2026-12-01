import type { Metadata } from "next";
import "./globals.css";
import { SeasonProvider } from "@/lib/season";
import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "НГТУ Спорт — спартакиада НЭТИ",
  description:
    "Все виды спорта НГТУ: календарь матчей, счёт в реальном времени, таблицы видов и медальный зачёт факультетов.",
};

const themeScript = `try{var t=localStorage.getItem('ngtu-sport:theme');document.documentElement.dataset.theme=t==='dark'?'dark':'light';}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <SeasonProvider initialNow={Date.now()}>
          <AppShell>{children}</AppShell>
        </SeasonProvider>
      </body>
    </html>
  );
}
