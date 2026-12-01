import { redirect } from "next/navigation";
import Link from "next/link";
import { isCabinetUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isCabinetUser()) redirect("/account");

  return (
    <div className="mx-auto max-w-[420px] space-y-5 py-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">Кабинет</p>
        <h1 className="mt-1 text-[23px] font-bold tracking-tight sm:text-[27px]">
          Вход для представителей
        </h1>
        <p className="mt-1.5 text-[12.5px] text-muted">
          Кабинет нужен, чтобы вносить и править результаты матчей Спартакиады. Пароль выдаёт
          спортклуб НГТУ.
        </p>
      </header>
      <LoginForm />
      <Link href="/" className="inline-block text-[12.5px] font-medium text-brand hover:underline">
        ← На главную
      </Link>
    </div>
  );
}
