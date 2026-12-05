"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Check,
  CreditCard,
  ExternalLink,
  Gift,
  Image as ImageIcon,
  ImagePlus,
  Palette,
  Plus,
  QrCode,
  RotateCcw,
  Sliders,
  Star,
  Trash2,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { createId } from "@/lib/format";
import type {
  BackgroundStyleChoice,
  BankAccount,
  BodyFontChoice,
  GiftsData,
  HeadingFontChoice,
  InvitationConfig,
  InvitationTheme,
  WeddingDatabase,
  WeddingInfo,
  WishlistItem,
} from "@/lib/types";
import {
  GlassModal,
  GlassSelect,
  IOS_SPRING,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/GlassPrimitives";

const THEME_PRESETS: {
  id: InvitationTheme;
  swatches: [string, string, string];
}[] = [
  {
    id: "minimalist-glass",
    swatches: ["#F5F5F7", "#FFFFFF", "#B5945B"],
  },
  {
    id: "warm-editorial",
    swatches: ["#F7F2E8", "#EFE6D5", "#9C7448"],
  },
  {
    id: "modern-adat",
    swatches: ["#EDF2EE", "#4A6B5D", "#B5945B"],
  },
  {
    id: "dark-silk",
    swatches: ["#151517", "#242428", "#D4B47A"],
  },
];

const ACCENT_SWATCHES = [
  "#B5945B",
  "#4A6B5D",
  "#9C7448",
  "#8C6262",
  "#5D707F",
  "#D4B47A",
];

const TEXT_SWATCHES = [
  "#1D1D1F",
  "#2A231D",
  "#1E2E26",
  "#3B332B",
  "#F5F5F7",
  "#EFE6D5",
];

const HEADING_FONTS: HeadingFontChoice[] = [
  "Playfair Display",
  "Cormorant Garamond",
  "Instrument Serif",
];

const BODY_FONTS: BodyFontChoice[] = ["Inter", "Plus Jakarta Sans"];

export function InvitationSettingsModule({
  wedding,
  gifts,
  onUpdateWedding,
  onUpdateGifts,
  onDbReplaced,
}: {
  wedding: WeddingInfo;
  gifts: GiftsData;
  onUpdateWedding: (partial: Partial<WeddingInfo>) => Promise<void>;
  onUpdateGifts: (partial: Partial<GiftsData>) => Promise<void>;
  onDbReplaced: (db: WeddingDatabase) => void;
}) {
  const { t, translateTheme } = useLanguage();
  const qrisInputRef = useRef<HTMLInputElement | null>(null);
  const bgInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadingKind, setUploadingKind] = useState<
    null | "qris" | "background" | "prewedding"
  >(null);

  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [bankForm, setBankForm] = useState({
    bankName: "BCA",
    accountNumber: "",
    accountHolder: "",
  });

  const [wishModalOpen, setWishModalOpen] = useState(false);
  const [wishForm, setWishForm] = useState({
    item: "",
    notes: "",
  });

  const config: InvitationConfig = wedding.invitationConfig || {
    accentColor: "#B5945B",
    textColor: "#1D1D1F",
    backgroundStyle: "gradient",
    backgroundImageUrl: "",
    headingFont: "Playfair Display",
    bodyFont: "Inter",
  };
  const photos = wedding.preweddingPhotos || [];

  const previewHref =
    wedding.coupleCode && wedding.coupleCode !== "NK-8X2P99"
      ? `/undangan?code=${encodeURIComponent(wedding.coupleCode)}`
      : "/undangan";

  const handleSelectTheme = async (theme: InvitationTheme) => {
    await onUpdateWedding({ theme });
  };

  const handleConfigPatch = async (partial: Partial<InvitationConfig>) => {
    await onUpdateWedding({
      invitationConfig: {
        ...config,
        ...partial,
      },
    });
  };

  const uploadFiles = async (
    kind: "qris" | "background" | "prewedding",
    fileList: FileList | null
  ) => {
    if (!fileList || fileList.length === 0) return;
    setUploadingKind(kind);
    try {
      const formData = new FormData();
      formData.append("kind", kind);
      if (kind === "prewedding") {
        Array.from(fileList).forEach((f) => formData.append("files", f));
      } else {
        formData.append("file", fileList[0]);
      }
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const data = (await res.json()) as { db?: WeddingDatabase };
        if (data.db) {
          onDbReplaced(data.db);
        }
      }
    } finally {
      setUploadingKind(null);
      if (qrisInputRef.current) qrisInputRef.current.value = "";
      if (bgInputRef.current) bgInputRef.current.value = "";
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  };

  const handleSetCoverPhoto = async (photoId: string) => {
    const updated = photos.map((p) => ({
      ...p,
      isCover: p.id === photoId,
    }));
    await onUpdateWedding({ preweddingPhotos: updated });
  };

  const handleDeletePhoto = async (photoId: string) => {
    const remaining = photos.filter((p) => p.id !== photoId);
    if (remaining.length > 0 && !remaining.some((p) => p.isCover)) {
      remaining[0] = { ...remaining[0], isCover: true };
    }
    await onUpdateWedding({ preweddingPhotos: remaining });
  };

  const handleAddBank = async (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: BankAccount = {
      id: createId("bnk"),
      bankName: bankForm.bankName.trim(),
      accountNumber: bankForm.accountNumber.trim(),
      accountHolder: bankForm.accountHolder.trim(),
    };
    await onUpdateGifts({
      bankAccounts: [...gifts.bankAccounts, newItem],
    });
    setBankForm({ bankName: "BCA", accountNumber: "", accountHolder: "" });
    setBankModalOpen(false);
  };

  const handleRemoveBank = async (id: string) => {
    await onUpdateGifts({
      bankAccounts: gifts.bankAccounts.filter((b) => b.id !== id),
    });
  };

  const handleRemoveQris = async () => {
    await onUpdateGifts({ qrisImageUrl: "" });
  };

  const handleAddWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: WishlistItem = {
      id: createId("wsh"),
      item: wishForm.item.trim(),
      notes: wishForm.notes.trim(),
      claimed: false,
      claimedBy: "",
    };
    await onUpdateGifts({
      wishlist: [...gifts.wishlist, newItem],
    });
    setWishForm({ item: "", notes: "" });
    setWishModalOpen(false);
  };

  const handleRemoveWishlist = async (id: string) => {
    await onUpdateGifts({
      wishlist: gifts.wishlist.filter((w) => w.id !== id),
    });
  };

  const handleResetWishlistClaim = async (id: string) => {
    await onUpdateGifts({
      wishlist: gifts.wishlist.map((w) =>
        w.id === id ? { ...w, claimed: false, claimedBy: "" } : w
      ),
    });
  };

  const bgStyleOptions: { value: BackgroundStyleChoice; label: string }[] = [
    { value: "gradient", label: t.invitationSettings.bgStyles.gradient },
    { value: "paper", label: t.invitationSettings.bgStyles.paper },
    { value: "image", label: t.invitationSettings.bgStyles.image },
  ];

  const headingFontOptions = HEADING_FONTS.map((f) => ({
    value: f,
    label: f,
  }));

  const bodyFontOptions = BODY_FONTS.map((f) => ({
    value: f,
    label: f,
  }));

  return (
    <StaggerContainer className="space-y-6">
      {/* Header + Live Preview Link */}
      <StaggerItem className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold ink-primary tracking-tight">
            {t.invitationSettings.title}
          </h2>
          <p className="text-sm ink-secondary mt-0.5">
            {t.invitationSettings.subtitle}
          </p>
        </div>
        <Link
          href={previewHref}
          target="_blank"
          className="min-h-[44px] px-4 py-2.5 rounded-2xl btn-primary text-sm font-medium inline-flex items-center justify-center gap-2 shrink-0"
        >
          <span>{t.previewInvitation}</span>
          <ExternalLink className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
        </Link>
      </StaggerItem>

      {/* 1. Quick Theme Presets */}
      <StaggerItem className="glass-card rounded-3xl p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#B5945B]">
            <Palette className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <h3 className="text-base font-semibold ink-primary">
            {t.invitationSettings.themeSection}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {THEME_PRESETS.map((preset) => {
            const active = wedding.theme === preset.id;
            const info = translateTheme(preset.id);
            return (
              <motion.button
                key={preset.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                transition={IOS_SPRING}
                onClick={() => handleSelectTheme(preset.id)}
                className="relative text-left rounded-2xl p-4 glass-inset cursor-pointer overflow-hidden"
              >
                {active && (
                  <motion.span
                    layoutId="theme-switcher-active"
                    transition={IOS_SPRING}
                    className="absolute inset-0 rounded-2xl border-2 border-[#B5945B] bg-white/40 dark:bg-white/[0.06] pointer-events-none"
                  />
                )}
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center -space-x-1.5">
                      {preset.swatches.map((hex, idx) => (
                        <span
                          key={idx}
                          style={{ backgroundColor: hex }}
                          className="w-6 h-6 rounded-full border border-black/10 dark:border-white/20 shadow-xs"
                        />
                      ))}
                    </div>
                    {active && (
                      <span className="w-6 h-6 rounded-full bg-[#B5945B] text-white inline-flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold ink-primary">
                    {info.name}
                  </p>
                  <p className="text-xs ink-secondary mt-1 leading-relaxed">
                    {info.desc}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </StaggerItem>

      {/* 2. Modular Customization Controls */}
      <StaggerItem className="glass-card rounded-3xl p-6 space-y-6">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#4A6B5D] shrink-0">
            <Sliders className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="text-base font-semibold ink-primary">
              {t.invitationSettings.modularSection}
            </h3>
            <p className="text-xs sm:text-sm ink-secondary mt-0.5">
              {t.invitationSettings.modularSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Accent Color */}
          <div className="glass-inset rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold ink-primary">
                {t.invitationSettings.accentColor}
              </label>
              <span className="text-xs font-mono ink-secondary uppercase tabular-nums">
                {config.accentColor}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {ACCENT_SWATCHES.map((hex) => {
                const selected =
                  config.accentColor.toLowerCase() === hex.toLowerCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => handleConfigPatch({ accentColor: hex })}
                    style={{ backgroundColor: hex }}
                    aria-label={`Accent ${hex}`}
                    className={`w-8 h-8 rounded-full border transition-transform cursor-pointer flex items-center justify-center ${
                      selected
                        ? "scale-110 ring-2 ring-[#B5945B] border-white"
                        : "border-black/15 dark:border-white/20"
                    }`}
                  >
                    {selected && (
                      <Check
                        className="w-3.5 h-3.5 text-white"
                        strokeWidth={2}
                      />
                    )}
                  </button>
                );
              })}

              <label
                title={t.invitationSettings.customHex}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-card text-xs font-medium cursor-pointer"
              >
                <input
                  type="color"
                  value={config.accentColor}
                  onChange={(e) =>
                    handleConfigPatch({ accentColor: e.target.value })
                  }
                  className="w-5 h-5 rounded-full border-0 bg-transparent cursor-pointer"
                />
                <span>{t.invitationSettings.customHex}</span>
              </label>
            </div>
          </div>

          {/* Primary Text Color */}
          <div className="glass-inset rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold ink-primary">
                {t.invitationSettings.textColor}
              </label>
              <span className="text-xs font-mono ink-secondary uppercase tabular-nums">
                {config.textColor}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {TEXT_SWATCHES.map((hex) => {
                const selected =
                  config.textColor.toLowerCase() === hex.toLowerCase();
                const isLightHex =
                  hex.toLowerCase() === "#f5f5f7" ||
                  hex.toLowerCase() === "#efe6d5";
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => handleConfigPatch({ textColor: hex })}
                    style={{ backgroundColor: hex }}
                    aria-label={`Text ${hex}`}
                    className={`w-8 h-8 rounded-full border transition-transform cursor-pointer flex items-center justify-center ${
                      selected
                        ? "scale-110 ring-2 ring-[#B5945B] border-white"
                        : "border-black/20 dark:border-white/25"
                    }`}
                  >
                    {selected && (
                      <Check
                        className={`w-3.5 h-3.5 ${
                          isLightHex ? "ink-primary" : "text-white"
                        }`}
                        strokeWidth={2}
                      />
                    )}
                  </button>
                );
              })}

              <label
                title={t.invitationSettings.customHex}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-card text-xs font-medium cursor-pointer"
              >
                <input
                  type="color"
                  value={config.textColor}
                  onChange={(e) =>
                    handleConfigPatch({ textColor: e.target.value })
                  }
                  className="w-5 h-5 rounded-full border-0 bg-transparent cursor-pointer"
                />
                <span>{t.invitationSettings.customHex}</span>
              </label>
            </div>
          </div>
        </div>

        {/* Font Pairings & Background Style with <GlassSelect /> */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.invitationSettings.headingFont}
            </label>
            <GlassSelect
              value={config.headingFont}
              onChange={(headingFont) => handleConfigPatch({ headingFont })}
              options={headingFontOptions}
              ariaLabel={t.invitationSettings.headingFont}
            />
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.invitationSettings.bodyFont}
            </label>
            <GlassSelect
              value={config.bodyFont}
              onChange={(bodyFont) => handleConfigPatch({ bodyFont })}
              options={bodyFontOptions}
              ariaLabel={t.invitationSettings.bodyFont}
            />
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.invitationSettings.backgroundStyle}
            </label>
            <GlassSelect
              value={config.backgroundStyle}
              onChange={(backgroundStyle) =>
                handleConfigPatch({ backgroundStyle })
              }
              options={bgStyleOptions}
              ariaLabel={t.invitationSettings.backgroundStyle}
            />
          </div>
        </div>

        {/* Custom Background Image Uploader (when style === "image" or image exists) */}
        {(config.backgroundStyle === "image" || config.backgroundImageUrl) && (
          <div className="glass-inset rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {config.backgroundImageUrl ? (
                <img
                  src={config.backgroundImageUrl}
                  alt="Custom background"
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-white/40"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl glass-card flex items-center justify-center shrink-0">
                  <ImageIcon
                    className="w-6 h-6 ink-secondary"
                    strokeWidth={1.5}
                  />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold ink-primary">
                  {t.invitationSettings.bgStyles.image}
                </p>
                <p className="text-xs ink-secondary truncate">
                  {config.backgroundImageUrl || "JPG / PNG / WEBP"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={bgInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => uploadFiles("background", e.target.files)}
                className="hidden"
              />
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={uploadingKind === "background"}
                onClick={() => bgInputRef.current?.click()}
                className="min-h-[42px] px-4 rounded-xl btn-primary text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
                <span>
                  {uploadingKind === "background"
                    ? t.invitationSettings.uploading
                    : t.invitationSettings.uploadBgImage}
                </span>
              </motion.button>

              {config.backgroundImageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    handleConfigPatch({
                      backgroundImageUrl: "",
                      backgroundStyle: "gradient",
                    })
                  }
                  className="min-h-[42px] px-3.5 rounded-xl pill-unpaid text-xs font-medium cursor-pointer"
                >
                  {t.invitationSettings.removeBgImage}
                </button>
              )}
            </div>
          </div>
        )}
      </StaggerItem>

      {/* 3. Prewedding Photo Gallery & Cover Selector */}
      <StaggerItem className="glass-card rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#B5945B] shrink-0">
              <ImageIcon className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-base font-semibold ink-primary">
                {t.invitationSettings.gallerySection}
              </h3>
              <p className="text-xs sm:text-sm ink-secondary mt-0.5">
                {t.invitationSettings.gallerySubtitle}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => uploadFiles("prewedding", e.target.files)}
              className="hidden"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              disabled={uploadingKind === "prewedding"}
              onClick={() => galleryInputRef.current?.click()}
              className="min-h-[44px] px-4 rounded-2xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
              <span>
                {uploadingKind === "prewedding"
                  ? t.invitationSettings.uploading
                  : t.invitationSettings.uploadPhotos}
              </span>
            </motion.button>
          </div>
        </div>

        {photos.length === 0 ? (
          <div className="glass-inset rounded-2xl p-8 text-center">
            <ImagePlus
              className="w-8 h-8 ink-secondary mx-auto mb-2"
              strokeWidth={1.5}
            />
            <p className="text-xs sm:text-sm ink-secondary max-w-md mx-auto">
              {t.invitationSettings.emptyGallery}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className={`group relative rounded-2xl overflow-hidden glass-inset border ${
                  photo.isCover
                    ? "border-[#B5945B] ring-2 ring-[#B5945B]/40"
                    : "border-black/5 dark:border-white/10"
                }`}
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-black/5">
                  <img
                    src={photo.url}
                    alt="Prewedding"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {photo.isCover && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#1D1D1F]/85 text-[#E5CFA0] text-[11px] font-semibold inline-flex items-center gap-1 backdrop-blur-md">
                    <Star className="w-3 h-3 fill-current" strokeWidth={1.5} />
                    {t.invitationSettings.coverBadge}
                  </span>
                )}

                <div className="p-2.5 flex items-center justify-between gap-1.5">
                  {!photo.isCover ? (
                    <button
                      type="button"
                      onClick={() => handleSetCoverPhoto(photo.id)}
                      className="flex-1 min-h-[36px] px-2.5 rounded-xl glass-card text-[11px] font-medium ink-primary hover:opacity-90 inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Star className="w-3 h-3 text-[#B5945B]" strokeWidth={1.5} />
                      <span className="truncate">
                        {t.invitationSettings.setAsCover}
                      </span>
                    </button>
                  ) : (
                    <span className="text-[11px] font-medium text-[#B5945B] px-2 truncate">
                      {t.invitationSettings.coverBadge}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeletePhoto(photo.id)}
                    aria-label={t.delete}
                    className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-xl glass-inset text-[#C92A2A] hover:opacity-90 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </StaggerItem>

      {/* 4. Digital Amplop Bank Accounts + Custom QRIS Upload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <StaggerItem className="lg:col-span-7 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#4A6B5D]">
                <CreditCard className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h3 className="text-base font-semibold ink-primary">
                {t.invitationSettings.amplopSection}
              </h3>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setBankModalOpen(true)}
              className="min-h-[44px] px-4 rounded-2xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
              <span>{t.invitationSettings.addBank}</span>
            </motion.button>
          </div>

          <div className="space-y-3">
            {gifts.bankAccounts.map((acc) => (
              <div
                key={acc.id}
                className="glass-inset rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold pill-champagne">
                    {acc.bankName}
                  </span>
                  <p className="text-base font-semibold ink-primary mt-2 tabular-nums tracking-wide">
                    {acc.accountNumber}
                  </p>
                  <p className="text-xs ink-secondary mt-0.5">
                    a.n. {acc.accountHolder}
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleRemoveBank(acc.id)}
                  aria-label={t.delete}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-inset text-[#C92A2A] hover:opacity-90 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </motion.button>
              </div>
            ))}
          </div>
        </StaggerItem>

        {/* QRIS Image Upload Card */}
        <StaggerItem className="lg:col-span-5 glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#B5945B]">
                <QrCode className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h3 className="text-base font-semibold ink-primary">
                {t.invitationSettings.qrisSection}
              </h3>
            </div>
            <p className="text-xs sm:text-sm ink-secondary">
              {t.invitationSettings.qrisSubtitle}
            </p>

            <div className="mt-4 glass-inset rounded-2xl p-4 flex flex-col items-center justify-center min-h-[200px]">
              {gifts.qrisImageUrl ? (
                <img
                  src={gifts.qrisImageUrl}
                  alt="QRIS"
                  className="max-h-48 w-auto rounded-xl object-contain bg-white p-2"
                />
              ) : (
                <div className="text-center py-6">
                  <ImagePlus
                    className="w-8 h-8 ink-secondary mx-auto mb-2"
                    strokeWidth={1.5}
                  />
                  <p className="text-xs ink-secondary">PNG / JPG / WEBP</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <input
              ref={qrisInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => uploadFiles("qris", e.target.files)}
              className="hidden"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              disabled={uploadingKind === "qris"}
              onClick={() => qrisInputRef.current?.click()}
              className="flex-1 min-h-[44px] px-4 rounded-xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <ImagePlus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
              <span>
                {uploadingKind === "qris"
                  ? t.invitationSettings.uploading
                  : t.invitationSettings.uploadQris}
              </span>
            </motion.button>

            {gifts.qrisImageUrl && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleRemoveQris}
                className="min-h-[44px] px-3.5 rounded-xl pill-unpaid text-xs font-medium cursor-pointer"
              >
                {t.invitationSettings.removeQris}
              </motion.button>
            )}
          </div>
        </StaggerItem>
      </div>

      {/* 5. Physical Gift Wishlist */}
      <StaggerItem className="glass-card rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#B5945B] shrink-0">
              <Gift className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-base font-semibold ink-primary">
                {t.invitationSettings.wishlistSection}
              </h3>
              <p className="text-xs sm:text-sm ink-secondary mt-0.5">
                {t.invitationSettings.wishlistSubtitle}
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setWishModalOpen(true)}
            className="min-h-[44px] px-4 rounded-2xl btn-primary text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
            <span>{t.invitationSettings.addWishlist}</span>
          </motion.button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {gifts.wishlist.map((item) => (
            <div
              key={item.id}
              className="glass-inset rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      item.claimed ? "pill-paid" : "pill-neutral"
                    }`}
                  >
                    {item.claimed
                      ? `${t.invitationSettings.claimedBy}: ${item.claimedBy}`
                      : t.invitationSettings.available}
                  </span>
                </div>
                <p className="text-sm font-semibold ink-primary mt-2">
                  {item.item}
                </p>
                {item.notes && (
                  <p className="text-xs ink-secondary mt-1">{item.notes}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-black/5">
                {item.claimed && (
                  <button
                    type="button"
                    onClick={() => handleResetWishlistClaim(item.id)}
                    className="min-h-[38px] px-3 rounded-xl glass-inset text-xs font-medium ink-secondary hover:ink-primary inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{t.invitationSettings.resetClaim}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveWishlist(item.id)}
                  aria-label={t.delete}
                  className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl glass-inset text-[#C92A2A] hover:opacity-90 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </StaggerItem>

      {/* Add Bank Account Modal */}
      <GlassModal
        open={bankModalOpen}
        onClose={() => setBankModalOpen(false)}
        title={t.invitationSettings.addBank}
      >
        <form onSubmit={handleAddBank} className="space-y-4">
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.invitationSettings.bankName}
            </label>
            <input
              type="text"
              required
              placeholder="BCA / Mandiri / GoPay"
              value={bankForm.bankName}
              onChange={(e) =>
                setBankForm({ ...bankForm, bankName: e.target.value })
              }
              className="ios-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.invitationSettings.accountNumber}
            </label>
            <input
              type="text"
              required
              value={bankForm.accountNumber}
              onChange={(e) =>
                setBankForm({ ...bankForm, accountNumber: e.target.value })
              }
              className="ios-input tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.invitationSettings.accountHolder}
            </label>
            <input
              type="text"
              required
              value={bankForm.accountHolder}
              onChange={(e) =>
                setBankForm({ ...bankForm, accountHolder: e.target.value })
              }
              className="ios-input"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setBankModalOpen(false)}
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

      {/* Add Wishlist Modal */}
      <GlassModal
        open={wishModalOpen}
        onClose={() => setWishModalOpen(false)}
        title={t.invitationSettings.addWishlist}
      >
        <form onSubmit={handleAddWishlist} className="space-y-4">
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.invitationSettings.giftName}
            </label>
            <input
              type="text"
              required
              value={wishForm.item}
              onChange={(e) =>
                setWishForm({ ...wishForm, item: e.target.value })
              }
              className="ios-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.invitationSettings.giftNotes}
            </label>
            <input
              type="text"
              value={wishForm.notes}
              onChange={(e) =>
                setWishForm({ ...wishForm, notes: e.target.value })
              }
              className="ios-input"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setWishModalOpen(false)}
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
