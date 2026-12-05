import { NextResponse } from "next/server";
import { createPasswordResetToken } from "@/lib/auth";
import { findUserByEmail } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
    };
    const email = String(body.email || "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { error: "MISSING_EMAIL" },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(email);
    if (user && user.email.includes("@")) {
      const token = createPasswordResetToken({
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
      });

      const originHeader =
        request.headers.get("origin") ||
        process.env.NEXT_PUBLIC_APP_URL ||
        "http://localhost:3000";
      const baseUrl = originHeader.replace(/\/+$/, "");
      const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(
        token
      )}`;

      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });
    }

    // Always return ok: true so attackers cannot enumerate registered emails.
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
