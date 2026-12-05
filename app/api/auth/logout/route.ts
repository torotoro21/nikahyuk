import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionFromCookies } from "@/lib/auth";
import { recordLogoutLog } from "@/lib/db";

export async function POST() {
  try {
    const session = await getSessionFromCookies();
    if (session) {
      await recordLogoutLog(session);
    }
    const res = NextResponse.json({ ok: true });
    clearSessionCookie(res);
    return res;
  } catch (error) {
    console.error("Logout error:", error);
    const res = NextResponse.json({ ok: true });
    clearSessionCookie(res);
    return res;
  }
}
