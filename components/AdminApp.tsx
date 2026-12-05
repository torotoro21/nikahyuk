"use client";

import React, { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AdminModuleId,
  BudgetItem,
  GiftsData,
  GuestItem,
  KuaChecklistItem,
  RundownItem,
  SessionUser,
  SeserahanItem,
  VendorItem,
  WeddingDatabase,
  WeddingInfo,
} from "@/lib/types";
import { AdminShell } from "@/components/shell/AdminShell";
import { DashboardModule } from "@/components/modules/DashboardModule";
import { BudgetModule } from "@/components/modules/BudgetModule";
import { VendorsModule } from "@/components/modules/VendorsModule";
import { EventsModule } from "@/components/modules/EventsModule";
import { GuestsModule } from "@/components/modules/GuestsModule";
import { ScannerModule } from "@/components/modules/ScannerModule";
import { TraditionsModule } from "@/components/modules/TraditionsModule";
import { InvitationSettingsModule } from "@/components/modules/InvitationSettingsModule";
import { ActivityLogModule } from "@/components/modules/ActivityLogModule";
import { UserManagementModule } from "@/components/modules/UserManagementModule";

export function AdminApp({
  initialDb,
  currentUser,
  initialModule = "dashboard",
}: {
  initialDb: WeddingDatabase;
  currentUser: SessionUser;
  initialModule?: AdminModuleId;
}) {
  const router = useRouter();
  const [db, setDb] = useState<WeddingDatabase>(initialDb);
  const resolvedInitial: AdminModuleId =
    currentUser.role === "SUPERADMIN"
      ? "users"
      : currentUser.role === "PAGAR_AYU"
      ? initialModule === "guests"
        ? "guests"
        : "scanner"
      : initialModule === "users"
      ? "dashboard"
      : initialModule;
  const [activeModule, setActiveModule] =
    useState<AdminModuleId>(resolvedInitial);
  const [savingState, setSavingState] = useState<"idle" | "saving" | "saved">(
    "idle"
  );

  const handleSelectModule = useCallback(
    (id: AdminModuleId) => {
      if (currentUser.role === "SUPERADMIN") {
        setActiveModule("users");
        return;
      }
      if (currentUser.role === "PAGAR_AYU") {
        if (id === "scanner" || id === "guests") {
          setActiveModule(id);
        }
        return;
      }
      if (id === "users") return;
      setActiveModule(id);
    },
    [currentUser.role]
  );

  const refreshDb = useCallback(async () => {
    const res = await fetch("/api/wedding", { cache: "no-store" });
    if (res.ok) {
      const nextDb = (await res.json()) as WeddingDatabase;
      setDb(nextDb);
    }
  }, []);

  const mutateApi = useCallback(
    async <T = unknown,>(
      action: string,
      payload: unknown
    ): Promise<{ db?: WeddingDatabase } & T> => {
      setSavingState("saving");
      try {
        const res = await fetch("/api/wedding", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, payload }),
        });
        if (res.status === 401) {
          router.push("/login");
          return {} as { db?: WeddingDatabase } & T;
        }
        const data = await res.json();
        if (data.db) {
          setDb(data.db);
        }
        setSavingState("saved");
        window.setTimeout(() => {
          setSavingState((prev) => (prev === "saved" ? "idle" : prev));
        }, 1600);
        return data;
      } catch (err) {
        setSavingState("idle");
        throw err;
      }
    },
    [router]
  );

  const handleUpdateWedding = useCallback(
    async (partial: Partial<WeddingInfo>) => {
      await mutateApi("updateWedding", partial);
    },
    [mutateApi]
  );

  const handleUpsertBudget = useCallback(
    async (item: BudgetItem) => {
      await mutateApi("upsertBudget", item);
    },
    [mutateApi]
  );

  const handleDeleteBudget = useCallback(
    async (id: string) => {
      await mutateApi("deleteBudget", { id });
    },
    [mutateApi]
  );

  const handleUpsertVendor = useCallback(
    async (item: VendorItem) => {
      await mutateApi("upsertVendor", item);
    },
    [mutateApi]
  );

  const handleDeleteVendor = useCallback(
    async (id: string) => {
      await mutateApi("deleteVendor", { id });
    },
    [mutateApi]
  );

  const handleUpsertRundown = useCallback(
    async (item: RundownItem) => {
      await mutateApi("upsertRundown", item);
    },
    [mutateApi]
  );

  const handleDeleteRundown = useCallback(
    async (id: string) => {
      await mutateApi("deleteRundown", { id });
    },
    [mutateApi]
  );

  const handleUpsertGuest = useCallback(
    async (item: GuestItem) => {
      await mutateApi("upsertGuest", item);
    },
    [mutateApi]
  );

  const handleDeleteGuest = useCallback(
    async (id: string) => {
      await mutateApi("deleteGuest", { id });
    },
    [mutateApi]
  );

  const handleCheckInGuest = useCallback(
    async (guestId: string, checkedIn: boolean) => {
      await mutateApi("checkInGuest", { guestId, checkedIn });
    },
    [mutateApi]
  );

  const handleScannerCheckIn = useCallback(
    async (identifier: string) => {
      const res = await mutateApi<{ guest?: GuestItem }>("checkInGuest", {
        guestId: identifier,
        checkedIn: true,
      });
      return { guest: res.guest || null };
    },
    [mutateApi]
  );

  const handleUpsertSeserahan = useCallback(
    async (item: SeserahanItem) => {
      await mutateApi("upsertSeserahan", item);
    },
    [mutateApi]
  );

  const handleDeleteSeserahan = useCallback(
    async (id: string) => {
      await mutateApi("deleteSeserahan", { id });
    },
    [mutateApi]
  );

  const handleUpsertKuaItem = useCallback(
    async (item: KuaChecklistItem) => {
      await mutateApi("upsertKuaItem", item);
    },
    [mutateApi]
  );

  const handleDeleteKuaItem = useCallback(
    async (id: string) => {
      await mutateApi("deleteKuaItem", { id });
    },
    [mutateApi]
  );

  const handleUpdateGifts = useCallback(
    async (partial: Partial<GiftsData>) => {
      await mutateApi("updateGifts", partial);
    },
    [mutateApi]
  );

  return (
    <AdminShell
      activeModule={activeModule}
      onSelectModule={handleSelectModule}
      wedding={db.wedding}
      currentUser={currentUser}
      savingState={savingState}
    >
      {activeModule === "dashboard" && (
        <DashboardModule
          db={db}
          onNavigate={setActiveModule}
          onUpdateWedding={handleUpdateWedding}
        />
      )}

      {activeModule === "budgets" && (
        <BudgetModule
          budgets={db.budgets}
          wedding={db.wedding}
          onUpsertBudget={handleUpsertBudget}
          onDeleteBudget={handleDeleteBudget}
          onUpdateWedding={handleUpdateWedding}
        />
      )}

      {activeModule === "vendors" && (
        <VendorsModule
          vendors={db.vendors}
          onUpsertVendor={handleUpsertVendor}
          onDeleteVendor={handleDeleteVendor}
        />
      )}

      {activeModule === "events" && (
        <EventsModule
          wedding={db.wedding}
          rundown={db.rundown}
          onUpdateWedding={handleUpdateWedding}
          onUpsertRundown={handleUpsertRundown}
          onDeleteRundown={handleDeleteRundown}
        />
      )}

      {activeModule === "guests" && (
        <GuestsModule
          guests={db.guests}
          coupleCode={db.wedding.coupleCode}
          usherMode={currentUser.role === "PAGAR_AYU"}
          onUpsertGuest={handleUpsertGuest}
          onDeleteGuest={handleDeleteGuest}
          onCheckInGuest={handleCheckInGuest}
          onOpenScanner={() => handleSelectModule("scanner")}
        />
      )}

      {activeModule === "scanner" && (
        <ScannerModule
          guests={db.guests}
          onScanCheckIn={handleScannerCheckIn}
        />
      )}

      {activeModule === "traditions" && (
        <TraditionsModule
          seserahan={db.seserahan}
          kuaChecklist={db.kuaChecklist}
          onUpsertSeserahan={handleUpsertSeserahan}
          onDeleteSeserahan={handleDeleteSeserahan}
          onUpsertKuaItem={handleUpsertKuaItem}
          onDeleteKuaItem={handleDeleteKuaItem}
        />
      )}

      {activeModule === "invitation" && (
        <InvitationSettingsModule
          wedding={db.wedding}
          gifts={db.gifts}
          onUpdateWedding={handleUpdateWedding}
          onUpdateGifts={handleUpdateGifts}
          onDbReplaced={setDb}
        />
      )}

      {activeModule === "activity" && (
        <ActivityLogModule logs={db.activityLogs} />
      )}

      {activeModule === "users" && currentUser.role === "SUPERADMIN" && (
        <UserManagementModule
          currentUser={currentUser}
          onMutated={refreshDb}
        />
      )}
    </AdminShell>
  );
}
