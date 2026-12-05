import { NextResponse } from "next/server";
import {
  decodePasswordResetUserId,
  verifyPasswordResetToken,
} from "@/lib/auth";
import { findUserAccountById, resetUserPassword } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      token?: string;
      password?: string;
    };
    const token = String(body.token || "").trim();
    const password = String(body.password || "");

    if (!token || password.length < 6) {
      return NextResponse.json(
        { error: "INVALID_INPUT" },
        { status: 400 }
      );
    }

    const userId = decodePasswordResetUserId(token);
    if (!userId) {
      return NextResponse.json(
        { error: "INVALID_OR_EXPIRED_TOKEN" },
        { status: 400 }
      );
    }

    const user = await findUserAccountById(userId);
    if (
      !user ||
      !verifyPasswordResetToken(token, {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
      })
    ) {
      return NextResponse.json(
        { error: "INVALID_OR_EXPIRED_TOKEN" },
        { status: 400 }
      );
    }

    const updated = await resetUserPassword(user.id, password);
    if (!updated) {
      return NextResponse.json(
        { error: "INVALID_OR_EXPIRED_TOKEN" },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
