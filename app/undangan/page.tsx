import { getDatabase } from "@/lib/db";
import { PublicInvitationView } from "@/components/PublicInvitationView";

export const dynamic = "force-dynamic";

export default async function UndanganPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string; id?: string; code?: string }>;
}) {
  const params = await searchParams;
  const coupleCode = typeof params.code === "string" ? params.code : undefined;
  const db = await getDatabase(coupleCode);

  const guestParamName = typeof params.to === "string" ? params.to : "";
  const guestParamId = typeof params.id === "string" ? params.id : "";

  const matchedGuest =
    db.guests.find(
      (g) =>
        (guestParamId && g.id === guestParamId) ||
        (guestParamName &&
          g.name.toLowerCase() === guestParamName.trim().toLowerCase())
    ) || null;

  return (
    <PublicInvitationView
      initialDb={db}
      guestParamName={guestParamName}
      guestParamId={guestParamId}
      matchedGuest={matchedGuest}
    />
  );
}
