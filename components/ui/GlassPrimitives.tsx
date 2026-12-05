"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Copy, Moon, Sun, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useColorMode } from "@/lib/theme";
import type {
  BudgetStatus,
  GuestCategory,
  Locale,
  SeserahanStatus,
  VendorStatus,
} from "@/lib/types";

export const IOS_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.9,
};

/**
 * Minimalist Interlocking Wedding Rings SVG Brand Icon (matches app/icon.svg)
 */
export function WeddingRingsIcon({
  className = "w-5 h-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="12.5"
        cy="18.5"
        r="6.75"
        stroke="#E5CFA0"
        strokeWidth="1.8"
      />
      <circle
        cx="19.5"
        cy="18.5"
        r="6.75"
        stroke="#B5945B"
        strokeWidth="1.8"
      />
      <path
        d="M19.5 7.25L22 9.75L19.5 12L17 9.75L19.5 7.25Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Apple-Style Light / Dark Mode Toggle Button
 */
export function ColorModeToggle() {
  const { colorMode, toggleColorMode } = useColorMode();
  const { t } = useLanguage();
  const isDark = colorMode === "dark";

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      transition={IOS_SPRING}
      onClick={toggleColorMode}
      title={isDark ? t.lightMode : t.darkMode}
      aria-label={isDark ? t.lightMode : t.darkMode}
      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full glass-inset ink-primary hover:opacity-90 transition-opacity cursor-pointer"
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            initial={{ rotate: -45, scale: 0.7, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 45, scale: 0.7, opacity: 0 }}
            transition={IOS_SPRING}
            className="inline-flex text-[#E5CFA0]"
          >
            <Sun className="w-4 h-4" strokeWidth={1.5} />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{ rotate: 45, scale: 0.7, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -45, scale: 0.7, opacity: 0 }}
            transition={IOS_SPRING}
            className="inline-flex text-[#1D1D1F]"
          >
            <Moon className="w-4 h-4" strokeWidth={1.5} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/**
 * Reusable iPhone Glass Dropdown (<GlassSelect />) — Replaces all native <select> elements
 */
export interface GlassSelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

export function GlassSelect<T extends string = string>({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  className = "",
}: {
  value: T;
  onChange: (next: T) => void;
  options: GlassSelectOption<T>[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [focusedIdx, setFocusedIdx] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === value)
    )
  );
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    openUpward: boolean;
  }>({ top: 0, left: 0, width: 220, openUpward: false });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);

  const selectedOption = options.find((o) => o.value === value);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const estimatedMenuHeight = Math.min(264, options.length * 46 + 16);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward =
      spaceBelow < estimatedMenuHeight && rect.top > estimatedMenuHeight;
    setCoords({
      top: openUpward ? rect.top - 8 : rect.bottom + 8,
      left: rect.left,
      width: rect.width,
      openUpward,
    });
  }, [options.length]);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = containerRef.current?.contains(target);
      const inMenu = menuRef.current?.contains(target);
      if (!inTrigger && !inMenu) {
        setOpen(false);
      }
    };
    const handleScrollOrResize = () => {
      updatePosition();
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    const idx = options.findIndex((o) => o.value === value);
    if (idx >= 0) setFocusedIdx(idx);
  }, [value, options]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (
        e.key === "Enter" ||
        e.key === " " ||
        e.key === "ArrowDown" ||
        e.key === "ArrowUp"
      ) {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIdx((prev) => (prev + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIdx((prev) => (prev - 1 + options.length) % options.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setFocusedIdx(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setFocusedIdx(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const target = options[focusedIdx];
      if (target) {
        onChange(target.value);
        setOpen(false);
      }
    }
  };

  const menuPortal =
    mounted &&
    createPortal(
      <AnimatePresence>
        {open && (
          <motion.ul
            ref={menuRef}
            role="listbox"
            initial={{ opacity: 0, y: coords.openUpward ? 6 : -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: coords.openUpward ? 6 : -6, scale: 0.97 }}
            transition={IOS_SPRING}
            style={{
              position: "fixed",
              left: coords.left,
              width: coords.width,
              top: coords.openUpward ? undefined : coords.top,
              bottom: coords.openUpward
                ? window.innerHeight - coords.top
                : undefined,
              zIndex: 9999,
            }}
            className="max-h-64 overflow-y-auto rounded-[18px] p-1.5 glass-elevated"
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isFocused = idx === focusedIdx;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setFocusedIdx(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`min-h-[40px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-sm cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#B5945B]/18 ink-primary font-semibold"
                      : isFocused
                      ? "bg-black/[0.05] dark:bg-white/[0.09] ink-primary"
                      : "ink-primary"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate">{opt.label}</p>
                    {opt.description && (
                      <p className="text-[11px] ink-secondary truncate">
                        {opt.description}
                      </p>
                    )}
                  </div>
                  {isSelected && (
                    <Check
                      className="w-4 h-4 text-[#B5945B] shrink-0"
                      strokeWidth={1.5}
                    />
                  )}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>,
      document.body
    );

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <motion.button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        whileTap={{ scale: 0.99 }}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
        className="ios-input flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span className="truncate font-medium">
          {selectedOption ? selectedOption.label : placeholder || "-"}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={IOS_SPRING}
          className="ink-secondary shrink-0 inline-flex"
        >
          <ChevronDown className="w-4 h-4" strokeWidth={1.5} />
        </motion.span>
      </motion.button>

      {menuPortal}
    </div>
  );
}

/**
 * Clean IDR Numeric Input — No browser spinner arrows, no stuck leading zeros, no step errors.
 * Shows raw clean digits while editing and IDR thousand-separated formatting on blur.
 */
export function CurrencyInput({
  value,
  onChange,
  required = false,
  placeholder = "0",
  ariaLabel,
  className = "",
}: {
  value: number;
  onChange: (next: number) => void;
  required?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [rawText, setRawText] = useState(() =>
    value > 0 ? String(Math.round(value)) : ""
  );

  const displayValue = focused
    ? rawText
    : new Intl.NumberFormat("id-ID").format(
        Math.max(0, Number.isFinite(value) ? Math.round(value) : 0)
      );

  return (
    <div className={`relative w-full ${className}`}>
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold ink-secondary select-none">
        Rp
      </span>
      <input
        type="text"
        inputMode="numeric"
        aria-label={ariaLabel}
        required={required}
        placeholder={placeholder}
        value={displayValue}
        onFocus={() => {
          setFocused(true);
          setRawText(value > 0 ? String(Math.round(value)) : "");
        }}
        onBlur={() => {
          setFocused(false);
        }}
        onChange={(e) => {
          const digits = e.target.value
            .replace(/\D/g, "")
            .replace(/^0+(?=\d)/, "");
          setRawText(digits);
          onChange(digits === "" ? 0 : Number(digits));
        }}
        className="ios-input !pl-10 tabular-nums"
      />
    </div>
  );
}

/**
 * Live 4-Block Countdown (Days | Hours | Minutes | Seconds) with zero-jitter tabular-nums
 */
function calculateTimeParts(dateStr?: string, timeStr?: string) {
  if (!dateStr) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: false };
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = (timeStr || "08:00").split(":").map(Number);
  const target = new Date(y, (m || 1) - 1, d || 1, hh || 8, mm || 0, 0);
  const diffMs = target.getTime() - Date.now();
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, passed: false };
}

export function LiveCountdown({
  date,
  startTime,
  boxClassName = "glass-inset",
  valueClassName = "text-2xl sm:text-3xl font-semibold ink-primary",
  labelClassName = "text-[11px] font-medium ink-secondary",
}: {
  date?: string;
  startTime?: string;
  boxClassName?: string;
  valueClassName?: string;
  labelClassName?: string;
}) {
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [parts, setParts] = useState(() => ({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    passed: false,
  }));

  useEffect(() => {
    setMounted(true);
    setParts(calculateTimeParts(date, startTime));
    const interval = window.setInterval(() => {
      setParts(calculateTimeParts(date, startTime));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [date, startTime]);

  if (mounted && parts.passed) {
    return (
      <div className={`rounded-2xl p-4 text-center ${boxClassName}`}>
        <p className="text-sm sm:text-base font-semibold">
          {t.dashboard.eventPassed}
        </p>
      </div>
    );
  }

  const blocks = [
    { value: mounted ? parts.days : 0, label: t.dashboard.days },
    { value: mounted ? parts.hours : 0, label: t.dashboard.hours },
    { value: mounted ? parts.minutes : 0, label: t.dashboard.minutes },
    { value: mounted ? parts.seconds : 0, label: t.dashboard.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
      {blocks.map((unit) => (
        <div
          key={unit.label}
          className={`rounded-2xl px-2 py-3.5 sm:px-3 sm:py-4 text-center ${boxClassName}`}
        >
          <p className={`tabular-nums tracking-tight ${valueClassName}`}>
            {String(unit.value).padStart(2, "0")}
          </p>
          <p className={`mt-1 uppercase tracking-wider truncate ${labelClassName}`}>
            {unit.label}
          </p>
        </div>
      ))}
    </div>
  );
}

export function LanguageToggle({
  scope = "admin",
  variant = "auto",
}: {
  scope?: string;
  variant?: "auto" | "light" | "dark";
}) {
  const { locale, setLocale } = useLanguage();
  const options: { code: Locale; label: string }[] = [
    { code: "id", label: "ID" },
    { code: "en", label: "EN" },
  ];

  const containerCls =
    variant === "dark"
      ? "bg-white/12 border border-white/20 text-white/80"
      : variant === "light"
      ? "bg-black/[0.05] border border-black/10 text-[#1D1D1F]"
      : "glass-inset ink-primary";

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`relative inline-flex items-center rounded-full p-1 min-h-[40px] ${containerCls}`}
    >
      {options.map((opt) => {
        const active = locale === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLocale(opt.code)}
            className={`relative z-10 min-w-[40px] min-h-[32px] px-3 text-xs font-semibold tracking-wide rounded-full transition-colors cursor-pointer ${
              active
                ? "text-[#1D1D1F]"
                : variant === "dark"
                ? "text-white/70 hover:text-white"
                : "ink-secondary hover:opacity-100"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`lang-toggle-${scope}`}
                transition={IOS_SPRING}
                className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.12)] -z-10"
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function CopyButton({
  text,
  label,
  copiedLabel,
  className = "",
  compact = false,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      transition={IOS_SPRING}
      onClick={handleCopy}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl font-medium text-sm transition-colors cursor-pointer ${
        copied
          ? "pill-paid"
          : className || "glass-inset ink-primary hover:opacity-90 px-3.5 py-2"
      } ${compact ? "px-3" : "px-3.5"}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="check"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={IOS_SPRING}
            className="inline-flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" strokeWidth={1.5} />
            {!compact && <span>{copiedLabel || t.copied}</span>}
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={IOS_SPRING}
            className="inline-flex items-center gap-1.5"
          >
            <Copy className="w-4 h-4" strokeWidth={1.5} />
            {!compact && <span>{label || t.copy}</span>}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export function BudgetStatusPill({ status }: { status: BudgetStatus }) {
  const { translateBudgetStatus } = useLanguage();
  const cls =
    status === "Lunas"
      ? "pill-paid"
      : status === "Termin DP"
      ? "pill-dp"
      : "pill-unpaid";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${cls}`}
    >
      {translateBudgetStatus(status)}
    </span>
  );
}

export function VendorStatusPill({ status }: { status: VendorStatus }) {
  const { translateVendorStatus } = useLanguage();
  const cls = status === "Booked" ? "pill-paid" : "pill-dp";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${cls}`}
    >
      {translateVendorStatus(status)}
    </span>
  );
}

export function CheckInPill({ checkedIn }: { checkedIn: boolean }) {
  const { t } = useLanguage();
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
        checkedIn ? "pill-paid" : "pill-neutral"
      }`}
    >
      {checkedIn ? t.status.Hadir : t.status["Belum Hadir"]}
    </span>
  );
}

export function GuestCategoryPill({ category }: { category: GuestCategory }) {
  const { translateGuestCategory } = useLanguage();
  const isVip = category === "VIP";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
        isVip ? "pill-champagne" : "pill-neutral"
      }`}
    >
      {translateGuestCategory(category)}
    </span>
  );
}

export function SeserahanStatusPill({ status }: { status: SeserahanStatus }) {
  const { translateSeserahanStatus } = useLanguage();
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
        status === "Siap Antar" ? "pill-paid" : "pill-dp"
      }`}
    >
      {translateSeserahanStatus(status)}
    </span>
  );
}

export function GlassModal({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="admin-theme-root fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={
              isMobile
                ? { y: "100%", opacity: 0.9 }
                : { scale: 0.96, opacity: 0, y: 8 }
            }
            animate={
              isMobile
                ? { y: 0, opacity: 1 }
                : { scale: 1, opacity: 1, y: 0 }
            }
            exit={
              isMobile
                ? { y: "100%", opacity: 0.8 }
                : { scale: 0.96, opacity: 0, y: 8 }
            }
            transition={IOS_SPRING}
            className="relative z-10 w-full md:max-w-lg max-h-[90dvh] overflow-y-auto glass-elevated rounded-t-3xl md:rounded-3xl p-6 safe-pb"
          >
            {isMobile && (
              <div className="w-10 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4" />
            )}
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h3 className="text-lg font-semibold ink-primary tracking-tight">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-sm ink-secondary mt-0.5">{subtitle}</p>
                )}
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={onClose}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-full ink-secondary hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </motion.button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function StaggerContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.03,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 10 },
        visible: {
          opacity: 1,
          y: 0,
          transition: IOS_SPRING,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
