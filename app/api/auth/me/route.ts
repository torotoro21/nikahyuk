import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { getPartnerMembers, validateSessionUser } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSessionFromCookies();
  const verifiedUser = await validateSessionUser(session);
  if (!verifiedUser) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  const partners = await getPartnerMembers(verifiedUser.coupleCode);
  return NextResponse.json({ user: verifiedUser, partners });
}
