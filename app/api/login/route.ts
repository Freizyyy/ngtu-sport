import { NextResponse } from "next/server";
import { cabinetPassword, clearCabinetCookie, setCabinetCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  if (!body?.password || body.password !== cabinetPassword())
    return NextResponse.json({ error: "Неверный пароль" }, { status: 401 });

  await setCabinetCookie();
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearCabinetCookie();
  return NextResponse.json({ ok: true });
}
