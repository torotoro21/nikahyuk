"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStaticDatabase, getStaticSession } from "@/lib/staticStore";
import type { SessionUser, WeddingDatabase } from "@/lib/types";
import { AdminApp } from "@/components/AdminApp";

export default function UsersManagementPage() {
  const router = useRouter();
  const [ready, setReady] = useState<{
    db: WeddingDatabase;
    user: SessionUser;
  } | null>(null);

  useEffect(() => {
    const user = getStaticSession();
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "SUPERADMIN") {
      router.replace("/");
      return;
    }
    const db = getStaticDatabase(user.coupleCode);
    setReady({ db, user });
  }, [router]);

  if (!ready) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[var(--canvas)] ink-secondary text-sm">
        Loading...
      </div>
    );
  }

  return (
    <AdminApp
      initialDb={ready.db}
      currentUser={ready.user}
      initialModule="users"
    />
  );
}
