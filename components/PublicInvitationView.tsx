"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import {
  Award,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Gift,
  Heart,
  MapPin,
  Maximize2,
  QrCode,
  Sparkles,
  X,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { formatWeddingDate } from "@/lib/format";
import type {
  BodyFontChoice,
  GuestItem,
  HeadingFontChoice,
  InvitationTheme,
  WeddingDatabase,
  WishlistItem,
} from "@/lib/types";
import {
  CopyButton,
  GlassModal,
  IOS_SPRING,
  LanguageToggle,
  LiveCountdown,
} from "@/components/ui/GlassPrimitives";

interface ThemeVisualStyle {
  outerBg: string;
  frameBg: string;
  cardCls: string;
  insetCls: string;
  textSecondary: string;
  isDark: boolean;
}

const THEME_STYLES: Record<InvitationTheme, ThemeVisualStyle> = {
  "minimalist-glass": {
    outerBg: "bg-[#F5F5F7]",
    frameBg:
      "bg-white/74 backdrop-blur-2xl border border-white/90 shadow-[0_16px_48px_rgba(0,0,0,0.05)]",
    cardCls:
      "bg-white/72 backdrop-blur-xl border border-white/85 shadow-[0_8px_32px_rgba(0,0,0,0.04)]",
    insetCls: "bg-white/78 border border-black/[0.06]",
    textSecondary: "opacity-70",
    isDark: false,
  },
  "warm-editorial": {
    outerBg: "bg-[#F4EFE6]",
    frameBg:
      "bg-[#FAF6EE]/88 backdrop-blur-2xl border border-[#E6DCCB] shadow-[0_16px_48px_rgba(62,45,26,0.06)]",
    cardCls:
      "bg-[#FFFDF9]/82 backdrop-blur-xl border border-[#E8DEC8] shadow-[0_8px_28px_rgba(62,45,26,0.04)]",
    insetCls: "bg-[#F7F1E5]/90 border border-[#E3D6BE]",
    textSecondary: "opacity-72",
    isDark: false,
  },
  "modern-adat": {
    outerBg: "bg-[#E9EFEA]",
    frameBg:
      "bg-[#F4F7F4]/86 backdrop-blur-2xl border border-white/85 shadow-[0_16px_48px_rgba(35,55,46,0.06)]",
    cardCls:
      "bg-white/74 backdrop-blur-xl border border-[#D4E0D8] shadow-[0_8px_28px_rgba(35,55,46,0.04)]",
    insetCls: "bg-[#EEF3EF]/88 border border-[#CFDCD3]",
    textSecondary: "opacity-72",
    isDark: false,
  },
  "dark-silk": {
    outerBg: "bg-[#111113]",
    frameBg:
      "bg-[#18181B]/90 backdrop-blur-2xl border border-white/12 shadow-[0_24px_64px_rgba(0,0,0,0.45)]",
    cardCls:
      "bg-white/[0.06] backdrop-blur-xl border border-white/12 shadow-[0_8px_32px_rgba(0,0,0,0.28)]",
    insetCls: "bg-white/[0.07] border border-white/10",
    textSecondary: "opacity-70",
    isDark: true,
  },
};

function getHeadingFontClass(font?: HeadingFontChoice): string {
  switch (font) {
    case "Cormorant Garamond":
      return "font-heading-cormorant";
    case "Instrument Serif":
      return "font-heading-instrument";
    default:
      return "font-heading-playfair";
  }
}

function getBodyFontClass(font?: BodyFontChoice): string {
  return font === "Plus Jakarta Sans" ? "font-body-jakarta" : "font-body-inter";
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}

