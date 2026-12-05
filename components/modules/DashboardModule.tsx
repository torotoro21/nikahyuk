"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  CalendarHeart,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Palette,
  Pencil,
  Users,
  Wallet,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import {
  formatIDR,
  formatShortDate,
  formatWeddingDate,
  getAppBaseUrl,
} from "@/lib/format";
import type {
  AdminModuleId,
  WeddingDatabase,
  WeddingInfo,
} from "@/lib/types";
import {
  BudgetStatusPill,
  CopyButton,
  GlassModal,
  IOS_SPRING,
  LiveCountdown,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/GlassPrimitives";

export function DashboardModule({
  db,
  onNavigate,
  onUpdateWedding,
}: {
  db: WeddingDatabase;
  onNavigate: (mod: AdminModuleId) => void;
  onUpdateWedding: (partial: Partial<WeddingInfo>) => Promise<void>;
}) {
  const { t, locale, translateTheme, translateFunding } = useLanguage();
  const primaryEvent = db.wedding.events[0];
  const [baseUrl, setBaseUrl] = useState("http://localhost:3000");
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    coupleCode: db.wedding.coupleCode,
    groomName: db.wedding.groomName,
    groomParents: db.wedding.groomParents,
    brideName: db.wedding.brideName,
    brideParents: db.wedding.brideParents,
  });

  useEffect(() => {
    setBaseUrl(getAppBaseUrl());
  }, []);

  const budgetStats = useMemo(() => {
    const total = db.budgets.reduce((acc, b) => acc + b.totalCost, 0);
    const paid = db.budgets.reduce((acc, b) => acc + b.dpPaid, 0);
    const remaining = Math.max(0, total - paid);
    const ratio = total > 0 ? Math.min(1, paid / total) : 0;
    return { total, paid, remaining, ratio };
  }, [db.budgets]);

  const upcomingDeadlines = useMemo(() => {
    return db.budgets
      .filter((b) => b.status !== "Lunas")
      .sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"))
      .slice(0, 4);
  }, [db.budgets]);

  const guestStats = useMemo(() => {
    const totalGroups = db.guests.length;
    const totalPax = db.guests.reduce((acc, g) => acc + g.pax, 0);
    const checkedIn = db.guests.filter((g) => g.checkedIn).length;
    return { totalGroups, totalPax, checkedIn };
  }, [db.guests]);

  const kuaDone = db.kuaChecklist.filter((k) => k.completed).length;
  const kuaTotal = db.kuaChecklist.length;
  const previewPath =
    db.wedding.coupleCode && db.wedding.coupleCode !== "NK-8X2P99"
      ? `/undangan?code=${encodeURIComponent(db.wedding.coupleCode)}`
      : "/undangan";
  const invitationUrl = `${baseUrl.replace(/\/$/, "")}${previewPath}`;
  const activeThemeInfo = translateTheme(db.wedding.theme);

  const openProfileEditor = () => {
    setProfileForm({
      coupleCode: db.wedding.coupleCode,
      groomName: db.wedding.groomName,
      groomParents: db.wedding.groomParents,
      brideName: db.wedding.brideName,
      brideParents: db.wedding.brideParents,
    });
    setProfileOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateWedding(profileForm);
    setProfileOpen(false);
  };

  return (
    <StaggerContainer className="space-y-6">
      {/* Top Bento Row: Live 4-Block D-Day Countdown + Quick Digital Invitation Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <StaggerItem className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium pill-champagne">
                <CalendarHeart className="w-3.5 h-3.5" strokeWidth={1.5} />
                {t.dashboard.greeting}
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold ink-primary mt-3 tracking-tight">
                {db.wedding.groomName} &amp; {db.wedding.brideName}
              </h2>
              <p className="text-sm ink-secondary mt-1">
                {primaryEvent
                  ? `${primaryEvent.type} · ${formatWeddingDate(
                      primaryEvent.date,
                      locale
                    )} · ${primaryEvent.venue}`
                  : "-"}
              </p>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={openProfileEditor}
              aria-label={t.edit}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-2xl glass-inset ink-secondary hover:ink-primary cursor-pointer"
            >
              <Pencil className="w-4 h-4" strokeWidth={1.5} />
            </motion.button>
          </div>

          <div className="mt-6">
            <LiveCountdown
              date={primaryEvent?.date}
              startTime={primaryEvent?.startTime}
            />
          </div>
        </StaggerItem>

        {/* Quick-Access Digital Invitation Card */}
        <StaggerItem className="lg:col-span-5 glass-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium pill-sage">
                <Palette className="w-3.5 h-3.5" strokeWidth={1.5} />
                {t.dashboard.activeTheme}: {activeThemeInfo.name}
              </span>
              <button
                type="button"
                onClick={() => onNavigate("invitation")}
                className="min-h-[36px] px-2.5 text-xs font-medium ink-secondary hover:ink-primary inline-flex items-center gap-1 cursor-pointer"
              >
                {t.edit}
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            <h3 className="text-lg font-semibold ink-primary mt-3 tracking-tight">
              {t.dashboard.quickInvitation}
            </h3>
            <p className="text-sm ink-secondary mt-1.5 leading-relaxed">
              {t.dashboard.quickInvitationDesc}
            </p>

            <div className="mt-4 glass-inset rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="text-xs ink-secondary truncate font-mono">
                {invitationUrl}
              </span>
              <span className="text-[11px] font-medium text-[#B5945B] shrink-0">
                Live
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Link
              href={previewPath}
              target="_blank"
              className="flex-1 min-w-[140px] min-h-[44px] px-4 py-2.5 rounded-xl btn-primary text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{t.previewInvitation}</span>
              <ExternalLink
                className="w-4 h-4 text-[#B5945B]"
                strokeWidth={1.5}
              />
            </Link>
            <CopyButton
              text={invitationUrl}
              label={t.copyBaseLink}
              copiedLabel={t.copied}
            />
          </div>
        </StaggerItem>
      </div>

      {/* Middle Row: Budget Overview + Guest & Legal Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        <StaggerItem className="lg:col-span-7 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#B5945B]">
                <Wallet className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h3 className="text-base font-semibold ink-primary">
                {t.dashboard.budgetOverview}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("budgets")}
              className="min-h-[40px] px-3 rounded-xl text-xs font-medium ink-secondary hover:ink-primary inline-flex items-center gap-1 cursor-pointer"
            >
              {t.nav.budgets}
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="glass-inset rounded-2xl p-4">
              <p className="text-xs ink-secondary">{t.dashboard.totalBudget}</p>
              <p className="text-lg font-semibold ink-primary mt-1 tabular-nums">
                {formatIDR(budgetStats.total)}
              </p>
            </div>
            <div className="glass-inset rounded-2xl p-4">
              <p className="text-xs ink-secondary">{t.dashboard.paidDp}</p>
              <p className="text-lg font-semibold text-[#1E7E34] mt-1 tabular-nums">
                {formatIDR(budgetStats.paid)}
              </p>
            </div>
            <div className="glass-inset rounded-2xl p-4">
              <p className="text-xs ink-secondary">{t.dashboard.remaining}</p>
              <p className="text-lg font-semibold text-[#B25E00] mt-1 tabular-nums">
                {formatIDR(budgetStats.remaining)}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs ink-secondary mb-2">
              <span>{t.dashboard.paidProgress}</span>
              <span className="font-semibold ink-primary tabular-nums">
                {Math.round(budgetStats.ratio * 100)}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-black/[0.06] overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: budgetStats.ratio }}
                transition={IOS_SPRING}
                style={{ transformOrigin: "left" }}
                className="h-full w-full rounded-full bg-[#4A6B5D]"
              />
            </div>
          </div>
        </StaggerItem>

        {/* Guests & KUA Readiness */}
        <StaggerItem className="lg:col-span-5 glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#4A6B5D]">
                <Users className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h3 className="text-base font-semibold ink-primary">
                {t.dashboard.guestSummary}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("guests")}
              className="min-h-[40px] px-3 rounded-xl text-xs font-medium ink-secondary hover:ink-primary inline-flex items-center gap-1 cursor-pointer"
            >
              {t.nav.guests}
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="glass-inset rounded-2xl p-3.5">
              <p className="text-[11px] ink-secondary">
                {t.dashboard.totalGuests}
              </p>
              <p className="text-xl font-semibold ink-primary mt-1 tabular-nums">
                {guestStats.totalGroups}
              </p>
            </div>
            <div className="glass-inset rounded-2xl p-3.5">
              <p className="text-[11px] ink-secondary">
                {t.dashboard.estimatedPax}
              </p>
              <p className="text-xl font-semibold ink-primary mt-1 tabular-nums">
                {guestStats.totalPax}
              </p>
            </div>
            <div className="glass-inset rounded-2xl p-3.5">
              <p className="text-[11px] ink-secondary">
                {t.dashboard.checkedInCount}
              </p>
              <p className="text-xl font-semibold text-[#1E7E34] mt-1 tabular-nums">
                {guestStats.checkedIn}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("traditions")}
            className="mt-4 w-full min-h-[48px] glass-inset rounded-2xl px-4 py-3 flex items-center justify-between hover:glass-inset transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-sm font-medium ink-primary">
              <FileCheck2
                className="w-4 h-4 text-[#B5945B]"
                strokeWidth={1.5}
              />
              {t.dashboard.kuaProgress}
            </span>
            <span className="text-xs font-semibold pill-sage px-2.5 py-1 rounded-full tabular-nums">
              {kuaDone}/{kuaTotal}
            </span>
          </button>
        </StaggerItem>
      </div>

      {/* Upcoming Vendor Payment Deadlines */}
      <StaggerItem className="glass-card rounded-3xl p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl glass-inset flex items-center justify-center text-[#B25E00]">
              <Clock className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h3 className="text-base font-semibold ink-primary">
              {t.dashboard.upcomingDeadlines}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("budgets")}
            className="min-h-[40px] px-3 rounded-xl text-xs font-medium ink-secondary hover:ink-primary inline-flex items-center gap-1 cursor-pointer"
          >
            {t.nav.budgets}
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>

        {upcomingDeadlines.length === 0 ? (
          <div className="glass-inset rounded-2xl p-6 flex items-center justify-center gap-2 text-sm text-[#1E7E34]">
            <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
            <span>{t.dashboard.noDeadlines}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {upcomingDeadlines.map((item) => {
              const remaining = Math.max(0, item.totalCost - item.dpPaid);
              return (
                <div
                  key={item.id}
                  className="glass-inset rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium ink-secondary">
                        {item.category}
                      </span>
                      <span className="text-xs ink-secondary">·</span>
                      <span className="text-xs font-medium text-[#B5945B]">
                        {translateFunding(item.fundingSource)}
                      </span>
                    </div>
                    <p className="text-sm font-semibold ink-primary truncate mt-0.5">
                      {item.title}
                    </p>
                    <p className="text-xs ink-secondary mt-1 tabular-nums">
                      {t.dashboard.dueOn}:{" "}
                      {formatShortDate(item.dueDate, locale)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <BudgetStatusPill status={item.status} />
                    <p className="text-sm font-semibold ink-primary mt-1.5 tabular-nums whitespace-nowrap">
                      {formatIDR(remaining)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </StaggerItem>

      {/* Couple Profile & Sync Code Modal */}
      <GlassModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title={t.dashboard.coupleProfile}
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.partnerSyncCode}
            </label>
            <input
              type="text"
              readOnly
              value={profileForm.coupleCode}
              className="ios-input tabular-nums font-mono opacity-80"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.dashboard.groomName}
              </label>
              <input
                type="text"
                required
                value={profileForm.groomName}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, groomName: e.target.value })
                }
                className="ios-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.dashboard.groomParents}
              </label>
              <input
                type="text"
                required
                value={profileForm.groomParents}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    groomParents: e.target.value,
                  })
                }
                className="ios-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.dashboard.brideName}
              </label>
              <input
                type="text"
                required
                value={profileForm.brideName}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, brideName: e.target.value })
                }
                className="ios-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.dashboard.brideParents}
              </label>
              <input
                type="text"
                required
                value={profileForm.brideParents}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    brideParents: e.target.value,
                  })
                }
                className="ios-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setProfileOpen(false)}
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
