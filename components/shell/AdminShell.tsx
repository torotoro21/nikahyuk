"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Building2,
  CalendarClock,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  Gift,
  History,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { staticLogout, staticResetDemo } from "@/lib/staticStore";
import type { AdminModuleId, SessionUser, WeddingInfo } from "@/lib/types";
import {
  ColorModeToggle,
  GlassModal,
  IOS_SPRING,
  LanguageToggle,
  WeddingRingsIcon,
} from "@/components/ui/GlassPrimitives";

const SIDEBAR_STORAGE_KEY = "nikahyuk_sidebar_collapsed";

interface NavItemConfig {
  id: AdminModuleId;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  primaryMobile?: boolean;
  superadminOnly?: boolean;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: "dashboard", icon: LayoutDashboard, primaryMobile: true },
  { id: "budgets", icon: Wallet, primaryMobile: true },
  { id: "vendors", icon: Building2 },
  { id: "events", icon: CalendarClock, primaryMobile: true },
  { id: "guests", icon: Users, primaryMobile: true },
  { id: "scanner", icon: QrCode },
  { id: "traditions", icon: FileCheck2 },
  { id: "invitation", icon: Gift },
  { id: "activity", icon: History },
  { id: "users", icon: ShieldCheck, superadminOnly: true },
];

