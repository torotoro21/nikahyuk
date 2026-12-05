"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Columns3,
  ExternalLink,
  Pencil,
  Phone,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { createId, formatIDR } from "@/lib/format";
import type { VendorItem, VendorStatus } from "@/lib/types";
import {
  CurrencyInput,
  GlassModal,
  GlassSelect,
  IOS_SPRING,
  StaggerContainer,
  StaggerItem,
  VendorStatusPill,
} from "@/components/ui/GlassPrimitives";

export function VendorsModule({
  vendors,
  onUpsertVendor,
  onDeleteVendor,
}: {
  vendors: VendorItem[];
  onUpsertVendor: (item: VendorItem) => Promise<void>;
  onDeleteVendor: (id: string) => Promise<void>;
}) {
  const { t } = useLanguage();

  const defaultComparisonIds = useMemo(() => {
    const byCat = new Map<string, VendorItem[]>();
    for (const v of vendors) {
      if (v.status !== "Shortlist") continue;
      const key = v.category.trim().toLowerCase();
      const arr = byCat.get(key) || [];
      arr.push(v);
      byCat.set(key, arr);
    }
    for (const group of byCat.values()) {
      if (group.length >= 2) {
        return group.slice(0, 3).map((v) => v.id);
      }
    }
    return [];
  }, [vendors]);

  const [compareIds, setCompareIds] = useState<string[]>(defaultComparisonIds);
  const [compareNotice, setCompareNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<VendorItem | null>(null);

  const [form, setForm] = useState<Omit<VendorItem, "id">>({
    category: "Catering",
    name: "",
    phone: "",
    portfolioUrl: "https://instagram.com",
    priceQuote: 20000000,
    status: "Shortlist",
    notes: "",
  });

  useEffect(() => {
    setCompareIds((prev) =>
      prev.filter((id) => vendors.some((v) => v.id === id))
    );
  }, [vendors]);

  const comparedVendors = useMemo(() => {
    return compareIds
      .map((id) => vendors.find((v) => v.id === id))
      .filter((v): v is VendorItem => Boolean(v));
  }, [compareIds, vendors]);

  const lowestQuote = useMemo(() => {
    if (comparedVendors.length === 0) return 0;
    return Math.min(...comparedVendors.map((v) => v.priceQuote));
  }, [comparedVendors]);

  const toggleCompare = (vendor: VendorItem) => {
    setCompareNotice(null);
    if (compareIds.includes(vendor.id)) {
      setCompareIds(compareIds.filter((id) => id !== vendor.id));
      return;
    }
    if (compareIds.length >= 3) {
      setCompareNotice(t.vendors.maxCompareReached);
      return;
    }
    if (comparedVendors.length > 0) {
      const activeCat = comparedVendors[0].category.trim().toLowerCase();
      if (vendor.category.trim().toLowerCase() !== activeCat) {
        setCompareNotice(t.vendors.categoryMismatch);
        return;
      }
    }
    setCompareIds([...compareIds, vendor.id]);
  };

  const openAdd = () => {
    setEditing(null);
    setForm({
      category: "Catering",
      name: "",
      phone: "",
      portfolioUrl: "https://instagram.com",
      priceQuote: 25000000,
      status: "Shortlist",
      notes: "",
    });
    setModalOpen(true);
  };

  const openEdit = (v: VendorItem) => {
    setEditing(v);
    setForm({
      category: v.category,
      name: v.name,
      phone: v.phone,
      portfolioUrl: v.portfolioUrl,
      priceQuote: v.priceQuote,
      status: v.status,
      notes: v.notes,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpsertVendor({
      id: editing ? editing.id : createId("vnd"),
      category: form.category.trim() || "Vendor",
      name: form.name.trim(),
      phone: form.phone.trim(),
      portfolioUrl: form.portfolioUrl.trim(),
      priceQuote: Math.max(0, Number(form.priceQuote) || 0),
      status: form.status,
      notes: form.notes.trim(),
    });
    setModalOpen(false);
  };

  const handleBookVendor = async (vendor: VendorItem) => {
    await onUpsertVendor({
      ...vendor,
      status: "Booked",
    });
  };

  const vendorStatusOptions: { value: VendorStatus; label: string }[] = [
    { value: "Shortlist", label: t.status.Shortlist },
    { value: "Booked", label: t.status.Booked },
  ];

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold ink-primary tracking-tight">
            {t.vendors.title}
          </h2>
          <p className="text-sm ink-secondary mt-0.5">{t.vendors.subtitle}</p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          transition={IOS_SPRING}
          onClick={openAdd}
          className="min-h-[44px] px-4 py-2.5 rounded-2xl btn-primary text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
          <span>{t.vendors.addVendor}</span>
        </motion.button>
      </StaggerItem>

      {/* Side-by-Side Comparison View */}
      <StaggerItem className="glass-card rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl glass-inset flex items-center justify-center text-[#B5945B] shrink-0">
              <Columns3 className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-base font-semibold ink-primary">
                {t.vendors.compareTitle}
              </h3>
              <p className="text-xs sm:text-sm ink-secondary mt-0.5">
                {t.vendors.compareHint}
              </p>
            </div>
          </div>
          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setCompareIds([]);
                setCompareNotice(null);
              }}
              className="min-h-[40px] px-3.5 rounded-xl glass-inset text-xs font-medium ink-secondary hover:ink-primary cursor-pointer shrink-0"
            >
              {t.vendors.clearCompare} ({compareIds.length}/3)
            </button>
          )}
        </div>

        {compareNotice && (
          <div className="mt-3 px-3.5 py-2 rounded-xl pill-dp text-xs font-medium">
            {compareNotice}
          </div>
        )}

        {comparedVendors.length >= 2 ? (
          <div
            className={`mt-5 grid grid-cols-1 gap-4 ${
              comparedVendors.length === 3
                ? "lg:grid-cols-3"
                : "md:grid-cols-2"
            }`}
          >
            {comparedVendors.map((v) => {
              const isLowest = v.priceQuote === lowestQuote;
              const diff = v.priceQuote - lowestQuote;
              return (
                <div
                  key={v.id}
                  className={`glass-inset rounded-2xl p-5 flex flex-col justify-between border ${
                    isLowest
                      ? "border-[#4A6B5D]/55"
                      : "border-black/5 dark:border-white/10"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold uppercase tracking-wider ink-secondary">
                        {v.category}
                      </span>
                      {isLowest && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium pill-paid">
                          <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                          {t.vendors.lowestQuote}
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-semibold ink-primary mt-2">
                      {v.name}
                    </h4>

                    <div className="mt-3 pt-3 border-t border-black/5">
                      <p className="text-xl font-semibold ink-primary tabular-nums">
                        {formatIDR(v.priceQuote)}
                      </p>
                      {diff > 0 && (
                        <p className="text-xs text-[#B25E00] mt-0.5 tabular-nums">
                          +{formatIDR(diff)} ({t.vendors.priceDiff})
                        </p>
                      )}
                    </div>

                    <p className="text-xs ink-secondary mt-3 leading-relaxed">
                      {v.notes || "-"}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-black/5 flex items-center justify-between gap-2">
                    <span className="text-xs ink-secondary tabular-nums">
                      {v.phone}
                    </span>
                    {v.status === "Shortlist" && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleBookVendor(v)}
                        className="min-h-[38px] px-3 rounded-xl bg-[#4A6B5D] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2
                          className="w-3.5 h-3.5"
                          strokeWidth={1.5}
                        />
                        {t.vendors.bookVendor}
                      </motion.button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 glass-inset rounded-2xl p-4 text-xs sm:text-sm ink-secondary">
            {comparedVendors.length === 1
              ? `${comparedVendors[0].name} (${comparedVendors[0].category}) — ${t.vendors.compareHint}`
              : t.vendors.compareHint}
          </div>
        )}
      </StaggerItem>

      {vendors.length === 0 ? (
        <StaggerItem className="glass-card rounded-3xl p-8 text-center text-sm ink-secondary">
          {t.vendors.empty}
        </StaggerItem>
      ) : (
        <StaggerItem className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors.map((vendor) => {
            const selected = compareIds.includes(vendor.id);
            return (
              <div
                key={vendor.id}
                className="glass-card rounded-3xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium pill-neutral">
                      {vendor.category}
                    </span>
                    <VendorStatusPill status={vendor.status} />
                  </div>

                  <h4 className="text-base font-semibold ink-primary mt-3">
                    {vendor.name}
                  </h4>
                  <p className="text-lg font-semibold text-[#B5945B] mt-1 tabular-nums">
                    {formatIDR(vendor.priceQuote)}
                  </p>

                  <p className="text-sm ink-secondary mt-3 leading-relaxed">
                    {vendor.notes || "-"}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs ink-secondary">
                    {vendor.phone && (
                      <div className="flex items-center gap-2 tabular-nums">
                        <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{vendor.phone}</span>
                      </div>
                    )}
                    {vendor.portfolioUrl && (
                      <a
                        href={vendor.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 ink-primary hover:text-[#B5945B] font-medium"
                      >
                        <ExternalLink
                          className="w-3.5 h-3.5"
                          strokeWidth={1.5}
                        />
                        <span>{t.vendors.visitPortfolio}</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-black/5 flex items-center justify-between gap-2">
                  {vendor.status === "Shortlist" ? (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => toggleCompare(vendor)}
                      className={`min-h-[44px] px-3.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                        selected
                          ? "btn-primary"
                          : "glass-inset ink-primary hover:opacity-90"
                      }`}
                    >
                      <Columns3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>
                        {selected
                          ? t.vendors.selectedForCompare
                          : t.vendors.selectToCompare}
                      </span>
                    </motion.button>
                  ) : (
                    <span className="text-xs font-medium text-[#1E7E34]">
                      {t.status.Booked}
                    </span>
                  )}

                  <div className="flex items-center gap-1.5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => openEdit(vendor)}
                      aria-label={t.edit}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-inset ink-primary hover:opacity-90 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onDeleteVendor(vendor.id)}
                      aria-label={t.delete}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-inset text-[#C92A2A] hover:opacity-90 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </motion.button>
                  </div>
                </div>
              </div>
            );
          })}
        </StaggerItem>
      )}

      {/* Add / Edit Vendor Modal with <GlassSelect /> */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.vendors.editVendor : t.vendors.addVendor}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.vendors.category}
              </label>
              <input
                type="text"
                required
                placeholder="Catering / WO / Dokumentasi"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="ios-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.vendors.status}
              </label>
              <GlassSelect
                value={form.status}
                onChange={(status) => setForm({ ...form, status })}
                options={vendorStatusOptions}
                ariaLabel={t.vendors.status}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.vendors.vendorName}
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="ios-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.vendors.priceQuote}
              </label>
              <CurrencyInput
                required
                ariaLabel={t.vendors.priceQuote}
                value={form.priceQuote}
                onChange={(priceQuote) => setForm({ ...form, priceQuote })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.vendors.phone}
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="ios-input tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.vendors.portfolioUrl}
            </label>
            <input
              type="url"
              value={form.portfolioUrl}
              onChange={(e) =>
                setForm({ ...form, portfolioUrl: e.target.value })
              }
              className="ios-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.vendors.negotiationNotes}
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="ios-input"
            />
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
