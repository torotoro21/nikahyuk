import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { authenticateUsherByCoupleCode } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const coupleCode = String(body?.coupleCode || "").trim();

    if (!coupleCode) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }

    const user = await authenticateUsherByCoupleCode(coupleCode);
    if (!user) {
      return NextResponse.json({ error: "INVALID_CODE" }, { status: 404 });
    }

    const res = NextResponse.json({ user });
    setSessionCookie(res, user);
    return res;
  } catch (error) {
    console.error("Usher login error:", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
