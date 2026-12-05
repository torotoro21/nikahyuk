"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  Award,
  Camera,
  CameraOff,
  CheckCircle2,
  QrCode,
  Search,
  Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { formatCheckInTime } from "@/lib/format";
import type { GuestItem } from "@/lib/types";
import {
  CheckInPill,
  GuestCategoryPill,
  IOS_SPRING,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/GlassPrimitives";

const QrScanner = dynamic(
  () => import("@yudiel/react-qr-scanner").then((mod) => mod.Scanner),
  { ssr: false }
);

function extractGuestIdentifier(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    if (trimmed.startsWith("{")) {
      const parsed = JSON.parse(trimmed) as { id?: string; guestId?: string };
      if (parsed.id) return parsed.id;
      if (parsed.guestId) return parsed.guestId;
    }
  } catch {
    // not JSON
  }
  try {
    if (trimmed.includes("http://") || trimmed.includes("https://") || trimmed.includes("id=")) {
      const url = trimmed.startsWith("http")
        ? new URL(trimmed)
        : new URL(trimmed, "http://localhost:3000");
      const idParam = url.searchParams.get("id");
      if (idParam) return idParam;
      const toParam = url.searchParams.get("to");
      if (toParam) return toParam;
    }
  } catch {
    // fallback to raw string
  }
  return trimmed;
}

