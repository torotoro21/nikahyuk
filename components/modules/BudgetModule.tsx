"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Pencil, PiggyBank, Plus, Trash2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { createId, formatIDR, formatShortDate } from "@/lib/format";
import type {
  BudgetItem,
  BudgetStatus,
  FundingSource,
  WeddingInfo,
} from "@/lib/types";
import {
  BudgetStatusPill,
  CurrencyInput,
  GlassModal,
  GlassSelect,
  IOS_SPRING,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/GlassPrimitives";

const FUNDING_OPTIONS: FundingSource[] = [
  "Bersama",
  "Pria",
  "Wanita",
  "Orang Tua",
];
const STATUS_OPTIONS: BudgetStatus[] = ["Belum Bayar", "Termin DP", "Lunas"];

export function BudgetModule({
  budgets,
  wedding,
  onUpsertBudget,
  onDeleteBudget,
  onUpdateWedding,
}: {
  budgets: BudgetItem[];
  wedding: WeddingInfo;
  onUpsertBudget: (item: BudgetItem) => Promise<void>;
  onDeleteBudget: (id: string) => Promise<void>;
  onUpdateWedding: (partial: Partial<WeddingInfo>) => Promise<void>;
}) {
  const { t, locale, translateFunding } = useLanguage();
  const [filterFunding, setFilterFunding] = useState<FundingSource | "ALL">(
    "ALL"
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [savingsModalOpen, setSavingsModalOpen] = useState(false);
  const [editing, setEditing] = useState<BudgetItem | null>(null);

  const [form, setForm] = useState<Omit<BudgetItem, "id">>({
    category: "Catering",
    title: "",
    totalCost: 0,
    dpPaid: 0,
    status: "Termin DP",
    fundingSource: "Bersama",
    dueDate: "2027-05-01",
  });

  const [savingsForm, setSavingsForm] = useState({
    savingsCurrent: wedding.savingsCurrent,
    savingsTarget: wedding.savingsTarget,
  });

  const filteredBudgets = useMemo(() => {
    if (filterFunding === "ALL") return budgets;
    return budgets.filter((b) => b.fundingSource === filterFunding);
  }, [budgets, filterFunding]);

  const totals = useMemo(() => {
    const totalCost = filteredBudgets.reduce((s, b) => s + b.totalCost, 0);
    const dpPaid = filteredBudgets.reduce((s, b) => s + b.dpPaid, 0);
    return {
      totalCost,
      dpPaid,
      remaining: Math.max(0, totalCost - dpPaid),
    };
  }, [filteredBudgets]);

  const savingsRatio =
    wedding.savingsTarget > 0
      ? Math.min(1, wedding.savingsCurrent / wedding.savingsTarget)
      : 0;

  const openAdd = () => {
    setEditing(null);
    setForm({
      category: "Vendor",
      title: "",
      totalCost: 10000000,
      dpPaid: 0,
      status: "Belum Bayar",
      fundingSource: "Bersama",
      dueDate: "2027-05-15",
    });
    setModalOpen(true);
  };

  const openEdit = (item: BudgetItem) => {
    setEditing(item);
    setForm({
      category: item.category,
      title: item.title,
      totalCost: item.totalCost,
      dpPaid: item.dpPaid,
      status: item.status,
      fundingSource: item.fundingSource,
      dueDate: item.dueDate,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const totalCost = Math.max(0, Number(form.totalCost) || 0);
    const dpPaid = Math.max(0, Number(form.dpPaid) || 0);
    const autoStatus: BudgetStatus =
      dpPaid >= totalCost && totalCost > 0
        ? "Lunas"
        : form.status === "Lunas"
        ? "Lunas"
        : dpPaid > 0
        ? "Termin DP"
        : form.status;

    await onUpsertBudget({
      id: editing ? editing.id : createId("bdg"),
      category: form.category.trim() || "Umum",
      title: form.title.trim(),
      totalCost,
      dpPaid: autoStatus === "Lunas" ? totalCost : dpPaid,
      status: autoStatus,
      fundingSource: form.fundingSource,
      dueDate: form.dueDate,
    });
    setModalOpen(false);
  };

  const handleSaveSavings = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateWedding({
      savingsCurrent: Math.max(0, Number(savingsForm.savingsCurrent) || 0),
      savingsTarget: Math.max(0, Number(savingsForm.savingsTarget) || 0),
    });
    setSavingsModalOpen(false);
  };

  const fundingSelectOptions = FUNDING_OPTIONS.map((opt) => ({
    value: opt,
    label: translateFunding(opt),
  }));

  const statusSelectOptions = STATUS_OPTIONS.map((st) => ({
    value: st,
    label: t.status[st],
  }));

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold ink-primary tracking-tight">
            {t.budgets.title}
          </h2>
          <p className="text-sm ink-secondary mt-0.5">{t.budgets.subtitle}</p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          transition={IOS_SPRING}
          onClick={openAdd}
          className="min-h-[44px] px-4 py-2.5 rounded-2xl btn-primary text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
          <span>{t.budgets.addBudget}</span>
        </motion.button>
      </StaggerItem>

      {/* Wedding Savings Tracker */}
      <StaggerItem className="glass-card rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl glass-inset flex items-center justify-center text-[#B5945B] shrink-0">
              <PiggyBank className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-base font-semibold ink-primary">
                {t.budgets.savingsTitle}
              </h3>
              <p className="text-xs sm:text-sm ink-secondary mt-0.5">
                {t.budgets.savingsSubtitle}
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setSavingsForm({
                savingsCurrent: wedding.savingsCurrent,
                savingsTarget: wedding.savingsTarget,
              });
              setSavingsModalOpen(true);
            }}
            className="min-h-[44px] px-4 rounded-xl glass-inset text-xs sm:text-sm font-medium ink-primary hover:opacity-90 inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{t.budgets.updateSavings}</span>
          </motion.button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="glass-inset rounded-2xl p-4">
            <p className="text-xs ink-secondary">{t.budgets.savingsCurrent}</p>
            <p className="text-lg font-semibold text-[#1E7E34] mt-1 tabular-nums">
              {formatIDR(wedding.savingsCurrent)}
            </p>
          </div>
          <div className="glass-inset rounded-2xl p-4">
            <p className="text-xs ink-secondary">{t.budgets.savingsTarget}</p>
            <p className="text-lg font-semibold ink-primary mt-1 tabular-nums">
              {formatIDR(wedding.savingsTarget)}
            </p>
          </div>
          <div className="glass-inset rounded-2xl p-4">
            <p className="text-xs ink-secondary">
              {t.budgets.remainingBalance}
            </p>
            <p className="text-lg font-semibold text-[#B5945B] mt-1 tabular-nums">
              {formatIDR(
                Math.max(0, wedding.savingsTarget - wedding.savingsCurrent)
              )}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-xs ink-secondary mb-1.5">
            <span>{t.budgets.savingsTitle}</span>
            <span className="font-semibold ink-primary tabular-nums">
              {Math.round(savingsRatio * 100)}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/[0.06] overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: savingsRatio }}
              transition={IOS_SPRING}
              style={{ transformOrigin: "left" }}
              className="h-full w-full rounded-full bg-[#B5945B]"
            />
          </div>
        </div>
      </StaggerItem>

      {/* Funding Source Filter Pills */}
      <StaggerItem className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(["ALL", ...FUNDING_OPTIONS] as const).map((src) => {
            const active = filterFunding === src;
            return (
              <button
                key={src}
                type="button"
                onClick={() => setFilterFunding(src)}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "btn-primary"
                    : "glass-card ink-secondary hover:ink-primary"
                }`}
              >
                {src === "ALL" ? t.allCategories : translateFunding(src)}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ink-secondary tabular-nums">
          <span>
            {t.dashboard.totalBudget}:{" "}
            <strong className="ink-primary whitespace-nowrap">
              {formatIDR(totals.totalCost)}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {t.dashboard.remaining}:{" "}
            <strong className="text-[#B25E00] whitespace-nowrap">
              {formatIDR(totals.remaining)}
            </strong>
          </span>
        </div>
      </StaggerItem>

      {filteredBudgets.length === 0 ? (
        <StaggerItem className="glass-card rounded-3xl p-8 text-center text-sm ink-secondary">
          {t.budgets.empty}
        </StaggerItem>
      ) : (
        <StaggerItem className="space-y-3">
          {filteredBudgets.map((item) => {
            const remaining = Math.max(0, item.totalCost - item.dpPaid);
            return (
              <div
                key={item.id}
                className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium pill-neutral">
                      {item.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium pill-champagne">
                      {translateFunding(item.fundingSource)}
                    </span>
                    <BudgetStatusPill status={item.status} />
                  </div>
                  <h4 className="text-base font-semibold ink-primary mt-2">
                    {item.title}
                  </h4>
                  <p className="text-xs ink-secondary mt-1 tabular-nums">
                    {t.budgets.dueDate}: {formatShortDate(item.dueDate, locale)}
                  </p>
                </div>

                <div className="space-y-2 sm:space-y-0 sm:flex sm:items-center sm:gap-6 border-t lg:border-t-0 border-black/5 dark:border-white/10 pt-3 lg:pt-0">
                  <div className="flex items-center justify-between gap-3 sm:block">
                    <p className="text-xs sm:text-[11px] ink-secondary">
                      {t.dashboard.totalBudget}
                    </p>
                    <p className="text-sm font-semibold ink-primary tabular-nums whitespace-nowrap">
                      {formatIDR(item.totalCost)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:block">
                    <p className="text-xs sm:text-[11px] ink-secondary">
                      {t.dashboard.paidDp}
                    </p>
                    <p className="text-sm font-semibold text-[#1E7E34] tabular-nums whitespace-nowrap">
                      {formatIDR(item.dpPaid)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:block">
                    <p className="text-xs sm:text-[11px] ink-secondary">
                      {t.dashboard.remaining}
                    </p>
                    <p className="text-sm font-semibold text-[#B25E00] tabular-nums whitespace-nowrap">
                      {formatIDR(remaining)}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-1 sm:pt-0">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => openEdit(item)}
                      aria-label={t.edit}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-inset ink-primary hover:opacity-90 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onDeleteBudget(item.id)}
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

      {/* Add / Edit Budget Modal with <GlassSelect /> */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.budgets.editBudget : t.budgets.addBudget}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.budgets.category}
              </label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="ios-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.budgets.fundingSource}
              </label>
              <GlassSelect
                value={form.fundingSource}
                onChange={(fundingSource) =>
                  setForm({ ...form, fundingSource })
                }
                options={fundingSelectOptions}
                ariaLabel={t.budgets.fundingSource}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.budgets.itemTitle}
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="ios-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.budgets.totalCost}
              </label>
              <CurrencyInput
                required
                ariaLabel={t.budgets.totalCost}
                value={form.totalCost}
                onChange={(totalCost) => setForm({ ...form, totalCost })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.budgets.dpPaid}
              </label>
              <CurrencyInput
                required
                ariaLabel={t.budgets.dpPaid}
                value={form.dpPaid}
                onChange={(dpPaid) => setForm({ ...form, dpPaid })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.budgets.paymentStatus}
              </label>
              <GlassSelect
                value={form.status}
                onChange={(status) => setForm({ ...form, status })}
                options={statusSelectOptions}
                ariaLabel={t.budgets.paymentStatus}
              />
            </div>
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.budgets.dueDate}
              </label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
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

      {/* Update Savings Modal */}
      <GlassModal
        open={savingsModalOpen}
        onClose={() => setSavingsModalOpen(false)}
        title={t.budgets.savingsTitle}
      >
        <form onSubmit={handleSaveSavings} className="space-y-4">
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.budgets.savingsCurrent} (IDR)
            </label>
            <CurrencyInput
              required
              ariaLabel={t.budgets.savingsCurrent}
              value={savingsForm.savingsCurrent}
              onChange={(savingsCurrent) =>
                setSavingsForm({ ...savingsForm, savingsCurrent })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.budgets.savingsTarget} (IDR)
            </label>
            <CurrencyInput
              required
              ariaLabel={t.budgets.savingsTarget}
              value={savingsForm.savingsTarget}
              onChange={(savingsTarget) =>
                setSavingsForm({ ...savingsForm, savingsTarget })
              }
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setSavingsModalOpen(false)}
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