export function PublicInvitationView({
  initialDb,
  guestParamName,
  guestParamId,
  matchedGuest,
}: {
  initialDb: WeddingDatabase;
  guestParamName: string;
  guestParamId: string;
  matchedGuest: GuestItem | null;
}) {
  const { t, locale } = useLanguage();
  const [db, setDb] = useState<WeddingDatabase>(initialDb);
  const [coverOpen, setCoverOpen] = useState(false);
  const [qrisModalOpen, setQrisModalOpen] = useState(false);
  const [qrPassModalOpen, setQrPassModalOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [claimingItem, setClaimingItem] = useState<WishlistItem | null>(null);
  const [claimerName, setClaimerName] = useState(
    matchedGuest?.name || guestParamName || ""
  );
  const [claimingBusy, setClaimingBusy] = useState(false);

  const themeKey: InvitationTheme =
    db.wedding.theme in THEME_STYLES ? db.wedding.theme : "minimalist-glass";
  const style = THEME_STYLES[themeKey];

  const invConfig = db.wedding.invitationConfig || {
    accentColor: "#B5945B",
    textColor: style.isDark ? "#F5F5F7" : "#1D1D1F",
    backgroundStyle: "gradient",
    backgroundImageUrl: "",
    headingFont: "Playfair Display",
    bodyFont: "Inter",
  };

  const accentHex = invConfig.accentColor || "#B5945B";
  const textHex = invConfig.textColor || (style.isDark ? "#F5F5F7" : "#1D1D1F");
  const ctaTextColor = isLightHex(accentHex) ? "#141416" : "#FFFFFF";
  const headingFontCls = getHeadingFontClass(invConfig.headingFont);
  const bodyFontCls = getBodyFontClass(invConfig.bodyFont);
  const isPaperBg = invConfig.backgroundStyle === "paper";
  const hasCustomBgImage =
    invConfig.backgroundStyle === "image" &&
    Boolean(invConfig.backgroundImageUrl);

  const allPhotos = db.wedding.preweddingPhotos || [];
  const coverPhoto = allPhotos.find((p) => p.isCover) || allPhotos[0] || null;
  const galleryPhotos =
    allPhotos.length > 1
      ? allPhotos.filter((p) => p.id !== coverPhoto?.id)
      : allPhotos;

  const displayGuestName =
    guestParamName ||
    matchedGuest?.name ||
    t.publicInvitation.defaultGuestName;
  const qrPayloadValue =
    matchedGuest?.id || guestParamId || guestParamName || "guest_walkin";
  const isVip = matchedGuest?.category === "VIP";
  const primaryEvent = db.wedding.events[0];

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null || galleryPhotos.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % galleryPhotos.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, galleryPhotos.length]);

  const handleClaimConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimingItem) return;
    setClaimingBusy(true);
    try {
      const res = await fetch("/api/wedding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "claimWishlist",
          payload: {
            wishlistId: claimingItem.id,
            claimedBy: claimerName.trim() || displayGuestName,
            claimed: true,
            coupleCode: db.wedding.coupleCode,
          },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { db: WeddingDatabase };
        if (data.db) setDb(data.db);
      }
      setClaimingItem(null);
    } finally {
      setClaimingBusy(false);
    }
  };

  return (
    <div
      style={{ color: textHex }}
      className={`relative min-h-[100dvh] w-full ${style.outerBg} ${
        isPaperBg ? "paper-grain-bg" : ""
      } ${bodyFontCls} md:py-8 md:px-4 transition-colors duration-500`}
    >
      {/* Optional Custom Uploaded Background Image Layer */}
      {hasCustomBgImage && (
        <div className="fixed inset-0 z-0 pointer-events-none">
          <img
            src={invConfig.backgroundImageUrl}
            alt=""
            className="w-full h-full object-cover opacity-35"
          />
          <div
            className={`absolute inset-0 ${
              style.isDark ? "bg-black/65" : "bg-white/60"
            } backdrop-blur-[2px]`}
          />
        </div>
      )}

      {/* Full-Screen Invitation Cover Reveal (600ms Smooth Glide Upward) */}
      <AnimatePresence>
        {!coverOpen && (
          <motion.div
            key="invitation-cover"
            initial={{ y: 0, opacity: 1 }}
            exit={{
              y: "-100%",
              opacity: 0.94,
              transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
            }}
            className={`fixed inset-0 z-50 min-h-[100dvh] overflow-y-auto flex flex-col items-center justify-between p-6 sm:p-10 ${
              style.outerBg
            } ${isPaperBg ? "paper-grain-bg" : ""} safe-pb`}
          >
            {/* Top Language Toggle */}
            <div className="w-full max-w-xl flex items-center justify-between">
              <span
                style={{
                  borderColor: `${accentHex}45`,
                  backgroundColor: `${accentHex}18`,
                  color: accentHex,
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
              >
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                {t.publicInvitation.theWeddingOf}
              </span>
              <LanguageToggle
                scope="invitation-cover"
                variant={style.isDark ? "dark" : "light"}
              />
            </div>

            {/* Center Cover Photo + Couple Names + Guest Greeting */}
            <div className="text-center max-w-lg mx-auto my-auto py-6">
              {coverPhoto && (
                <div className="w-36 h-44 sm:w-44 sm:h-56 mx-auto mb-5 rounded-[28px] overflow-hidden p-1.5 bg-white/60 dark:bg-white/10 border border-white/80 shadow-md">
                  <img
                    src={coverPhoto.url}
                    alt={`${db.wedding.groomName} & ${db.wedding.brideName}`}
                    className="w-full h-full object-cover rounded-[22px]"
                  />
                </div>
              )}

              <p
                className={`text-xs uppercase tracking-[0.22em] font-medium ${style.textSecondary}`}
              >
                {t.publicInvitation.theWeddingOf}
              </p>

              <h1
                className={`${headingFontCls} text-4xl sm:text-6xl font-medium tracking-tight mt-3 leading-[1.12]`}
              >
                {db.wedding.groomName}
                <span
                  style={{ color: accentHex }}
                  className="block text-2xl sm:text-3xl italic my-1"
                >
                  &amp;
                </span>
                {db.wedding.brideName}
              </h1>

              {primaryEvent && (
                <p
                  className={`mt-4 text-sm sm:text-base font-medium tabular-nums ${style.textSecondary}`}
                >
                  {formatWeddingDate(primaryEvent.date, locale)}
                </p>
              )}

              {/* Personalized Guest Greeting Card */}
              <div
                className={`mt-6 rounded-3xl p-5 sm:p-6 ${style.cardCls} max-w-sm mx-auto`}
              >
                <p className={`text-xs ${style.textSecondary}`}>
                  {t.publicInvitation.dearGuest}
                </p>
                <p className="text-lg sm:text-xl font-semibold mt-1.5">
                  {displayGuestName}
                </p>
                {isVip && (
                  <span
                    style={{
                      borderColor: `${accentHex}45`,
                      backgroundColor: `${accentHex}18`,
                      color: accentHex,
                    }}
                    className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border"
                  >
                    <Award className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {t.publicInvitation.vipGuestBadge}
                  </span>
                )}
              </div>
            </div>

            {/* Open Invitation CTA */}
            <div className="w-full max-w-xs mx-auto">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={IOS_SPRING}
                onClick={() => setCoverOpen(true)}
                style={{ backgroundColor: accentHex, color: ctaTextColor }}
                className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl text-sm font-semibold tracking-wide shadow-sm cursor-pointer"
              >
                {t.publicInvitation.openButton}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Showcase Frame */}
      <main
        className={`relative z-10 w-full md:max-w-[540px] lg:max-w-2xl mx-auto min-h-[100dvh] md:min-h-0 md:rounded-[36px] overflow-hidden ${style.frameBg} pb-28 md:pb-12`}
      >
        <header className="px-6 pt-6 pb-4 flex items-center justify-between gap-3">
          <div>
            <p
              className={`text-[11px] uppercase tracking-[0.18em] font-medium ${style.textSecondary}`}
            >
              {t.publicInvitation.theWeddingOf}
            </p>
            <p className="text-sm font-semibold mt-0.5">
              {db.wedding.groomName.split(" ")[0]} &amp;{" "}
              {db.wedding.brideName.split(" ")[0]}
            </p>
          </div>
          <LanguageToggle
            scope="invitation-main"
            variant={style.isDark ? "dark" : "light"}
          />
        </header>

        <div className="px-5 sm:px-8 space-y-8 pt-2">
          {/* Couple Hero & Blessing */}
          <section
            className={`rounded-3xl p-6 sm:p-8 text-center ${style.cardCls}`}
          >
            {coverPhoto && (
              <div className="w-full max-w-xs mx-auto mb-6 rounded-3xl overflow-hidden aspect-[4/5] border border-white/50 shadow-xs">
                <img
                  src={coverPhoto.url}
                  alt={`${db.wedding.groomName} & ${db.wedding.brideName}`}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <span
              style={{
                borderColor: `${accentHex}45`,
                backgroundColor: `${accentHex}18`,
                color: accentHex,
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
            >
              <Heart className="w-3.5 h-3.5" strokeWidth={1.5} />
              {primaryEvent
                ? formatWeddingDate(primaryEvent.date, locale)
                : ""}
            </span>

            <p
              className={`text-sm leading-relaxed mt-5 max-w-md mx-auto ${style.textSecondary}`}
            >
              {t.publicInvitation.introBlessing}
            </p>

            <div className="mt-7 space-y-5">
              <div>
                <h2 className={`${headingFontCls} text-3xl sm:text-4xl font-medium`}>
                  {db.wedding.groomName}
                </h2>
                <p className={`text-xs sm:text-sm mt-1.5 ${style.textSecondary}`}>
                  {t.publicInvitation.sonOf} {db.wedding.groomParents}
                </p>
              </div>

              <div
                style={{ color: accentHex }}
                className={`${headingFontCls} text-2xl italic`}
              >
                &amp;
              </div>

              <div>
                <h2 className={`${headingFontCls} text-3xl sm:text-4xl font-medium`}>
                  {db.wedding.brideName}
                </h2>
                <p className={`text-xs sm:text-sm mt-1.5 ${style.textSecondary}`}>
                  {t.publicInvitation.daughterOf} {db.wedding.brideParents}
                </p>
              </div>
            </div>
          </section>

          {/* Live 4-Block Countdown (Days | Hours | Minutes | Seconds) */}
          {primaryEvent && (
            <section className={`rounded-3xl p-6 ${style.cardCls}`}>
              <p
                className={`text-xs uppercase tracking-[0.18em] font-semibold text-center mb-4 ${style.textSecondary}`}
              >
                {t.publicInvitation.countdownHeading}
              </p>
              <LiveCountdown
                date={primaryEvent.date}
                startTime={primaryEvent.startTime}
                boxClassName={style.insetCls}
                valueClassName="text-2xl sm:text-3xl font-semibold"
                labelClassName={`text-[10px] sm:text-[11px] font-medium ${style.textSecondary}`}
              />
            </section>
          )}

          {/* Event Schedule Cards (Akad Nikah & Resepsi) */}
          <section className="space-y-4">
            <div className="text-center">
              <h3 className={`${headingFontCls} text-2xl sm:text-3xl font-medium`}>
                {t.publicInvitation.scheduleHeading}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {db.wedding.events.map((evt) => (
                <div
                  key={evt.id}
                  className={`rounded-3xl p-6 ${style.cardCls}`}
                >
                  <span
                    style={{
                      borderColor: `${accentHex}45`,
                      backgroundColor: `${accentHex}18`,
                      color: accentHex,
                    }}
                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border"
                  >
                    {evt.type}
                  </span>

                  <h4 className="text-lg font-semibold mt-3">{evt.venue}</h4>

                  <div
                    className={`mt-3 space-y-2 text-sm ${style.textSecondary}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Calendar
                        style={{ color: accentHex }}
                        className="w-4 h-4 shrink-0"
                        strokeWidth={1.5}
                      />
                      <span>{formatWeddingDate(evt.date, locale)}</span>
                    </div>
                    <div className="flex items-center gap-2.5 tabular-nums">
                      <Clock
                        style={{ color: accentHex }}
                        className="w-4 h-4 shrink-0"
                        strokeWidth={1.5}
                      />
                      <span>
                        {evt.startTime} –{" "}
                        {evt.endTime || t.publicInvitation.selesai}{" "}
                        {t.publicInvitation.timeWib}
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin
                        style={{ color: accentHex }}
                        className="w-4 h-4 shrink-0 mt-0.5"
                        strokeWidth={1.5}
                      />
                      <span>{evt.address}</span>
                    </div>
                  </div>

                  {evt.mapsUrl && (
                    <div className="mt-5">
                      <motion.a
                        whileTap={{ scale: 0.98 }}
                        href={evt.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ backgroundColor: accentHex, color: ctaTextColor }}
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2"
                      >
                        <MapPin className="w-4 h-4" strokeWidth={1.5} />
                        <span>{t.publicInvitation.openInMaps}</span>
                      </motion.a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Prewedding Photo Gallery (Masonry / Grid with Lightbox) */}
          {galleryPhotos.length > 0 && (
            <section className={`rounded-3xl p-6 sm:p-7 ${style.cardCls}`}>
              <div className="text-center mb-5">
                <h3 className={`${headingFontCls} text-2xl sm:text-3xl font-medium`}>
                  {t.publicInvitation.galleryHeading}
                </h3>
                <p className={`text-xs mt-1 ${style.textSecondary}`}>
                  {t.publicInvitation.gallerySubheading}
                </p>
              </div>

              <div className="columns-2 sm:columns-3 gap-3 space-y-3">
                {galleryPhotos.map((photo, idx) => (
                  <motion.button
                    key={photo.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setLightboxIndex(idx)}
                    className="block w-full break-inside-avoid rounded-2xl overflow-hidden border border-white/40 shadow-xs cursor-pointer group"
                  >
                    <img
                      src={photo.url}
                      alt={`Moment ${idx + 1}`}
                      className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </motion.button>
                ))}
              </div>
            </section>
          )}

          {/* Digital Amplop */}
          {(db.gifts.bankAccounts.length > 0 || db.gifts.qrisImageUrl) && (
            <section className={`rounded-3xl p-6 sm:p-7 ${style.cardCls}`}>
              <div className="text-center max-w-md mx-auto">
                <div
                  style={{ color: accentHex }}
                  className={`w-10 h-10 rounded-2xl mx-auto flex items-center justify-center ${style.insetCls}`}
                >
                  <CreditCard className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className={`${headingFontCls} text-2xl sm:text-3xl font-medium mt-3`}>
                  {t.publicInvitation.giftHeading}
                </h3>
                <p
                  className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${style.textSecondary}`}
                >
                  {t.publicInvitation.giftSubheading}
                </p>
              </div>

              <div className="mt-6 space-y-3">
                {db.gifts.bankAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className={`rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${style.insetCls}`}
                  >
                    <div>
                      <span
                        style={{
                          borderColor: `${accentHex}45`,
                          backgroundColor: `${accentHex}18`,
                          color: accentHex,
                        }}
                        className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                      >
                        {acc.bankName}
                      </span>
                      <p className="text-base sm:text-lg font-semibold mt-1.5 tabular-nums tracking-wide">
                        {acc.accountNumber}
                      </p>
                      <p className={`text-xs mt-0.5 ${style.textSecondary}`}>
                        a.n. {acc.accountHolder}
                      </p>
                    </div>

                    <CopyButton
                      text={acc.accountNumber}
                      label={t.publicInvitation.copyAccount}
                      copiedLabel={t.publicInvitation.accountCopied}
                      className={
                        style.isDark
                          ? "bg-white/12 text-white hover:bg-white/20"
                          : "bg-white text-[#1D1D1F] border border-black/10 hover:bg-white/90"
                      }
                    />
                  </div>
                ))}
              </div>

              {db.gifts.qrisImageUrl && (
                <div className="mt-5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setQrisModalOpen(true)}
                    className={`w-full rounded-2xl p-4 flex flex-col items-center gap-3 cursor-pointer ${style.insetCls}`}
                  >
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      {t.publicInvitation.qrisLabel}
                    </span>
                    <img
                      src={db.gifts.qrisImageUrl}
                      alt="QRIS"
                      className="max-h-52 w-auto rounded-xl bg-white p-2"
                    />
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs ${style.textSecondary}`}
                    >
                      <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {t.publicInvitation.tapToEnlarge}
                    </span>
                  </motion.button>
                </div>
              )}
            </section>
          )}

          {/* Physical Gift Wishlist */}
          {db.gifts.wishlist.length > 0 && (
            <section className={`rounded-3xl p-6 sm:p-7 ${style.cardCls}`}>
              <div className="text-center max-w-md mx-auto">
                <div
                  style={{ color: accentHex }}
                  className={`w-10 h-10 rounded-2xl mx-auto flex items-center justify-center ${style.insetCls}`}
                >
                  <Gift className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className={`${headingFontCls} text-2xl sm:text-3xl font-medium mt-3`}>
                  {t.publicInvitation.wishlistHeading}
                </h3>
                <p
                  className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${style.textSecondary}`}
                >
                  {t.publicInvitation.wishlistSubheading}
                </p>
              </div>

              <div className="mt-6 space-y-3">
                {db.gifts.wishlist.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${style.insetCls}`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{item.item}</p>
                      {item.notes && (
                        <p className={`text-xs mt-0.5 ${style.textSecondary}`}>
                          {item.notes}
                        </p>
                      )}
                    </div>

                    {item.claimed ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium pill-paid shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                        {t.publicInvitation.claimedLabel}
                      </span>
                    ) : (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          setClaimerName(
                            matchedGuest?.name || guestParamName || ""
                          );
                          setClaimingItem(item);
                        }}
                        style={{ backgroundColor: accentHex, color: ctaTextColor }}
                        className="min-h-[44px] px-4 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        {t.publicInvitation.claimGift}
                      </motion.button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Personal Check-in QR Pass Card */}
          <section
            className={`rounded-3xl p-6 sm:p-7 text-center ${style.cardCls}`}
          >
            <span
              style={{
                borderColor: `${accentHex}45`,
                backgroundColor: `${accentHex}18`,
                color: accentHex,
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border"
            >
              <QrCode className="w-3.5 h-3.5" strokeWidth={1.5} />
              {t.publicInvitation.qrPassTitle}
            </span>

            <h3 className="text-lg font-semibold mt-3">{displayGuestName}</h3>
            {isVip && (
              <p
                style={{ color: accentHex }}
                className="text-xs font-semibold mt-0.5"
              >
                {t.publicInvitation.vipGuestBadge}
              </p>
            )}

            <p
              className={`text-xs sm:text-sm mt-2 max-w-sm mx-auto leading-relaxed ${style.textSecondary}`}
            >
              {t.publicInvitation.qrPassDesc}
            </p>

            <div className="mt-5 inline-flex flex-col items-center bg-white p-4 rounded-3xl border border-black/5 shadow-xs">
              <QRCodeSVG
                value={qrPayloadValue}
                size={168}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#1D1D1F"
              />
              <span className="mt-2.5 text-[11px] font-mono text-[#6E6E73] tabular-nums">
                {t.publicInvitation.guestIdLabel}: {qrPayloadValue}
              </span>
            </div>

            {matchedGuest && (
              <p
                className={`mt-4 text-xs font-medium tabular-nums ${style.textSecondary}`}
              >
                {t.publicInvitation.estimatedSeats}: {matchedGuest.pax}{" "}
                {t.publicInvitation.paxUnit}
              </p>
            )}
          </section>

          {/* Closing Footer */}
          <footer className="py-6 text-center space-y-2">
            <p
              className={`text-xs sm:text-sm max-w-md mx-auto leading-relaxed ${style.textSecondary}`}
            >
              {t.publicInvitation.closingThanks}
            </p>
            <p className={`text-xs pt-2 ${style.textSecondary}`}>
              {t.publicInvitation.withLove}
            </p>
            <p className={`${headingFontCls} text-2xl sm:text-3xl font-medium`}>
              {db.wedding.groomName} &amp; {db.wedding.brideName}
            </p>
          </footer>
        </div>
      </main>

      {/* Floating Glass "QR Masuk / QR Pass" Button */}
      {coverOpen && (
        <div className="fixed bottom-5 right-5 z-40 safe-bottom-dock">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={IOS_SPRING}
            onClick={() => setQrPassModalOpen(true)}
            className="min-h-[48px] px-4 py-2.5 rounded-full glass-elevated ink-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-lg cursor-pointer"
          >
            <QrCode
              style={{ color: accentHex }}
              className="w-4 h-4"
              strokeWidth={1.5}
            />
            <span>{t.publicInvitation.qrPassButton}</span>
          </motion.button>
        </div>
      )}

      {/* Prewedding Gallery Lightbox Viewer */}
      <AnimatePresence>
        {lightboxIndex !== null && galleryPhotos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="fixed top-5 right-5 z-10 w-11 h-11 rounded-full bg-white/15 text-white inline-flex items-center justify-center hover:bg-white/25 cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>

            {galleryPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(
                      (lightboxIndex - 1 + galleryPhotos.length) %
                        galleryPhotos.length
                    );
                  }}
                  aria-label="Previous photo"
                  className="fixed left-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/15 text-white inline-flex items-center justify-center hover:bg-white/25 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(
                      (lightboxIndex + 1) % galleryPhotos.length
                    );
                  }}
                  aria-label="Next photo"
                  className="fixed right-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/15 text-white inline-flex items-center justify-center hover:bg-white/25 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </>
            )}

            <motion.img
              key={galleryPhotos[lightboxIndex].id}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={IOS_SPRING}
              onClick={(e) => e.stopPropagation()}
              src={galleryPhotos[lightboxIndex].url}
              alt="Prewedding full view"
              className="max-h-[84dvh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            />

            <span className="fixed bottom-5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-white/15 text-white text-xs font-medium tabular-nums">
              {lightboxIndex + 1} / {galleryPhotos.length}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enlarged QRIS Modal */}
      <GlassModal
        open={qrisModalOpen}
        onClose={() => setQrisModalOpen(false)}
        title={t.publicInvitation.qrisLabel}
        subtitle={`${db.wedding.groomName} & ${db.wedding.brideName}`}
      >
        {db.gifts.qrisImageUrl && (
          <div className="flex flex-col items-center justify-center p-2">
            <img
              src={db.gifts.qrisImageUrl}
              alt="QRIS Full"
              className="max-h-[65dvh] w-auto rounded-2xl bg-white p-3"
            />
          </div>
        )}
      </GlassModal>

      {/* Claim Gift Modal */}
      <GlassModal
        open={Boolean(claimingItem)}
        onClose={() => setClaimingItem(null)}
        title={t.publicInvitation.claimModalTitle}
        subtitle={claimingItem?.item}
      >
        <form onSubmit={handleClaimConfirm} className="space-y-4">
          <p className="text-xs sm:text-sm ink-secondary">
            {t.publicInvitation.claimModalDesc}
          </p>
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.publicInvitation.yourName}
            </label>
            <input
              type="text"
              required
              value={claimerName}
              onChange={(e) => setClaimerName(e.target.value)}
              className="ios-input"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setClaimingItem(null)}
              className="min-h-[44px] px-4 rounded-xl glass-inset text-sm font-medium ink-secondary cursor-pointer"
            >
              {t.cancel}
            </button>
            <motion.button
              type="submit"
              disabled={claimingBusy}
              whileTap={{ scale: 0.97 }}
              className="min-h-[44px] px-5 rounded-xl btn-primary text-sm font-medium cursor-pointer disabled:opacity-60"
            >
              {t.publicInvitation.confirmClaim}
            </motion.button>
          </div>
        </form>
      </GlassModal>

      {/* Floating QR Pass Quick Modal */}
      <GlassModal
        open={qrPassModalOpen}
        onClose={() => setQrPassModalOpen(false)}
        title={t.publicInvitation.qrPassTitle}
        subtitle={displayGuestName}
      >
        <div className="flex flex-col items-center text-center py-2">
          {isVip && (
            <span className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold pill-champagne">
              <Award className="w-3.5 h-3.5" strokeWidth={1.5} />
              {t.publicInvitation.vipGuestBadge}
            </span>
          )}
          <div className="bg-white p-4 rounded-3xl border border-black/10">
            <QRCodeSVG
              value={qrPayloadValue}
              size={200}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#1D1D1F"
            />
          </div>
          <p className="mt-3 text-xs font-mono ink-secondary tabular-nums">
            {t.publicInvitation.guestIdLabel}: {qrPayloadValue}
          </p>
          <p className="mt-2 text-xs ink-secondary max-w-xs">
            {t.publicInvitation.qrPassDesc}
          </p>
        </div>
      </GlassModal>
    </div>
  );
}