export function ScannerModule({
  guests,
  onScanCheckIn,
}: {
  guests: GuestItem[];
  onScanCheckIn: (
    identifier: string
  ) => Promise<{ guest: GuestItem | null; alreadyCheckedIn?: boolean }>;
}) {
  const { t, locale } = useLanguage();
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualQuery, setManualQuery] = useState("");
  const [scanResult, setScanResult] = useState<{
    status: "success" | "already" | "not_found";
    guest?: GuestItem;
  } | null>(null);

  const lastScannedRef = useRef<{ value: string; time: number }>({
    value: "",
    time: 0,
  });

  const handleIdentifierCheckIn = async (rawValue: string) => {
    const idOrName = extractGuestIdentifier(rawValue);
    if (!idOrName) return;

    const existing = guests.find(
      (g) =>
        g.id === idOrName || g.name.toLowerCase() === idOrName.toLowerCase()
    );
    const wasAlready = Boolean(existing?.checkedIn);

    const { guest } = await onScanCheckIn(idOrName);
    if (!guest) {
      setScanResult({ status: "not_found" });
      return;
    }
    setScanResult({
      status: wasAlready ? "already" : "success",
      guest,
    });
  };

  const manualMatches = useMemo(() => {
    const q = manualQuery.trim().toLowerCase();
    if (!q) return guests.slice(0, 6);
    return guests
      .filter(
        (g) => g.name.toLowerCase().includes(q) || g.id.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [guests, manualQuery]);

  const recentCheckedIn = useMemo(() => {
    return guests
      .filter((g) => g.checkedIn && g.checkedInAt)
      .sort((a, b) =>
        (b.checkedInAt || "").localeCompare(a.checkedInAt || "")
      )
      .slice(0, 6);
  }, [guests]);

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <h2 className="text-xl sm:text-2xl font-semibold ink-primary tracking-tight">
          {t.scanner.title}
        </h2>
        <p className="text-sm ink-secondary mt-0.5">{t.scanner.subtitle}</p>
      </StaggerItem>

      {/* Prominent Scan Feedback & VIP Alert Flash Banner */}
      <AnimatePresence mode="wait">
        {scanResult && (
          <motion.div
            key={`${scanResult.status}-${scanResult.guest?.id || "none"}`}
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={IOS_SPRING}
            className={`rounded-3xl p-5 sm:p-6 border ${
              scanResult.status === "not_found"
                ? "pill-unpaid"
                : scanResult.guest?.category === "VIP"
                ? "bg-[#1D1D1F] text-white border-[#B5945B]/70 shadow-[0_12px_36px_rgba(181,148,91,0.22)]"
                : "glass-card border-[#4A6B5D]/40"
            }`}
          >
            {scanResult.status === "not_found" ? (
              <div className="flex items-center gap-3">
                <AlertCircle className="w-6 h-6 shrink-0" strokeWidth={1.5} />
                <p className="text-sm font-medium">{t.scanner.guestNotFound}</p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  {scanResult.guest?.category === "VIP" && (
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B5945B] text-white text-xs font-semibold tracking-wider uppercase mb-2">
                      <Award className="w-4 h-4" strokeWidth={1.5} />
                      <span>{t.scanner.vipAlert}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`w-5 h-5 ${
                        scanResult.guest?.category === "VIP"
                          ? "text-[#E5CFA0]"
                          : "text-[#1E7E34]"
                      }`}
                      strokeWidth={1.5}
                    />
                    <span
                      className={`text-xs font-semibold uppercase tracking-wide ${
                        scanResult.guest?.category === "VIP"
                          ? "text-[#E5CFA0]"
                          : "text-[#1E7E34]"
                      }`}
                    >
                      {scanResult.status === "already"
                        ? t.scanner.alreadyCheckedIn
                        : t.scanner.checkInSuccess}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mt-1">
                    {scanResult.guest?.name}
                  </h3>
                  {scanResult.guest?.category === "VIP" && (
                    <p className="text-xs text-white/75 mt-1">
                      {t.scanner.vipSubtitle}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold tabular-nums ${
                      scanResult.guest?.category === "VIP"
                        ? "bg-white/15 text-white"
                        : "glass-inset ink-primary"
                    }`}
                  >
                    {scanResult.guest?.pax} Pax · #{scanResult.guest?.id}
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid: Camera Scanner + Manual Check-in Fallback */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Camera QR Scanner Card */}
        <StaggerItem className="lg:col-span-6 glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#B5945B]">
                  <QrCode className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className="text-base font-semibold ink-primary">
                  {cameraActive ? t.scanner.cameraActive : t.scanner.title}
                </h3>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setCameraError(null);
                  setCameraActive((v) => !v);
                }}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-medium inline-flex items-center gap-2 cursor-pointer ${
                  cameraActive ? "pill-unpaid" : "btn-primary"
                }`}
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="w-4 h-4" strokeWidth={1.5} />
                    <span>{t.scanner.stopCamera}</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
                    <span>{t.scanner.startCamera}</span>
                  </>
                )}
              </motion.button>
            </div>

            <div className="relative aspect-square max-h-[340px] w-full mx-auto rounded-3xl overflow-hidden glass-inset flex items-center justify-center">
              {cameraActive ? (
                <QrScanner
                  onScan={(detectedCodes) => {
                    const raw = detectedCodes?.[0]?.rawValue;
                    if (!raw) return;
                    const now = Date.now();
                    if (
                      lastScannedRef.current.value === raw &&
                      now - lastScannedRef.current.time < 3000
                    ) {
                      return;
                    }
                    lastScannedRef.current = { value: raw, time: now };
                    void handleIdentifierCheckIn(raw);
                  }}
                  onError={(err) => {
                    setCameraError(
                      err instanceof Error
                        ? err.message
                        : "Camera permission unavailable"
                    );
                  }}
                  styles={{
                    container: { width: "100%", height: "100%" },
                    video: { objectFit: "cover" },
                  }}
                />
              ) : (
                <div className="p-6 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl glass-card mx-auto flex items-center justify-center text-[#B5945B]">
                    <QrCode className="w-7 h-7" strokeWidth={1.5} />
                  </div>
                  <p className="text-sm font-medium ink-primary">
                    {t.scanner.startCamera}
                  </p>
                  <p className="text-xs ink-secondary max-w-xs mx-auto leading-relaxed">
                    {t.scanner.cameraFallbackNote}
                  </p>
                </div>
              )}
            </div>

            {cameraError && (
              <p className="mt-3 text-xs text-[#C92A2A]">{cameraError}</p>
            )}
          </div>

          <p className="mt-4 text-xs ink-secondary">
            {t.scanner.cameraFallbackNote}
          </p>
        </StaggerItem>

        {/* Manual Search Fallback Panel */}
        <StaggerItem className="lg:col-span-6 glass-card rounded-3xl p-6 flex flex-col">
          <h3 className="text-base font-semibold ink-primary mb-3">
            {t.scanner.manualSearchTitle}
          </h3>

          <div className="relative mb-4">
            <Search
              className="w-4 h-4 ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              type="text"
              placeholder={t.scanner.manualSearchPlaceholder}
              value={manualQuery}
              onChange={(e) => setManualQuery(e.target.value)}
              className="ios-input !pl-10"
            />
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[340px]">
            {manualMatches.map((g) => (
              <div
                key={g.id}
                className="glass-inset rounded-2xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <GuestCategoryPill category={g.category} />
                    <CheckInPill checkedIn={g.checkedIn} />
                  </div>
                  <p className="text-sm font-semibold ink-primary truncate mt-1">
                    {g.name}
                  </p>
                  <p className="text-xs ink-secondary tabular-nums inline-flex items-center gap-1">
                    <Users className="w-3 h-3" strokeWidth={1.5} />
                    {g.pax} pax · #{g.id}
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleIdentifierCheckIn(g.id)}
                  className="min-h-[44px] px-4 rounded-xl btn-primary text-xs font-medium shrink-0 cursor-pointer"
                >
                  {t.guests.markPresent}
                </motion.button>
              </div>
            ))}
          </div>
        </StaggerItem>
      </div>

      {/* Recent Check-ins Log */}
      <StaggerItem className="glass-card rounded-3xl p-6">
        <h3 className="text-base font-semibold ink-primary mb-4">
          {t.scanner.recentCheckIns}
        </h3>
        {recentCheckedIn.length === 0 ? (
          <p className="text-sm ink-secondary">{t.scanner.noCheckInsYet}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentCheckedIn.map((g) => (
              <div
                key={g.id}
                className="glass-inset rounded-2xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold ink-primary truncate">
                    {g.name}
                  </p>
                  <p className="text-xs ink-secondary tabular-nums mt-0.5">
                    {formatCheckInTime(g.checkedInAt, locale)}
                  </p>
                </div>
                <GuestCategoryPill category={g.category} />
              </div>
            ))}
          </div>
        )}
      </StaggerItem>
    </StaggerContainer>
  );
}