export function AdminShell({
  activeModule,
  onSelectModule,
  wedding,
  currentUser,
  savingState,
  children,
}: {
  activeModule: AdminModuleId;
  onSelectModule: (id: AdminModuleId) => void;
  wedding: WeddingInfo;
  currentUser: SessionUser;
  savingState?: "idle" | "saving" | "saved";
  children: React.ReactNode;
}) {
  const { t, locale } = useLanguage();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "1") setCollapsed(true);
    } catch {
      // ignore
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  };

  const requestLogout = () => {
    setMobileMoreOpen(false);
    setLogoutConfirmOpen(true);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      staticLogout();
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  const handleResetDemo = () => {
    staticResetDemo();
    window.location.reload();
  };

  const isSuperadmin = currentUser.role === "SUPERADMIN";
  const isUsher = currentUser.role === "PAGAR_AYU";
  const visibleNavItems = isSuperadmin
    ? NAV_ITEMS.filter((item) => item.id === "users")
    : isUsher
    ? NAV_ITEMS.filter((item) => item.id === "scanner" || item.id === "guests")
    : NAV_ITEMS.filter((item) => !item.superadminOnly);
  const primaryMobileItems = visibleNavItems.filter((i) => i.primaryMobile);
  const secondaryMobileItems = visibleNavItems.filter((i) => !i.primaryMobile);
  const isSecondaryActive = secondaryMobileItems.some(
    (i) => i.id === activeModule
  );

  const previewHref =
    wedding.coupleCode && wedding.coupleCode !== "NK-8X2P99"
      ? `/undangan?code=${encodeURIComponent(wedding.coupleCode)}`
      : "/undangan";

  return (
    <div className="admin-theme-root relative h-[100dvh] overflow-hidden flex flex-col md:flex-row">
      {/* Ambient Mesh Canvas */}
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-orb-one" />
        <div className="ambient-orb-two" />
      </div>

      {/* Full-Height Fixed Collapsible Sidebar (Tablet & Desktop) */}
      <aside
        className={`hidden md:flex md:flex-col md:h-full z-30 glass-card border-r border-black/5 dark:border-white/10 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 ${
          collapsed ? "md:w-20" : "md:w-60 lg:w-64"
        }`}
      >
        {/* Brand Header with Minimalist Wedding Ring SVG Logo */}
        <div
          className={`px-4 pt-5 pb-4 flex items-center ${
            collapsed ? "justify-center" : "justify-between"
          } gap-2`}
        >
          <div
            className={`flex items-center gap-3 min-w-0 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="w-10 h-10 rounded-2xl bg-[#1D1D1F] dark:bg-white/12 text-white flex items-center justify-center shrink-0 shadow-xs border border-white/10">
              <WeddingRingsIcon className="w-6 h-6" />
            </div>
            {!collapsed && (
              <div className="hidden md:block min-w-0">
                <p className="text-base font-semibold ink-primary truncate tracking-tight">
                  {t.appName}
                </p>
                <p className="text-xs ink-secondary truncate tabular-nums">
                  {wedding.coupleCode}
                </p>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title={t.collapseSidebar}
              aria-label={t.collapseSidebar}
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-xl ink-secondary hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="px-3 pb-2 flex justify-center">
            <button
              type="button"
              onClick={toggleCollapsed}
              title={t.expandSidebar}
              aria-label={t.expandSidebar}
              className="min-w-[40px] min-h-[36px] inline-flex items-center justify-center rounded-xl glass-inset ink-secondary hover:ink-primary transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        )}

        {/* Navigation Links with Frosted Hover Tooltips when Collapsed */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto overflow-x-visible">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <div key={item.id} className="relative group">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  transition={IOS_SPRING}
                  onClick={() => onSelectModule(item.id)}
                  aria-label={t.nav[item.id]}
                  className={`relative w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-colors cursor-pointer ${
                    collapsed ? "justify-center" : "justify-start"
                  } ${
                    active
                      ? "ink-primary"
                      : "ink-secondary hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={IOS_SPRING}
                      className="absolute inset-0 rounded-2xl bg-white dark:bg-white/12 border border-white/90 dark:border-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.06)] -z-10"
                    />
                  )}
                  <Icon
                    className={`w-5 h-5 shrink-0 ${
                      active ? "text-[#B5945B]" : "text-current"
                    }`}
                    strokeWidth={1.5}
                  />
                  {!collapsed && (
                    <span className="truncate">{t.nav[item.id]}</span>
                  )}
                </motion.button>

                {collapsed && (
                  <div
                    role="tooltip"
                    className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 fixed left-[84px] z-50 -translate-y-9 px-3 py-1.5 rounded-xl glass-elevated text-xs font-medium ink-primary whitespace-nowrap shadow-lg"
                  >
                    {t.nav[item.id]}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer: Logged-in Partner Badge + Preview Invitation + Logout */}
        <div className="p-3 border-t border-black/5 dark:border-white/10 space-y-2">
          <div
            className={`glass-inset rounded-2xl ${
              collapsed
                ? "p-2 flex flex-col items-center gap-2"
                : "px-3 py-2.5 flex items-center justify-between gap-2"
            }`}
          >
            <div
              className={`flex items-center gap-2.5 min-w-0 ${
                collapsed ? "justify-center" : ""
              }`}
            >
              <div className="w-8 h-8 rounded-full pill-champagne flex items-center justify-center text-xs font-semibold shrink-0">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              {!collapsed && (
                <div className="hidden md:block min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-semibold ink-primary truncate">
                      {currentUser.name}
                    </p>
                    {currentUser.role === "SUPERADMIN" && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider pill-champagne shrink-0">
                        SUPERADMIN
                      </span>
                    )}
                    {isUsher && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider pill-sage shrink-0">
                        PAGAR AYU
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] ink-secondary truncate tabular-nums">
                    {currentUser.coupleCode}
                  </p>
                </div>
              )}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              disabled={loggingOut}
              onClick={requestLogout}
              title={t.logout}
              aria-label={t.logout}
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-xl ink-secondary hover:text-[#C92A2A] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
            </motion.button>
          </div>

          {!isSuperadmin && !isUsher && (
            <Link
              href={previewHref}
              target="_blank"
              title={t.previewInvitation}
              className={`min-h-[42px] flex items-center gap-2 px-3.5 py-2 rounded-2xl btn-primary text-xs font-semibold transition-colors ${
                collapsed ? "justify-center" : "justify-between"
              }`}
            >
              {!collapsed && (
                <span className="truncate">{t.previewInvitation}</span>
              )}
              <ExternalLink
                className="w-4 h-4 shrink-0 text-[#B5945B]"
                strokeWidth={1.5}
              />
            </Link>
          )}

          <button
            type="button"
            onClick={handleResetDemo}
            title={locale === "id" ? "Reset Data Demo" : "Reset Demo Data"}
            className={`w-full min-h-[38px] flex items-center gap-2 px-3.5 py-2 rounded-2xl glass-inset text-xs font-medium ink-secondary hover:ink-primary transition-colors cursor-pointer ${
              collapsed ? "justify-center" : "justify-between"
            }`}
          >
            {!collapsed && (
              <span className="truncate">
                {locale === "id" ? "Reset Demo" : "Reset Demo"}
              </span>
            )}
            <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
          </button>
        </div>
      </aside>

      {/* Independently Scrollable Right Pane */}
      <div className="flex-1 h-full flex flex-col min-w-0 overflow-hidden">
        {/* Sticky Top Header inside Scroll Container */}
        <header className="shrink-0 z-20 glass-card border-b border-black/5 dark:border-white/10 px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0 flex items-center gap-3">
              <div className="md:hidden w-9 h-9 rounded-xl bg-[#1D1D1F] dark:bg-white/12 text-white flex items-center justify-center shrink-0">
                <WeddingRingsIcon className="w-5 h-5" />
              </div>
              <div className="hidden md:block min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-semibold ink-primary truncate tracking-tight">
                    {t.nav[activeModule]}
                  </h1>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium pill-champagne tabular-nums">
                    {wedding.coupleCode}
                  </span>
                </div>
                <p className="text-xs ink-secondary truncate">
                  {isSuperadmin
                    ? `${currentUser.name} · ${t.userManagement.superadminOnlyBadge}`
                    : `${wedding.groomName} & ${wedding.brideName}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <AnimatePresence mode="wait">
                {savingState && savingState !== "idle" && (
                  <motion.span
                    key={savingState}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      savingState === "saved" ? "pill-paid" : "pill-neutral"
                    }`}
                  >
                    {savingState === "saving" ? t.saving : t.saved}
                  </motion.span>
                )}
              </AnimatePresence>

              <ColorModeToggle />
              <LanguageToggle scope="admin-header" />
            </div>
          </div>
        </header>

        {/* Independent Vertical Scroll Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden px-4 sm:px-6 lg:px-8 pt-6 pb-36 md:pb-12">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Subtle bottom fade behind the mobile floating dock */}
      <div
        aria-hidden="true"
        className="pointer-events-none md:hidden fixed bottom-0 inset-x-0 h-24 bg-gradient-to-t from-[var(--bg-canvas)] via-[var(--bg-canvas)]/75 to-transparent z-30"
      />

      {/* Mobile Floating Frosted-Glass Bottom Dock (< 768px) */}
      <nav
        aria-label="Mobile primary navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-40 glass-elevated rounded-3xl px-2 pt-2 safe-bottom-dock"
      >
        {isSuperadmin ? (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onSelectModule("users")}
              className="min-h-[50px] px-3 rounded-2xl bg-white dark:bg-white/15 ink-primary text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
              <span className="truncate">{t.nav.users}</span>
            </button>
            <button
              type="button"
              disabled={loggingOut}
              onClick={requestLogout}
              className="min-h-[50px] px-3 rounded-2xl pill-unpaid text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              <span>{t.logout}</span>
            </button>
          </div>
        ) : isUsher ? (
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => onSelectModule("scanner")}
              className={`min-h-[50px] px-2 rounded-2xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                activeModule === "scanner"
                  ? "bg-white dark:bg-white/15 ink-primary"
                  : "ink-secondary"
              }`}
            >
              <QrCode className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
              <span className="truncate">{t.navShort.scanner}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectModule("guests")}
              className={`min-h-[50px] px-2 rounded-2xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                activeModule === "guests"
                  ? "bg-white dark:bg-white/15 ink-primary"
                  : "ink-secondary"
              }`}
            >
              <Users className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
              <span className="truncate">{t.navShort.guests}</span>
            </button>
            <button
              type="button"
              disabled={loggingOut}
              onClick={requestLogout}
              className="min-h-[50px] px-2 rounded-2xl pill-unpaid text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              <span>{t.logout}</span>
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-5 gap-1">
          {primaryMobileItems.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={IOS_SPRING}
                onClick={() => onSelectModule(item.id)}
                className={`relative min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-medium transition-colors cursor-pointer ${
                  active ? "ink-primary" : "ink-secondary"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-dock-pill"
                    transition={IOS_SPRING}
                    className="absolute inset-0.5 rounded-2xl bg-white dark:bg-white/15 shadow-[0_2px_12px_rgba(0,0,0,0.08)] -z-10"
                  />
                )}
                <Icon
                  className={`w-5 h-5 ${
                    active ? "text-[#B5945B]" : "text-current"
                  }`}
                  strokeWidth={1.5}
                />
                <span className="truncate max-w-full px-1">
                  {t.navShort[item.id]}
                </span>
              </motion.button>
            );
          })}

          {/* More Bottom Sheet Trigger */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={IOS_SPRING}
            onClick={() => setMobileMoreOpen(true)}
            className={`relative min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-medium transition-colors cursor-pointer ${
              isSecondaryActive ? "ink-primary" : "ink-secondary"
            }`}
          >
            {isSecondaryActive && (
              <motion.span
                layoutId="mobile-dock-pill"
                transition={IOS_SPRING}
                className="absolute inset-0.5 rounded-2xl bg-white dark:bg-white/15 shadow-[0_2px_12px_rgba(0,0,0,0.08)] -z-10"
              />
            )}
            <MoreHorizontal
              className={`w-5 h-5 ${
                isSecondaryActive ? "text-[#B5945B]" : "text-current"
              }`}
              strokeWidth={1.5}
            />
            <span>{t.navShort.more}</span>
          </motion.button>
        </div>
        )}
      </nav>

      {/* Mobile "More" Secondary Modules & Logout Sheet */}
      <GlassModal
        open={mobileMoreOpen}
        onClose={() => setMobileMoreOpen(false)}
        title={t.coupleWorkspace}
        subtitle={`${currentUser.name} · ${wedding.coupleCode}`}
      >
        <div className="grid grid-cols-1 gap-2.5">
          {secondaryMobileItems.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  onSelectModule(item.id);
                  setMobileMoreOpen(false);
                }}
                className={`w-full min-h-[52px] px-4 py-3 rounded-2xl flex items-center justify-between text-left transition-colors cursor-pointer ${
                  active ? "btn-primary" : "glass-inset ink-primary"
                }`}
              >
                <span className="flex items-center gap-3 font-medium text-sm">
                  <Icon className="w-5 h-5 text-[#B5945B]" strokeWidth={1.5} />
                  {t.nav[item.id]}
                </span>
                <ChevronRight
                  className="w-4 h-4 opacity-60"
                  strokeWidth={1.5}
                />
              </motion.button>
            );
          })}

          <Link
            href={previewHref}
            target="_blank"
            onClick={() => setMobileMoreOpen(false)}
            className="w-full min-h-[50px] mt-1 px-4 py-3 rounded-2xl bg-[#B5945B] text-white font-medium text-sm flex items-center justify-between"
          >
            <span>{t.previewInvitation} (/undangan)</span>
            <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
          </Link>

          <button
            type="button"
            onClick={handleResetDemo}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl glass-inset font-medium text-sm ink-primary flex items-center justify-between cursor-pointer"
          >
            <span>{locale === "id" ? "Reset Data Demo" : "Reset Demo Data"}</span>
            <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            disabled={loggingOut}
            onClick={requestLogout}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl pill-unpaid font-medium text-sm flex items-center justify-between cursor-pointer"
          >
            <span>
              {t.logout} ({currentUser.name})
            </span>
            <LogOut className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </GlassModal>

      {/* Logout Confirmation Modal */}
      <GlassModal
        open={logoutConfirmOpen}
        onClose={() => {
          if (!loggingOut) setLogoutConfirmOpen(false);
        }}
        title={locale === "id" ? "Konfirmasi Keluar" : "Confirm Sign Out"}
      >
        <div className="space-y-4">
          <p className="text-sm ink-secondary leading-relaxed">
            {locale === "id"
              ? "Apakah Anda yakin ingin keluar dari sesi saat ini?"
              : "Are you sure you want to sign out of your current session?"}
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => setLogoutConfirmOpen(false)}
              className="min-h-[44px] px-4 rounded-2xl glass-inset text-sm font-medium ink-primary cursor-pointer disabled:opacity-60"
            >
              {locale === "id" ? "Batal" : "Cancel"}
            </button>
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="min-h-[44px] px-5 rounded-2xl pill-unpaid text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              <span>{t.logout}</span>
            </button>
          </div>
        </div>
      </GlassModal>
    </div>
  );
}
