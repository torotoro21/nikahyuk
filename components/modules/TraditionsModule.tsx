"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Check,
  FileCheck2,
  PackageCheck,
  Pencil,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { createId } from "@/lib/format";
import type {
  KuaChecklistItem,
  SeserahanCategory,
  SeserahanItem,
  SeserahanStatus,
} from "@/lib/types";
import {
  GlassModal,
  GlassSelect,
  IOS_SPRING,
  SeserahanStatusPill,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/GlassPrimitives";

const SESERAHAN_CATEGORIES: SeserahanCategory[] = [
  "Mahar",
  "Busana",
  "Skincare",
  "Makanan",
];

export function TraditionsModule({
  seserahan,
  kuaChecklist,
  onUpsertSeserahan,
  onDeleteSeserahan,
  onUpsertKuaItem,
  onDeleteKuaItem,
}: {
  seserahan: SeserahanItem[];
  kuaChecklist: KuaChecklistItem[];
  onUpsertSeserahan: (item: SeserahanItem) => Promise<void>;
  onDeleteSeserahan: (id: string) => Promise<void>;
  onUpsertKuaItem: (item: KuaChecklistItem) => Promise<void>;
  onDeleteKuaItem: (id: string) => Promise<void>;
}) {
  const { t, translateSeserahanCategory } = useLanguage();

  // Seserahan modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SeserahanItem | null>(null);
  const [form, setForm] = useState<Omit<SeserahanItem, "id">>({
    item: "",
    category: "Mahar",
    status: "Belum",
    carrier: "",
  });

  // Editable KUA Document modal state
  const [kuaModalOpen, setKuaModalOpen] = useState(false);
  const [editingKua, setEditingKua] = useState<KuaChecklistItem | null>(null);
  const [kuaForm, setKuaForm] = useState({
    title: "",
    notes: "",
    completed: false,
  });

  const kuaDone = kuaChecklist.filter((k) => k.completed).length;
  const kuaRatio =
    kuaChecklist.length > 0 ? kuaDone / kuaChecklist.length : 0;

  const openAddSeserahan = () => {
    setEditing(null);
    setForm({
      item: "",
      category: "Busana",
      status: "Belum",
      carrier: "",
    });
    setModalOpen(true);
  };

  const openEditSeserahan = (item: SeserahanItem) => {
    setEditing(item);
    setForm({
      item: item.item,
      category: item.category,
      status: item.status,
      carrier: item.carrier,
    });
    setModalOpen(true);
  };

  const handleSaveSeserahan = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpsertSeserahan({
      id: editing ? editing.id : createId("ssr"),
      item: form.item.trim(),
      category: form.category,
      status: form.status,
      carrier: form.carrier.trim(),
    });
    setModalOpen(false);
  };

  const toggleSeserahanStatus = async (item: SeserahanItem) => {
    await onUpsertSeserahan({
      ...item,
      status: item.status === "Siap Antar" ? "Belum" : "Siap Antar",
    });
  };

  const openAddKua = () => {
    setEditingKua(null);
    setKuaForm({ title: "", notes: "", completed: false });
    setKuaModalOpen(true);
  };

  const openEditKua = (item: KuaChecklistItem) => {
    setEditingKua(item);
    setKuaForm({
      title: item.title,
      notes: item.notes || "",
      completed: item.completed,
    });
    setKuaModalOpen(true);
  };

  const handleSaveKua = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kuaForm.title.trim()) return;
    await onUpsertKuaItem({
      id: editingKua ? editingKua.id : createId("kua"),
      title: kuaForm.title.trim(),
      notes: kuaForm.notes.trim(),
      completed: kuaForm.completed,
    });
    setKuaModalOpen(false);
  };

  const categoryOptions = SESERAHAN_CATEGORIES.map((c) => ({
    value: c,
    label: translateSeserahanCategory(c),
  }));

  const statusOptions: { value: SeserahanStatus; label: string }[] = [
    { value: "Belum", label: t.status.Belum },
    { value: "Siap Antar", label: t.status["Siap Antar"] },
  ];

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <h2 className="text-xl sm:text-2xl font-semibold ink-primary tracking-tight">
          {t.traditions.title}
        </h2>
        <p className="text-sm ink-secondary mt-0.5">
          {t.traditions.subtitle}
        </p>
      </StaggerItem>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Seserahan Checklist */}
        <StaggerItem className="lg:col-span-6 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#B5945B]">
                <PackageCheck className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h3 className="text-base font-semibold ink-primary">
                {t.traditions.seserahanTitle}
              </h3>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={IOS_SPRING}
              onClick={openAddSeserahan}
              className="min-h-[44px] px-4 rounded-2xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
              <span>{t.traditions.addSeserahan}</span>
            </motion.button>
          </div>

          {seserahan.length === 0 ? (
            <div className="glass-inset rounded-2xl p-6 text-center text-sm ink-secondary">
              {t.traditions.emptySeserahan}
            </div>
          ) : (
            <div className="space-y-3">
              {seserahan.map((s) => (
                <div
                  key={s.id}
                  className="glass-inset rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium pill-champagne">
                        {translateSeserahanCategory(s.category)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSeserahanStatus(s)}
                        className="cursor-pointer"
                      >
                        <SeserahanStatusPill status={s.status} />
                      </button>
                    </div>
                    <p className="text-sm font-semibold ink-primary mt-2">
                      {s.item}
                    </p>
                    <p className="text-xs ink-secondary mt-1 inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {t.traditions.carrier}:{" "}
                      <strong className="ink-primary font-medium">
                        {s.carrier || "-"}
                      </strong>
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 shrink-0">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => openEditSeserahan(s)}
                      aria-label={t.edit}
                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl glass-inset ink-primary hover:opacity-90 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onDeleteSeserahan(s.id)}
                      aria-label={t.delete}
                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl glass-inset text-[#C92A2A] hover:opacity-90 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </motion.button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </StaggerItem>

        {/* Editable KUA & Civil Registry Guide */}
        <StaggerItem className="lg:col-span-6 glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#4A6B5D] shrink-0">
                  <FileCheck2 className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-semibold ink-primary truncate">
                    {t.traditions.kuaTitle}
                  </h3>
                  <span className="text-xs font-medium ink-secondary tabular-nums">
                    {kuaDone}/{kuaChecklist.length} {t.traditions.completedCount}
                  </span>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={IOS_SPRING}
                onClick={openAddKua}
                className="min-h-[44px] px-3.5 rounded-2xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
                <span>{t.traditions.addKuaStep}</span>
              </motion.button>
            </div>

            <p className="text-xs sm:text-sm ink-secondary mt-1">
              {t.traditions.kuaSubtitle}
            </p>

            <div className="mt-4 mb-5">
              <div className="w-full h-2 rounded-full bg-black/[0.06] overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: kuaRatio }}
                  transition={IOS_SPRING}
                  style={{ transformOrigin: "left" }}
                  className="h-full w-full rounded-full bg-[#4A6B5D]"
                />
              </div>
            </div>

            {/* Interactive & Editable KUA Checklist */}
            <div className="space-y-2.5">
              {kuaChecklist.map((item) => (
                <div
                  key={item.id}
                  className="glass-inset rounded-2xl px-3.5 py-3 flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onUpsertKuaItem({
                        ...item,
                        completed: !item.completed,
                      })
                    }
                    className="flex items-start gap-3 text-left flex-1 min-h-[38px] cursor-pointer"
                  >
                    <span
                      className={`w-6 h-6 mt-0.5 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        item.completed
                          ? "bg-[#4A6B5D] text-white"
                          : "bg-white dark:bg-white/10 border border-black/15 dark:border-white/20"
                      }`}
                    >
                      {item.completed && (
                        <Check className="w-4 h-4" strokeWidth={1.5} />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block text-sm ${
                          item.completed
                            ? "line-through ink-secondary"
                            : "font-semibold ink-primary"
                        }`}
                      >
                        {item.title}
                      </span>
                      {item.notes && (
                        <span className="block text-xs ink-secondary mt-0.5 leading-relaxed">
                          {item.notes}
                        </span>
                      )}
                    </span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => openEditKua(item)}
                      aria-label={t.edit}
                      title={t.edit}
                      className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl glass-inset ink-primary hover:opacity-90 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onDeleteKuaItem(item.id)}
                      aria-label={t.delete}
                      title={t.delete}
                      className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl glass-inset text-[#C92A2A] hover:opacity-90 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </motion.button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </StaggerItem>
      </div>

      {/* Add / Edit Seserahan Modal with <GlassSelect /> */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.traditions.editSeserahan : t.traditions.addSeserahan}
      >
        <form onSubmit={handleSaveSeserahan} className="space-y-4">
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.traditions.itemName}
            </label>
            <input
              type="text"
              required
              value={form.item}
              onChange={(e) => setForm({ ...form, item: e.target.value })}
              className="ios-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.traditions.category}
              </label>
              <GlassSelect
                value={form.category}
                onChange={(category) => setForm({ ...form, category })}
                options={categoryOptions}
                ariaLabel={t.traditions.category}
              />
            </div>

            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.traditions.packingStatus}
              </label>
              <GlassSelect
                value={form.status}
                onChange={(status) => setForm({ ...form, status })}
                options={statusOptions}
                ariaLabel={t.traditions.packingStatus}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.traditions.carrier}
            </label>
            <input
              type="text"
              required
              placeholder="Kakak Pria / Tante Rini"
              value={form.carrier}
              onChange={(e) => setForm({ ...form, carrier: e.target.value })}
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

      {/* Add / Edit KUA Document Modal */}
      <GlassModal
        open={kuaModalOpen}
        onClose={() => setKuaModalOpen(false)}
        title={editingKua ? t.traditions.editKuaStep : t.traditions.addKuaStep}
      >
        <form onSubmit={handleSaveKua} className="space-y-4">
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.traditions.kuaDocTitle}
            </label>
            <input
              type="text"
              required
              placeholder={t.traditions.kuaPlaceholder}
              value={kuaForm.title}
              onChange={(e) =>
                setKuaForm({ ...kuaForm, title: e.target.value })
              }
              className="ios-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.traditions.kuaDocNotes}
            </label>
            <textarea
              rows={3}
              placeholder={t.traditions.kuaNotesPlaceholder}
              value={kuaForm.notes}
              onChange={(e) =>
                setKuaForm({ ...kuaForm, notes: e.target.value })
              }
              className="ios-input"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setKuaForm((prev) => ({ ...prev, completed: !prev.completed }))
            }
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl glass-inset flex items-center gap-3 text-left cursor-pointer"
          >
            <span
              className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                kuaForm.completed
                  ? "bg-[#4A6B5D] text-white"
                  : "border border-black/20 dark:border-white/25"
              }`}
            >
              {kuaForm.completed && (
                <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
              )}
            </span>
            <span className="text-sm font-medium ink-primary">
              {t.traditions.kuaDocCompleted}
            </span>
          </button>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setKuaModalOpen(false)}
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
