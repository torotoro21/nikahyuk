"use client";

import React, { useMemo, useState } from "react";
import {
  Clock,
  History,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import type {
  ActivityAction,
  ActivityLogEntry,
  ActivityModule,
} from "@/lib/types";
import {
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/GlassPrimitives";

const MODULE_FILTERS: (ActivityModule | "ALL")[] = [
  "ALL",
  "auth",
  "budgets",
  "vendors",
  "events",
  "guests",
  "traditions",
  "invitation",
  "users",
];

function ActionBadge({ action }: { action: ActivityAction }) {
  const { translateActivityAction } = useLanguage();
  const config: Record<
    ActivityAction,
    { cls: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }
  > = {
    CREATE: { cls: "pill-paid", Icon: Plus },
    UPDATE: { cls: "pill-champagne", Icon: Pencil },
    DELETE: { cls: "pill-unpaid", Icon: Trash2 },
    LOGIN: { cls: "pill-sage", Icon: LogIn },
    LOGOUT: { cls: "pill-neutral", Icon: LogOut },
  };
  const { cls, Icon } = config[action] || config.UPDATE;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide ${cls}`}
    >
      <Icon className="w-3 h-3" strokeWidth={1.5} />
      {translateActivityAction(action)}
    </span>
  );
}

export function ActivityLogModule({ logs }: { logs: ActivityLogEntry[] }) {
  const { t, locale, translateActivityModule } = useLanguage();
  const [filterModule, setFilterModule] = useState<ActivityModule | "ALL">(
    "ALL"
  );

  const filteredLogs = useMemo(() => {
    const sorted = [...logs].sort((a, b) =>
      b.timestamp.localeCompare(a.timestamp)
    );
    if (filterModule === "ALL") return sorted;
    return sorted.filter((l) => l.module === filterModule);
  }, [logs, filterModule]);

  const formatTimestamp = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(d);
  };

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <h2 className="text-xl sm:text-2xl font-semibold ink-primary tracking-tight">
          {t.activityLog.title}
        </h2>
        <p className="text-sm ink-secondary mt-0.5">
          {t.activityLog.subtitle}
        </p>
      </StaggerItem>

      {/* Module Filter Pills */}
      <StaggerItem className="flex items-center gap-1.5 flex-wrap">
        {MODULE_FILTERS.map((mod) => {
          const active = filterModule === mod;
          return (
            <button
              key={mod}
              type="button"
              onClick={() => setFilterModule(mod)}
              className={`min-h-[38px] px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                active ? "btn-primary" : "glass-card ink-secondary hover:ink-primary"
              }`}
            >
              {mod === "ALL"
                ? t.activityLog.allModules
                : translateActivityModule(mod)}
            </button>
          );
        })}
      </StaggerItem>

      {/* Reverse-Chronological iOS Timeline List */}
      <StaggerItem className="glass-card rounded-3xl p-6">
        {filteredLogs.length === 0 ? (
          <div className="glass-inset rounded-2xl p-8 text-center">
            <History
              className="w-7 h-7 ink-secondary mx-auto mb-2"
              strokeWidth={1.5}
            />
            <p className="text-sm ink-secondary">{t.activityLog.empty}</p>
          </div>
        ) : (
          <div className="relative pl-6 border-l border-black/10 dark:border-white/15 space-y-4">
            {filteredLogs.map((entry) => (
              <div key={entry.id} className="relative">
                <span className="absolute -left-[29px] top-4 w-2.5 h-2.5 rounded-full bg-[#B5945B] ring-4 ring-[var(--canvas)]" />
                <div className="glass-inset rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <ActionBadge action={entry.action} />
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium pill-neutral">
                        {translateActivityModule(entry.module)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium ink-primary">
                        <User
                          className="w-3.5 h-3.5 text-[#B5945B]"
                          strokeWidth={1.5}
                        />
                        {entry.actorName}
                      </span>
                    </div>
                    <p className="text-sm font-medium ink-primary leading-snug">
                      {entry.summary}
                    </p>
                  </div>

                  <div className="text-xs ink-secondary tabular-nums inline-flex items-center gap-1.5 shrink-0">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{formatTimestamp(entry.timestamp)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </StaggerItem>
    </StaggerContainer>
  );
}
