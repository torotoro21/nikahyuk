import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { registerNewCouple } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const password = String(body?.password || "");

    if (!name || !email || password.length < 6) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }

    const result = await registerNewCouple({ name, email, password });
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || "REGISTRATION_FAILED" },
        { status: 409 }
      );
    }

    const res = NextResponse.json({ user: result.user });
    setSessionCookie(res, result.user);
    return res;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
