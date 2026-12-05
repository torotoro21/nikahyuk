"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  Building,
  KeyRound,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { formatShortDate } from "@/lib/format";
import type { PublicUserRecord, SessionUser, UserRole } from "@/lib/types";
import {
  GlassModal,
  GlassSelect,
  IOS_SPRING,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/GlassPrimitives";

interface WorkspaceSummary {
  coupleCode: string;
  groomName: string;
  brideName: string;
  userCount: number;
}

export function UserManagementModule({
  currentUser,
  onMutated,
}: {
  currentUser: SessionUser;
  onMutated?: () => Promise<void> | void;
}) {
  const { t, locale } = useLanguage();
  const [users, setUsers] = useState<PublicUserRecord[]>([]);
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<PublicUserRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<{
    name: string;
    email: string;
    password: string;
    role: UserRole;
    workspaceMode: "existing" | "new";
    coupleCode: string;
  }>({
    name: "",
    email: "",
    password: "",
    role: "USER",
    workspaceMode: "existing",
    coupleCode: "NK-8X2P99",
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          users: PublicUserRecord[];
          workspaces: WorkspaceSummary[];
        };
        setUsers(data.users || []);
        setWorkspaces(data.workspaces || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.coupleCode.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const superadminCount = useMemo(
    () => users.filter((u) => u.role === "SUPERADMIN").length,
    [users]
  );

  const translateApiError = (code?: string) => {
    switch (code) {
      case "EMAIL_EXISTS":
        return t.userManagement.errEmailExists;
      case "INVALID_CODE":
        return t.userManagement.errInvalidCode;
      case "LAST_SUPERADMIN":
        return t.userManagement.errLastSuperadmin;
      case "SELF_DELETE":
        return t.userManagement.errSelfDelete;
      case "INVALID_INPUT":
      case "INVALID_PASSWORD":
        return t.userManagement.errInvalidInput;
      default:
        return t.userManagement.errGeneric;
    }
  };

  const openAdd = () => {
    setEditingUser(null);
    setFormError(null);
    setForm({
      name: "",
      email: "",
      password: "",
      role: "USER",
      workspaceMode: "existing",
      coupleCode: workspaces[0]?.coupleCode || "NK-8X2P99",
    });
    setModalOpen(true);
  };

  const openEdit = (user: PublicUserRecord) => {
    setEditingUser(user);
    setFormError(null);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      workspaceMode: "existing",
      coupleCode: user.coupleCode,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const isEdit = Boolean(editingUser);
      const res = await fetch("/api/users", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEdit
            ? {
                id: editingUser!.id,
                name: form.name,
                email: form.email,
                role: form.role,
                coupleCode: form.coupleCode,
                newPassword: form.password || undefined,
              }
            : {
                name: form.name,
                email: form.email,
                password: form.password,
                role: form.role,
                createNewWorkspace: form.workspaceMode === "new",
                coupleCode:
                  form.workspaceMode === "existing" ? form.coupleCode : "",
              }
        ),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(translateApiError(data?.error));
        return;
      }

      setUsers(data.users || []);
      setWorkspaces(data.workspaces || []);
      setModalOpen(false);
      await onMutated?.();
    } catch {
      setFormError(t.userManagement.errGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (user: PublicUserRecord) => {
    if (user.id === currentUser.id) {
      setFormError(t.userManagement.errSelfDelete);
      return;
    }
    const res = await fetch("/api/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: user.id }),
    });
    const data = await res.json();
    if (!res.ok) {
      window.alert(translateApiError(data?.error));
      return;
    }
    setUsers(data.users || []);
    setWorkspaces(data.workspaces || []);
    await onMutated?.();
  };

  const roleSelectOptions: { value: UserRole; label: string }[] = [
    { value: "USER", label: t.userManagement.roleUser },
    { value: "SUPERADMIN", label: t.userManagement.roleSuperadmin },
  ];

  const workspaceSelectOptions = workspaces.map((ws) => ({
    value: ws.coupleCode,
    label: `${ws.coupleCode} — ${ws.groomName} & ${ws.brideName}`,
  }));

  const workspaceModeOptions: { value: "existing" | "new"; label: string }[] = [
    { value: "existing", label: t.userManagement.assignExistingWorkspace },
    { value: "new", label: t.userManagement.createNewWorkspace },
  ];

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold pill-champagne mb-2">
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
            {t.userManagement.superadminOnlyBadge}
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold ink-primary tracking-tight">
            {t.userManagement.title}
          </h2>
          <p className="text-sm ink-secondary mt-0.5">
            {t.userManagement.subtitle}
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          transition={IOS_SPRING}
          onClick={openAdd}
          className="min-h-[44px] px-4 py-2.5 rounded-2xl btn-primary text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-[#B5945B]" strokeWidth={1.5} />
          <span>{t.userManagement.addUser}</span>
        </motion.button>
      </StaggerItem>

      {/* Summary Bento Row */}
      <StaggerItem className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-3xl p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl glass-inset flex items-center justify-center text-[#B5945B]">
            <Users className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-xs ink-secondary">
              {t.userManagement.totalUsers}
            </p>
            <p className="text-2xl font-semibold ink-primary tabular-nums">
              {users.length}
            </p>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl glass-inset flex items-center justify-center text-[#4A6B5D]">
            <ShieldCheck className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-xs ink-secondary">
              {t.userManagement.superadminCount}
            </p>
            <p className="text-2xl font-semibold ink-primary tabular-nums">
              {superadminCount}
            </p>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl glass-inset flex items-center justify-center text-[#B5945B]">
            <Building className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-xs ink-secondary">
              {t.userManagement.workspaceCount}
            </p>
            <p className="text-2xl font-semibold ink-primary tabular-nums">
              {workspaces.length}
            </p>
          </div>
        </div>
      </StaggerItem>

      {/* Search & Role Filter */}
      <StaggerItem className="glass-card rounded-3xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder={t.userManagement.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ios-input !pl-10"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(["ALL", "SUPERADMIN", "USER"] as const).map((r) => {
            const active = roleFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active ? "btn-primary" : "glass-inset ink-secondary hover:ink-primary"
                }`}
              >
                {r === "ALL"
                  ? t.userManagement.allRoles
                  : r === "SUPERADMIN"
                  ? t.userManagement.roleSuperadmin
                  : t.userManagement.roleUser}
              </button>
            );
          })}
        </div>
      </StaggerItem>

      {/* Users List */}
      <StaggerItem className="space-y-3">
        {loading ? (
          <div className="glass-card rounded-3xl p-8 text-center text-sm ink-secondary">
            ...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 text-center text-sm ink-secondary">
            {t.userManagement.empty}
          </div>
        ) : (
          filteredUsers.map((u) => {
            const isSelf = u.id === currentUser.id;
            const isSuper = u.role === "SUPERADMIN";
            return (
              <div
                key={u.id}
                className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      isSuper ? "pill-champagne" : "glass-inset ink-primary"
                    }`}
                  >
                    {isSuper ? (
                      <ShieldCheck className="w-5 h-5" strokeWidth={1.5} />
                    ) : (
                      <UserIcon className="w-5 h-5" strokeWidth={1.5} />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          isSuper ? "pill-champagne" : "pill-sage"
                        }`}
                      >
                        {u.role}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono pill-neutral tabular-nums">
                        {u.coupleCode}
                      </span>
                      {isSelf && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold pill-paid">
                          Active Session
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-semibold ink-primary mt-1.5 truncate">
                      {u.name}
                    </h4>
                    <p className="text-xs ink-secondary mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                      <span className="font-mono">{u.email}</span>
                      <span>·</span>
                      <span className="tabular-nums">
                        {t.userManagement.createdAt}:{" "}
                        {formatShortDate(u.createdAt.slice(0, 10), locale)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => openEdit(u)}
                    aria-label={t.edit}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-inset ink-primary hover:opacity-90 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" strokeWidth={1.5} />
                  </motion.button>

                  {!isSelf && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleDelete(u)}
                      aria-label={t.delete}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-inset text-[#C92A2A] hover:opacity-90 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </motion.button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </StaggerItem>

      {/* Add / Edit User Modal */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingUser ? t.userManagement.editUser : t.userManagement.addUser
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="px-3.5 py-2.5 rounded-xl pill-unpaid text-xs font-medium">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {t.userManagement.nameLabel}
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
                {t.userManagement.emailLabel}
              </label>
              <input
                type="text"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="partner@nikahyuk.id"
                className="ios-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.userManagement.roleLabel}
              </label>
              <GlassSelect
                value={form.role}
                onChange={(role) => setForm({ ...form, role })}
                options={roleSelectOptions}
                ariaLabel={t.userManagement.roleLabel}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium ink-secondary mb-1.5">
              {editingUser
                ? t.userManagement.newPasswordOptional
                : t.userManagement.passwordLabel}
            </label>
            <input
              type="password"
              required={!editingUser}
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={t.auth.passwordHint}
              className="ios-input"
            />
          </div>

          {!editingUser && (
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.userManagement.workspaceModeLabel}
              </label>
              <GlassSelect
                value={form.workspaceMode}
                onChange={(workspaceMode) =>
                  setForm({ ...form, workspaceMode })
                }
                options={workspaceModeOptions}
                ariaLabel={t.userManagement.workspaceModeLabel}
              />
            </div>
          )}

          {(editingUser || form.workspaceMode === "existing") && (
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.userManagement.coupleCodeLabel}
              </label>
              {workspaceSelectOptions.length > 0 ? (
                <GlassSelect
                  value={form.coupleCode}
                  onChange={(coupleCode) => setForm({ ...form, coupleCode })}
                  options={workspaceSelectOptions}
                  ariaLabel={t.userManagement.coupleCodeLabel}
                />
              ) : (
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-[#B5945B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    required
                    value={form.coupleCode}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        coupleCode: e.target.value.toUpperCase(),
                      })
                    }
                    className="ios-input !pl-10 font-mono uppercase tabular-nums"
                  />
                </div>
              )}
            </div>
          )}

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
              disabled={submitting}
              whileTap={{ scale: 0.97 }}
              className="min-h-[44px] px-5 rounded-xl btn-primary text-sm font-medium cursor-pointer disabled:opacity-60"
            >
              {t.save}
            </motion.button>
          </div>
        </form>
      </GlassModal>
    </StaggerContainer>
  );
}
