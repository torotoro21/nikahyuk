import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { getDatabase, validateSessionUser } from "@/lib/db";
import { AdminApp } from "@/components/AdminApp";

export const dynamic = "force-dynamic";

export default async function UsersManagementPage() {
  const session = await getSessionFromCookies();
  const verifiedUser = await validateSessionUser(session);
  if (!verifiedUser) {
    redirect("/login");
  }

  if (verifiedUser.role !== "SUPERADMIN") {
    redirect("/");
  }

  const initialDb = await getDatabase(verifiedUser.coupleCode);
  return (
    <AdminApp
      initialDb={initialDb}
      currentUser={verifiedUser}
      initialModule="users"
    />
  );
}
