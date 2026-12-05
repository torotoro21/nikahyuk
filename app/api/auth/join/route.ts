import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { joinPartnerWithCode } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const password = String(body?.password || "");
    const coupleCode = String(body?.coupleCode || "").trim();

    if (!name || !email || password.length < 6 || !coupleCode) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }

    const result = await joinPartnerWithCode({
      name,
      email,
      password,
      coupleCode,
    });
    if (result.error || !result.user) {
      const status = result.error === "INVALID_CODE" ? 404 : 409;
      return NextResponse.json(
        { error: result.error || "JOIN_FAILED" },
        { status }
      );
    }

    const res = NextResponse.json({ user: result.user });
    setSessionCookie(res, result.user);
    return res;
  } catch (error) {
    console.error("Join partner error:", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
