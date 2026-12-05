"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  ExternalLink,
  KeyRound,
  Lock,
  Mail,
  QrCode,
  Sparkles,
  User,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import {
  ColorModeToggle,
  GlassModal,
  IOS_SPRING,
  LanguageToggle,
  WeddingRingsIcon,
} from "@/components/ui/GlassPrimitives";

type AuthMode = "login" | "register" | "join" | "usher";

export function LoginView() {
  const { t, locale } = useLanguage();
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [coupleCode, setCoupleCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotBusy, setForgotBusy] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);

  const tabs: { id: AuthMode; label: string }[] = [
    { id: "login", label: t.auth.tabLogin },
    { id: "register", label: t.auth.tabRegister },
    { id: "join", label: t.auth.tabJoin },
    { id: "usher", label: t.auth.tabUsher },
  ];

  const translateError = (code?: string) => {
    switch (code) {
      case "INVALID_CREDENTIALS":
      case "MISSING_CREDENTIALS":
        return t.auth.errInvalidCredentials;
      case "EMAIL_EXISTS":
        return t.auth.errEmailExists;
      case "INVALID_CODE":
        return t.auth.errInvalidCode;
      case "INVALID_INPUT":
        return t.auth.errInvalidInput;
      default:
        return t.auth.errServer;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);

    try {
      const endpoint =
        mode === "login"
          ? "/api/auth/login"
          : mode === "register"
          ? "/api/auth/register"
          : mode === "join"
          ? "/api/auth/join"
          : "/api/auth/usher";

      const payload =
        mode === "login"
          ? { email, password }
          : mode === "register"
          ? { name, email, password }
          : mode === "join"
          ? { name, email, password, coupleCode }
          : { coupleCode };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(translateError(data?.error));
        return;
      }

      if (data?.user?.role === "SUPERADMIN") {
        router.push("/users");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch {
      setErrorMsg(t.auth.errServer);
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (which: "raka" | "dina") => {
    setMode("login");
    setErrorMsg(null);
    setEmail(which === "raka" ? "raka@nikahyuk.id" : "dina@nikahyuk.id");
    setPassword("password123");
  };

  return (
    <div className="admin-theme-root relative min-h-[100dvh] flex flex-col justify-between p-4 sm:p-8">
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-orb-one" />
        <div className="ambient-orb-two" />
      </div>

      {/* Top Controls */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#1D1D1F] dark:bg-white/12 text-white flex items-center justify-center border border-white/10">
            <WeddingRingsIcon className="w-6 h-6" />
          </div>
          <span className="text-base font-semibold ink-primary tracking-tight">
            {t.appName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ColorModeToggle />
          <LanguageToggle scope="login-header" />
        </div>
      </header>

      {/* Main Frosted Glass Auth Card — Fixed Uniform Size Across All 4 Tabs */}
      <main className="w-full max-w-[480px] mx-auto my-6">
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
            <h1 className="text-xl sm:text-2xl font-semibold ink-primary tracking-tight">
              {t.auth.welcomeTitle}
            </h1>
            <p className="text-xs sm:text-sm ink-secondary mt-1.5 leading-relaxed min-h-[40px]">
              {t.auth.welcomeSubtitle}
            </p>
          </div>

          {/* 4-Tab Mode Switcher with Single-Line Even Labels */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl glass-inset mb-6">
            {tabs.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setErrorMsg(null);
                  }}
                  className={`relative z-10 min-h-[40px] px-1.5 rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active ? "text-[#1D1D1F]" : "ink-secondary hover:ink-primary"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={IOS_SPRING}
                      className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.1)] -z-10"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {errorMsg && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl pill-unpaid text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="min-h-[344px] flex flex-col justify-between gap-4"
          >
            <div className="space-y-4">
              {(mode === "register" || mode === "join") && (
                <div>
                  <label className="block text-xs font-medium ink-secondary mb-1.5">
                    {t.auth.fullName}
                  </label>
                  <div className="relative">
                    <User
                      className="w-4 h-4 ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.5}
                    />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Raka Pratama"
                      className="ios-input !pl-10"
                    />
                  </div>
                </div>
              )}

              {mode !== "usher" && (
                <>
                  <div>
                    <label className="block text-xs font-medium ink-secondary mb-1.5">
                      {t.auth.email}
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.5}
                      />
                      <input
                        type={mode === "login" ? "text" : "email"}
                        autoComplete={mode === "login" ? "username" : "email"}
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="raka@nikahyuk.id"
                        className="ios-input !pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label className="block text-xs font-medium ink-secondary">
                        {t.auth.password}
                      </label>
                      {mode === "login" && (
                        <button
                          type="button"
                          onClick={() => {
                            setForgotEmail(email.includes("@") ? email : "");
                            setForgotSent(false);
                            setForgotError(null);
                            setForgotOpen(true);
                          }}
                          className="text-xs font-medium text-[#B5945B] hover:underline cursor-pointer"
                        >
                          {locale === "id"
                            ? "Lupa kata sandi?"
                            : "Forgot password?"}
                        </button>
                      )}
                    </div>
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
                        placeholder={t.auth.passwordHint}
                        className="ios-input !pl-10"
                      />
                    </div>
                  </div>
                </>
              )}

              {(mode === "join" || mode === "usher") && (
                <div>
                  <label className="block text-xs font-medium ink-secondary mb-1.5">
                    {t.auth.coupleCodeLabel}
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="w-4 h-4 text-[#B5945B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.5}
                    />
                    <input
                      type="text"
                      required
                      value={coupleCode}
                      onChange={(e) =>
                        setCoupleCode(e.target.value.toUpperCase())
                      }
                      placeholder={t.auth.coupleCodePlaceholder}
                      className="ios-input !pl-10 font-mono uppercase tabular-nums"
                    />
                  </div>
                </div>
              )}

              {mode === "usher" && (
                <div className="glass-inset rounded-2xl p-4 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl pill-champagne flex items-center justify-center shrink-0">
                    <QrCode className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold ink-primary">
                      {t.auth.usherBadge}
                    </p>
                    <p className="text-xs ink-secondary mt-1 leading-relaxed">
                      {t.auth.usherHint}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <motion.button
              type="submit"
              disabled={busy}
              whileTap={{ scale: 0.98 }}
              transition={IOS_SPRING}
              className="w-full min-h-[48px] px-5 py-3 rounded-2xl btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>
                {busy
                  ? t.auth.submitting
                  : mode === "login"
                  ? t.auth.loginBtn
                  : mode === "register"
                  ? t.auth.registerBtn
                  : mode === "join"
                  ? t.auth.joinBtn
                  : t.auth.usherBtn}
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </motion.button>
          </form>

          {/* Pre-seeded Couple Demo Quick-Fill (NO Superadmin prefill) */}
          <div className="mt-6 pt-5 border-t border-black/5 dark:border-white/10">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-medium ink-secondary">
                <Sparkles
                  className="w-3.5 h-3.5 text-[#B5945B]"
                  strokeWidth={1.5}
                />
                <span>{t.auth.demoAccountsTitle}</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold pill-champagne">
                1-Tap Fill
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo("raka")}
                className="min-h-[48px] px-3 py-2 rounded-xl glass-inset text-left hover:opacity-90 cursor-pointer transition-opacity"
              >
                <p className="text-xs font-semibold ink-primary truncate">
                  {t.auth.useRaka}
                </p>
                <p className="text-[10px] ink-secondary truncate font-mono mt-0.5">
                  raka@nikahyuk.id
                </p>
              </button>
              <button
                type="button"
                onClick={() => fillDemo("dina")}
                className="min-h-[48px] px-3 py-2 rounded-xl glass-inset text-left hover:opacity-90 cursor-pointer transition-opacity"
              >
                <p className="text-xs font-semibold ink-primary truncate">
                  {t.auth.useDina}
                </p>
                <p className="text-[10px] ink-secondary truncate font-mono mt-0.5">
                  dina@nikahyuk.id
                </p>
              </button>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Public Invitation Link Footer */}
      <footer className="text-center">
        <Link
          href="/undangan"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs font-medium ink-secondary hover:ink-primary transition-colors"
        >
          <span>{t.auth.publicInviteLink}</span>
          <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
        </Link>
      </footer>

      <GlassModal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title={
          locale === "id" ? "Atur Ulang Kata Sandi" : "Reset Your Password"
        }
      >
        {forgotSent ? (
          <div className="space-y-4">
            <div className="px-4 py-3 rounded-2xl pill-paid text-xs leading-relaxed">
              {locale === "id"
                ? "Jika email terdaftar, tautan atur ulang kata sandi telah dikirim (berlaku 30 menit)."
                : "If that email is registered, a password reset link has been sent (valid for 30 minutes)."}
            </div>
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="w-full min-h-[44px] rounded-2xl btn-primary text-sm font-semibold cursor-pointer"
            >
              {locale === "id" ? "Kembali ke Masuk" : "Back to Sign In"}
            </button>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setForgotError(null);
              setForgotBusy(true);
              try {
                const res = await fetch("/api/auth/forgot-password", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email: forgotEmail }),
                });
                if (!res.ok) {
                  setForgotError(t.auth.errServer);
                  return;
                }
                setForgotSent(true);
              } catch {
                setForgotError(t.auth.errServer);
              } finally {
                setForgotBusy(false);
              }
            }}
            className="space-y-4"
          >
            <p className="text-xs ink-secondary leading-relaxed">
              {locale === "id"
                ? "Masukkan email akun Anda. Kami akan mengirimkan tautan untuk membuat kata sandi baru."
                : "Enter your account email and we will send you a link to set a new password."}
            </p>
            {forgotError && (
              <div className="px-3.5 py-2.5 rounded-xl pill-unpaid text-xs font-medium">
                {forgotError}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium ink-secondary mb-1.5">
                {t.auth.email}
              </label>
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="raka@nikahyuk.id"
                className="ios-input"
              />
            </div>
            <button
              type="submit"
              disabled={forgotBusy}
              className="w-full min-h-[46px] rounded-2xl btn-primary text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {forgotBusy
                ? t.auth.submitting
                : locale === "id"
                ? "Kirim Tautan Reset"
                : "Send Reset Link"}
            </button>
          </form>
        )}
      </GlassModal>
    </div>
  );
}
