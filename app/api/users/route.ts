import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import {
  createUserBySuperadmin,
  deleteUserBySuperadmin,
  findUserById,
  listUsersForSuperadmin,
  updateUserBySuperadmin,
} from "@/lib/db";
import type { SessionUser, UserRole } from "@/lib/types";

export const dynamic = "force-dynamic";

async function requireSuperadmin(): Promise<
  { user: SessionUser } | { errorResponse: NextResponse }
> {
  const session = await getSessionFromCookies();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: "UNAUTHORIZED" },
        { status: 401 }
      ),
    };
  }
  const verified = await findUserById(session.id);
  if (!verified) {
    return {
      errorResponse: NextResponse.json(
        { error: "UNAUTHORIZED" },
        { status: 401 }
      ),
    };
  }
  if (verified.role !== "SUPERADMIN") {
    return {
      errorResponse: NextResponse.json(
        { error: "FORBIDDEN" },
        { status: 403 }
      ),
    };
  }
  return { user: verified };
}

export async function GET() {
  const auth = await requireSuperadmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  const data = await listUsersForSuperadmin();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const auth = await requireSuperadmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const password = String(body?.password || "");
    const role: UserRole =
      body?.role === "SUPERADMIN" ? "SUPERADMIN" : "USER";
    const coupleCode = String(body?.coupleCode || "").trim();
    const createNewWorkspace = Boolean(body?.createNewWorkspace);

    if (!name || !email || password.length < 6) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }

    const result = await createUserBySuperadmin(
      { name, email, password, role, coupleCode, createNewWorkspace },
      auth.user
    );

    if (result.error) {
      const status = result.error === "INVALID_CODE" ? 404 : 409;
      return NextResponse.json({ error: result.error }, { status });
    }

    const updated = await listUsersForSuperadmin();
    return NextResponse.json({ user: result.user, ...updated });
  } catch (error) {
    console.error("Superadmin create user error:", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireSuperadmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = await request.json();
    const id = String(body?.id || "").trim();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const role: UserRole =
      body?.role === "SUPERADMIN" ? "SUPERADMIN" : "USER";
    const coupleCode = String(body?.coupleCode || "").trim();
    const newPassword =
      typeof body?.newPassword === "string" ? body.newPassword : "";

    if (!id || !name || !email || !coupleCode) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }
    if (newPassword && newPassword.length < 6) {
      return NextResponse.json({ error: "INVALID_PASSWORD" }, { status: 400 });
    }

    const result = await updateUserBySuperadmin(
      { id, name, email, role, coupleCode, newPassword },
      auth.user
    );

    if (result.error) {
      const status =
        result.error === "NOT_FOUND" || result.error === "INVALID_CODE"
          ? 404
          : result.error === "EMAIL_EXISTS"
          ? 409
          : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    const updated = await listUsersForSuperadmin();
    return NextResponse.json({ user: result.user, ...updated });
  } catch (error) {
    console.error("Superadmin update user error:", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireSuperadmin();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = await request.json();
    const id = String(body?.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }

    const result = await deleteUserBySuperadmin(id, auth.user);
    if (result.error) {
      const status = result.error === "NOT_FOUND" ? 404 : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    const updated = await listUsersForSuperadmin();
    return NextResponse.json({ ok: true, ...updated });
  } catch (error) {
    console.error("Superadmin delete user error:", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
