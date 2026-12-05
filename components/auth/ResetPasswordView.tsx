"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import {
  ColorModeToggle,
  IOS_SPRING,
  LanguageToggle,
  WeddingRingsIcon,
} from "@/components/ui/GlassPrimitives";

export function ResetPasswordView() {
  const { locale } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!token) {
      setErrorMsg(
        locale === "id"
          ? "Tautan reset tidak valid atau sudah kedaluwarsa."
          : "Reset link is invalid or has expired."
      );
      return;
    }

    if (password.length < 6) {
      setErrorMsg(
        locale === "id"
          ? "Kata sandi minimal 6 karakter."
          : "Password must be at least 6 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg(
        locale === "id"
          ? "Konfirmasi kata sandi tidak cocok."
          : "Passwords do not match."
      );
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      if (!res.ok) {
        setErrorMsg(
          locale === "id"
            ? "Tautan reset tidak valid atau sudah kedaluwarsa."
            : "Reset link is invalid or has expired."
        );
        return;
      }
      setDone(true);
      setTimeout(() => {
        router.push("/login");
      }, 1800);
    } catch {
      setErrorMsg(
        locale === "id"
          ? "Terjadi kesalahan server."
          : "Server error. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-theme-root relative min-h-[100dvh] flex flex-col justify-between p-4 sm:p-8">
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-orb-one" />
        <div className="ambient-orb-two" />
      </div>

      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-xs font-medium ink-secondary hover:ink-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>{locale === "id" ? "Kembali ke Masuk" : "Back to Sign In"}</span>
        </Link>
        <div className="flex items-center gap-2">
          <ColorModeToggle />
          <LanguageToggle scope="auth" />
        </div>
      </header>

      <main className="w-full max-w-md mx-auto my-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={IOS_SPRING}
          className="glass-card rounded-[28px] p-6 sm:p-8"
        >
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[#1D1D1F] dark:bg-white/12 text-white mx-auto flex items-center justify-center mb-3 border border-white/10">
              <WeddingRingsIcon className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-semibold ink-primary tracking-tight">
              {locale === "id"
                ? "Buat Kata Sandi Baru"
                : "Set New Password"}
            </h1>
            <p className="text-xs ink-secondary mt-1.5">
              {locale === "id"
                ? "Masukkan kata sandi baru untuk akun NikahYuk Anda."
                : "Enter a new password for your NikahYuk account."}
            </p>
          </div>

          {done ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full pill-paid mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-medium ink-primary">
                {locale === "id"
                  ? "Kata sandi berhasil diperbarui! Mengalihkan ke halaman masuk..."
                  : "Password updated! Redirecting to Sign In..."}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="px-3.5 py-2.5 rounded-xl pill-unpaid text-xs font-medium">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium ink-secondary mb-1.5">
                  {locale === "id" ? "Kata Sandi Baru" : "New Password"}
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.5}
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="ios-input !pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium ink-secondary mb-1.5">
                  {locale === "id"
                    ? "Konfirmasi Kata Sandi"
                    : "Confirm Password"}
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.5}
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••"
                    className="ios-input !pl-10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[48px] px-5 py-3 rounded-2xl btn-primary text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {busy
                  ? locale === "id"
                    ? "Menyimpan..."
                    : "Saving..."
                  : locale === "id"
                  ? "Simpan Kata Sandi"
                  : "Save New Password"}
              </button>
            </form>
          )}
        </motion.div>
      </main>

      <div />
    </div>
  );
}
