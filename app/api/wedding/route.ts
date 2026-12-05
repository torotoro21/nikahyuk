import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import {
  checkInGuest,
  claimWishlistItem,
  deleteBudget,
  deleteGuest,
  deleteKuaItem,
  deleteRundown,
  deleteSeserahan,
  deleteVendor,
  getDatabase,
  updateGifts,
  updateWeddingInfo,
  upsertBudget,
  upsertGuest,
  upsertKuaItem,
  upsertRundown,
  upsertSeserahan,
  upsertVendor,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const codeParam = searchParams.get("code");
    const session = await getSessionFromCookies();
    const coupleCode = codeParam || session?.coupleCode || undefined;
    const db = await getDatabase(coupleCode);
    return NextResponse.json(db);
  } catch (error) {
    console.error("Failed to read wedding database:", error);
    return NextResponse.json(
      { error: "Failed to load wedding data" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, payload } = body ?? {};

    // Public guest action on /undangan (no auth required)
    if (action === "claimWishlist") {
      const { db, item } = await claimWishlistItem(
        payload.wishlistId,
        payload.claimedBy ?? "",
        payload.claimed ?? true,
        payload.coupleCode
      );
      if (!item) {
        return NextResponse.json(
          { error: "Wishlist item not found", db },
          { status: 404 }
        );
      }
      return NextResponse.json({ db, item });
    }

    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    if (session.role === "PAGAR_AYU" && action !== "checkInGuest") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }

    const ctx = {
      actorName: session.name,
      coupleCode: session.coupleCode,
    };

    switch (action) {
      case "updateWedding": {
        const db = await updateWeddingInfo(payload, ctx);
        return NextResponse.json({ db });
      }
      case "upsertBudget": {
        const db = await upsertBudget(payload, ctx);
        return NextResponse.json({ db });
      }
      case "deleteBudget": {
        const db = await deleteBudget(payload.id, ctx);
        return NextResponse.json({ db });
      }
      case "upsertVendor": {
        const db = await upsertVendor(payload, ctx);
        return NextResponse.json({ db });
      }
      case "deleteVendor": {
        const db = await deleteVendor(payload.id, ctx);
        return NextResponse.json({ db });
      }
      case "upsertRundown": {
        const db = await upsertRundown(payload, ctx);
        return NextResponse.json({ db });
      }
      case "deleteRundown": {
        const db = await deleteRundown(payload.id, ctx);
        return NextResponse.json({ db });
      }
      case "upsertGuest": {
        const db = await upsertGuest(payload, ctx);
        return NextResponse.json({ db });
      }
      case "deleteGuest": {
        const db = await deleteGuest(payload.id, ctx);
        return NextResponse.json({ db });
      }
      case "checkInGuest": {
        const { db, guest } = await checkInGuest(
          payload.guestId,
          payload.checkedIn ?? true,
          ctx
        );
        if (!guest) {
          return NextResponse.json(
            { error: "Guest not found", db },
            { status: 404 }
          );
        }
        return NextResponse.json({ db, guest });
      }
      case "upsertSeserahan": {
        const db = await upsertSeserahan(payload, ctx);
        return NextResponse.json({ db });
      }
      case "deleteSeserahan": {
        const db = await deleteSeserahan(payload.id, ctx);
        return NextResponse.json({ db });
      }
      case "upsertKuaItem": {
        const db = await upsertKuaItem(payload, ctx);
        return NextResponse.json({ db });
      }
      case "deleteKuaItem": {
        const db = await deleteKuaItem(payload.id, ctx);
        return NextResponse.json({ db });
      }
      case "updateGifts": {
        const db = await updateGifts(payload, ctx);
        return NextResponse.json({ db });
      }
      default:
        return NextResponse.json(
          { error: `Unknown action: ${String(action)}` },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Failed to mutate wedding database:", error);
    return NextResponse.json(
      { error: "Failed to save changes" },
      { status: 500 }
    );
  }
}
