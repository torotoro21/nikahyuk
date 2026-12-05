"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getStaticDatabase } from "@/lib/staticStore";
import type { WeddingDatabase } from "@/lib/types";
import { PublicInvitationView } from "@/components/PublicInvitationView";

function UndanganContent() {
  const params = useSearchParams();
  const guestParamName = params.get("to") || "";
  const guestParamId = params.get("id") || "";
  const coupleCode = params.get("code") || undefined;

  const [db, setDb] = useState<WeddingDatabase | null>(null);

  useEffect(() => {
    setDb(getStaticDatabase(coupleCode));
  }, [coupleCode]);

  if (!db) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#F5F5F7] text-[#6E6E73] text-sm">
        Loading Invitation...
      </div>
    );
  }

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

export default function UndanganPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] flex items-center justify-center bg-[#F5F5F7] text-[#6E6E73] text-sm">
          Loading Invitation...
        </div>
      }
    >
      <UndanganContent />
    </Suspense>
  );
}
