"use client";

import { useState } from "react";
import { Card } from "@/components/ui";

export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    if (!password) {
      setError("Введите пароль.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (!res.ok) {
      setError("Неверный пароль. Попробуйте ещё раз.");
      return;
    }
    window.location.replace("/account");
  };

  return (
    <Card className="p-5">
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="text-[12px] font-medium text-muted">Пароль кабинета</span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            className="mt-1.5 h-11 w-full rounded-xl border border-line bg-surface px-3 text-[14px] outline-none focus:border-brand"
            placeholder="••••••••"
          />
        </label>
        {error ? <p className="text-[12.5px] font-medium text-brand">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="h-11 w-full rounded-xl bg-brand px-4 text-[13.5px] font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Проверяем…" : "Войти"}
        </button>
      </form>
    </Card>
  );
}
