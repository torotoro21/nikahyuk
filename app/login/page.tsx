"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getStaticSession } from "@/lib/staticStore";
import { LoginView } from "@/components/auth/LoginView";

export default function LoginPage() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const existing = getStaticSession();
    if (existing) {
      router.replace(existing.role === "SUPERADMIN" ? "/users" : "/");
      return;
    }
    setChecked(true);
  }, [router]);

  if (!checked) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[var(--canvas)] ink-secondary text-sm">
        Loading...
      </div>
    );
  }

  return <LoginView />;
}
