import type { Locale } from "./types";

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return "Rp\u00A0" + new Intl.NumberFormat("id-ID").format(safe);
}

export function formatWeddingDate(dateStr: string, locale: Locale): string {
  if (!dateStr) return "-";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatShortDate(dateStr: string, locale: Locale): string {
  if (!dateStr) return "-";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatCheckInTime(iso: string | null, locale: Locale): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "short",
  }).format(d);
}

export function getAppBaseUrl(): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${basePath}`;
  }
  return `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}${basePath}`;
}

export function buildGuestInvitationUrl(
  guestName: string,
  guestId: string,
  baseUrl?: string
): string {
  const base = (baseUrl || getAppBaseUrl()).replace(/\/$/, "");
  const params = new URLSearchParams();
  params.set("to", guestName);
  params.set("id", guestId);
  return `${base}/undangan/?${params.toString()}`;
}

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7);
  const stamp = Date.now().toString(36).slice(-4);
  return `${prefix}_${stamp}${rand}`;
}
