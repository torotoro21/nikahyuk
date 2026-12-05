"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import {
  buildGuestInvitationUrl,
  createId,
  formatCheckInTime,
  getAppBaseUrl,
} from "@/lib/format";
import type { GuestCategory, GuestItem } from "@/lib/types";
import {
  CheckInPill,
  CopyButton,
  GlassModal,
  GlassSelect,
  GuestCategoryPill,
  IOS_SPRING,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/GlassPrimitives";

const GUEST_CATEGORIES: GuestCategory[] = [
  "VIP",
  "Keluarga Pria",
  "Keluarga Wanita",
  "Teman",
];

export function GuestsModule({
  guests,
  coupleCode,
  usherMode = false,
  onUpsertGuest,
  onDeleteGuest,
  onCheckInGuest,
  onOpenScanner,
}: {
  guests: GuestItem[];
  coupleCode?: string;
  usherMode?: boolean;
  onUpsertGuest: (item: GuestItem) => Promise<void>;
  onDeleteGuest: (id: string) => Promise<void>;
  onCheckInGuest: (guestId: string, checkedIn: boolean) => Promise<void>;
  onOpenScanner: () => void;
}) {
  const { t, locale, translateGuestCategory } = useLanguage();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<GuestCategory | "ALL">(
    "ALL"
  );
  const [baseUrl, setBaseUrl] = useState("http://localhost:3000");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GuestItem | null>(null);
  const [form, setForm] = useState({
    name: "",
    category: "Teman" as GuestCategory,
    pax: 2,
  });

  useEffect(() => {
    setBaseUrl(getAppBaseUrl());
  }, []);

  const filteredGuests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guests.filter((g) => {
      if (categoryFilter !== "ALL" && g.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) || g.id.toLowerCase().includes(q)
      );
    });
  }, [guests, search, categoryFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", category: "Teman", pax: 2 });
    setModalOpen(true);
  };

  const openEdit = (g: GuestItem) => {
    setEditing(g);
    setForm({ name: g.name, category: g.category, pax: g.pax });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpsertGuest({
      id: editing ? editing.id : createId("gst"),
      name: form.name.trim(),
      category: form.category,
      pax: Math.max(1, Number(form.pax) || 1),
      checkedIn: editing ? editing.checkedIn : false,
      checkedInAt: editing ? editing.checkedInAt : null,
    });
    setModalOpen(false);
  };

  const makePersonalUrl = (name: string, id: string) => {
    const base = buildGuestInvitationUrl(name, id, baseUrl);
    if (coupleCode && coupleCode !== "NK-8X2P99") {
      return `${base}&code=${encodeURIComponent(coupleCode)}`;
    }
    return base;
  };

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Name",
      "Category",
      "Estimated Pax",
      "Checked In",
      "Checked In At",
      "Personal Invitation URL",
    ];
    const escapeCsv = (val: string | number | boolean) => {
      const str = String(val ?? "");
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const rows = guests.map((g) => [
      g.id,
      g.name,
      g.category,
      g.pax,
      g.checkedIn ? "Hadir" : "Belum Hadir",
      g.checkedInAt || "",
      makePersonalUrl(g.name, g.id),
    ]);
    const csvContent =
      "\uFEFF" +
      [headers, ...rows].map((r) => r.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "buku-tamu-nikahyuk.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const categorySelectOptions = GUEST_CATEGORIES.map((cat) => ({
    value: cat,
    label: translateGuestCategory(cat),
  }));

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold ink-primary tracking-tight">
            {t.guests.title}
          </h2>
          <p className="text-sm ink-secondary mt-0.5">{t.guests.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onOpenScanner}
            className="min-h-[44px] px-4 rounded-2xl glass-card text-xs sm:text-sm font-medium ink-primary inline-flex items-center gap-2 cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
            <span>{t.guests.openScanner}</span>
          </motion.button>

          {!usherMode && (
            <>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleExportCsv}
                className="min-h-[44px] px-4 rounded-2xl glass-card text-xs sm:text-sm font-medium ink-primary inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#4A6B5D]" strokeWidth={1.5} />
                <span>{t.guests.exportCsv}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={IOS_SPRING}
                onClick={openAdd}
                className="min-h-[44px] px-4 rounded-2xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
                <span>{t.guests.addGuest}</span>
              </motion.button>
            </>
          )}
        </div>
      </StaggerItem>

      <StaggerItem className="glass-card rounded-3xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder={t.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ios-input !pl-10"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(["ALL", ...GUEST_CATEGORIES] as const).map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "btn-primary"
                    : "glass-inset ink-secondary hover:ink-primary"
                }`}
              >
                {cat === "ALL" ? t.allCategories : translateGuestCategory(cat)}
              </button>
            );
          })}
        </div>
      </StaggerItem>

      {filteredGuests.length === 0 ? (
        <StaggerItem className="glass-card rounded-3xl p-8 text-center text-sm ink-secondary">
          {t.guests.empty}
        </StaggerItem>
      ) : (
        <StaggerItem className="space-y-3">
          {filteredGuests.map((guest) => {
            const personalUrl = makePersonalUrl(guest.name, guest.id);
            const relativePreviewHref = `/undangan?to=${encodeURIComponent(
              guest.name
            )}&id=${encodeURIComponent(guest.id)}${
              coupleCode && coupleCode !== "NK-8X2P99"
                ? `&code=${encodeURIComponent(coupleCode)}`
                : ""
            }`;

            return (
              <div
                key={guest.id}
                className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <GuestCategoryPill category={guest.category} />
                    <CheckInPill checkedIn={guest.checkedIn} />
                    <span className="inline-flex items-center gap-1 text-xs ink-secondary tabular-nums">
                      <Users className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {guest.pax} pax
                    </span>
                    <span className="text-[11px] ink-secondary font-mono">
                      #{guest.id}
                    </span>
                  </div>

                  <h4 className="text-base font-semibold ink-primary mt-2">
                    {guest.name}
                  </h4>

                  <p className="text-xs ink-secondary mt-1 truncate font-mono">
                    {personalUrl}
                  </p>

                  {guest.checkedIn && guest.checkedInAt && (
                    <p className="text-xs text-[#1E7E34] mt-1 tabular-nums">
                      {t.guests.checkedInAt}{" "}
                      {formatCheckInTime(guest.checkedInAt, locale)}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t lg:border-t-0 border-black/5 pt-3 lg:pt-0">
                  {!usherMode && (
                    <>
                      <CopyButton
                        text={personalUrl}
                        label={t.guests.copyLink}
                        copiedLabel={t.copied}
                      />

                      <Link
                        href={relativePreviewHref}
                        target="_blank"
                        aria-label={t.guests.previewGuest}
                        title={t.guests.previewGuest}
                        className="min-w-[44px] min-h-[44px] px-3 rounded-xl glass-inset ink-primary hover:opacity-90 inline-flex items-center justify-center gap-1.5 text-xs font-medium"
                      >
                        <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                      </Link>
                    </>
                  )}

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onCheckInGuest(guest.id, !guest.checkedIn)}
                    className={`min-h-[44px] px-3.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                      guest.checkedIn
                        ? "glass-inset ink-secondary"
                        : "bg-[#4A6B5D] text-white"
                    }`}
                  >
                    {guest.checkedIn ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{t.guests.undoPresent}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2
                          className="w-3.5 h-3.5"
                          strokeWidth={1.5}
                        />
                        <span>{t.guests.markPresent}</span>
                      </>
                    )}
                  </motion.button>

                  {!usherMode && (
                    <>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => openEdit(guest)}
                        aria-label={t.edit}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-inset ink-primary hover:opacity-90 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" strokeWidth={1.5} />
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => onDeleteGuest(guest.id)}
                        aria-label={t.delete}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-inset text-[#C92A2A] hover:opacity-90 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </motion.button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </StaggerItem>
      )}

      {/* Add / Edit Guest Modal with <GlassSelect /> */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.guests.editGuest : t.guests.addGuest}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.guests.guestName}
            </label>
            <input
              type="text"
              required
              placeholder="Bpk. Budi Santoso & Ibu"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="ios-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.guests.category}
              </label>
              <GlassSelect
                value={form.category}
                onChange={(category) => setForm({ ...form, category })}
                options={categorySelectOptions}
                ariaLabel={t.guests.category}
              />
            </div>

            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.guests.pax}
              </label>
              <input
                type="number"
                min={1}
                max={20}
                required
                value={form.pax}
                onChange={(e) =>
                  setForm({ ...form, pax: Number(e.target.value) })
                }
                className="ios-input tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] px-4 rounded-xl glass-inset text-sm font-medium ink-secondary cursor-pointer"
            >
              {t.cancel}
            </button>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              className="min-h-[44px] px-5 rounded-xl btn-primary text-sm font-medium cursor-pointer"
            >
              {t.save}
            </motion.button>
          </div>
        </form>
      </GlassModal>
    </StaggerContainer>
  );
}
