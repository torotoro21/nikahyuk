import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { validateSessionUser } from "@/lib/db";
import { LoginView } from "@/components/auth/LoginView";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSessionFromCookies();
  const existing = await validateSessionUser(session);
  if (existing) {
    if (existing.role === "SUPERADMIN") {
      redirect("/users");
    }
    redirect("/");
  }
  return <LoginView />;
}
