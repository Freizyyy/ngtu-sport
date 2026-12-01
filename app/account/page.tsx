import { redirect } from "next/navigation";
import { isCabinetUser } from "@/lib/auth";
import { AccountClient } from "./AccountClient";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  if (!(await isCabinetUser())) redirect("/login");
  return <AccountClient />;
}
