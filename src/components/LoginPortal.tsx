"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Crown,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  KeyRound,
  Fingerprint,
  FileCheck2,
  ExternalLink,
} from "lucide-react";

interface LoginPortalProps {
  nextPath?: string;
}

export default function LoginPortal({ nextPath = "/" }: LoginPortalProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          rememberMe,
        }),
      });
      const result = await res.json();

      if (res.ok && result.success) {
        const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
        router.push(safeNext);
        router.refresh();
        return;
      }

      setIsLocked(Boolean(result.locked));
      setError(result.error || "ការចូលប្រើប្រាស់មិនបានជោគជ័យ (Login failed)");
      setShakeKey((k) => k + 1);
    } catch {
      setError("មិនអាចភ្ជាប់ទៅម៉ាស៊ីនមេបានទេ (Network error)");
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#080b05] text-[#faf6ed] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Atmospheric Background */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="/img/hero-1280.webp"
          alt=""
          className="w-full h-full object-cover opacity-[0.12] scale-105 blur-[3px]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#080b05]/95 via-[#101509]/90 to-[#080b05]/98" />
        <div className="absolute inset-0 khmer-pattern-overlay opacity-[0.06]" />
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[340px] rounded-full opacity-20 blur-[130px]"
          style={{ background: "radial-gradient(circle, #d9b15a 0%, transparent 70%)" }}
        />
      </div>

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT SECURITY & BRAND SHOWCASE */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden lg:flex lg:col-span-6 flex-col justify-between rounded-3xl border border-[#d9b15a]/25 bg-gradient-to-br from-[#161d0c]/90 via-[#101508]/95 to-[#0b0e06]/95 p-9 backdrop-blur-xl shadow-2xl"
        >
          <div className="space-y-6">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#f3da91] via-[#c7983e] to-[#6e4e15] p-[1px] shadow-[0_8px_28px_rgba(217,177,90,0.35)]">
                <div className="w-full h-full rounded-[15px] bg-[#12160a] flex items-center justify-center">
                  <Crown className="w-6 h-6 text-[#f3da91]" />
                </div>
              </div>
              <div>
                <p className="font-moul text-base text-[#f7e4a8]">ធៀបការឌីជីថល</p>
                <p className="text-[10px] tracking-[0.24em] uppercase text-[#8f986c] font-semibold mt-0.5">
                  ROYAL STUDIO · SECURE PORTAL
                </p>
              </div>
            </div>

            <div className="pt-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-bold text-emerald-300 mb-4">
                <ShieldCheck className="w-3.5 h-3.5" />
                Enterprise-Grade Protection Active
              </div>
              <h1 className="font-moul text-2xl sm:text-3xl gold-foil leading-[1.65]">
                ប្រព័ន្ធគ្រប់គ្រងធៀបការ
                <br />
                សុវត្ថិភាពកម្រិតខ្ពស់
              </h1>
              <p className="mt-3 text-xs sm:text-sm text-[#a6ae81] leading-relaxed">
                គ្រប់គ្រងធៀបការ រចនាពណ៌ តាមដានបញ្ជីភ្ញៀវ និងការឆ្លើយតប RSVP ប្រកបដោយសុវត្ថិភាពខ្ពស់។ តំណភ្ជាប់អញ្ជើញភ្ញៀវសាធារណៈត្រូវបានបំបែកដាច់ដោយឡែកពីផ្ទាំងគ្រប់គ្រង។
              </p>
            </div>

            {/* Security Pillars */}
            <div className="space-y-3 pt-2">
              {[
                {
                  icon: KeyRound,
                  title: "Scrypt Cryptographic Hashing",
                  desc: "Salted password hashing with constant-time verification",
                },
                {
                  icon: Fingerprint,
                  title: "HMAC-SHA256 HttpOnly Sessions",
                  desc: "Tamper-proof signed cookies protected against XSS & CSRF",
                },
                {
                  icon: FileCheck2,
                  title: "Brute-Force Lockout & Audit Trail",
                  desc: "Automatic 15-min lockout after 5 failed attempts + activity logs",
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#0b0e06]/80 border border-white/[0.06]"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#1a220e] border border-[#d9b15a]/30 flex items-center justify-center text-[#d9b15a] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#f7e4a8]">{item.title}</p>
                      <p className="text-[11px] text-[#838c62] mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-6 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#8f986c]">
            <span>ភ្ញៀវមិនចាំបាច់ Login ដើម្បីមើលធៀបការទេ</span>
            <Link
              href="/invite"
              className="inline-flex items-center gap-1 text-[#d9b15a] hover:text-[#f7e4a8] font-semibold"
            >
              <span>មើលធៀបការសាធារណៈ</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.div>

        {/* RIGHT LOGIN FORM CARD */}
        <motion.div
          key={shakeKey}
          initial={shakeKey > 0 ? { x: -8 } : { opacity: 0, y: 18 }}
          animate={shakeKey > 0 ? { x: [0, -8, 8, -5, 5, 0] } : { opacity: 1, y: 0 }}
          transition={{ duration: shakeKey > 0 ? 0.35 : 0.6 }}
          className="lg:col-span-6 p-[1px] rounded-3xl bg-gradient-to-br from-[#d9b15a]/55 via-[#d9b15a]/20 to-white/[0.08] shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
        >
          <div className="h-full rounded-[23px] bg-gradient-to-b from-[#161c0c]/98 via-[#111609]/98 to-[#0c1006]/98 p-7 sm:p-10 flex flex-col justify-between backdrop-blur-2xl">
            <div>
              {/* Mobile Brand */}
              <div className="flex lg:hidden items-center justify-center gap-2.5 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f3da91] to-[#8f6722] p-[1px]">
                  <div className="w-full h-full rounded-[11px] bg-[#12160a] flex items-center justify-center">
                    <Crown className="w-5 h-5 text-[#f3da91]" />
                  </div>
                </div>
                <span className="font-moul text-base text-[#f7e4a8]">ធៀបការឌីជីថល</span>
              </div>

              <div className="text-center lg:text-left mb-7">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#d9b15a]/15 border border-[#d9b15a]/35 text-[10px] font-bold tracking-widest uppercase text-[#f3da91] mb-3">
                  <Lock className="w-3 h-3" />
                  Admin Authentication
                </div>
                <h2 className="font-moul text-xl sm:text-2xl text-[#f7e4a8]">
                  ចូលប្រើប្រាស់ផ្ទាំងគ្រប់គ្រង
                </h2>
                <p className="text-xs text-[#8f986c] mt-1.5">
                  សូមបញ្ចូលឈ្មោះគណនី និងពាក្យសម្ងាត់អ្នកគ្រប់គ្រង ដើម្បីចូលទៅកាន់ Royal Studio Pro
                </p>
              </div>

              {/* Error / Lockout Alert */}
              {error && (
                <div
                  role="alert"
                  className={`mb-5 rounded-2xl border p-3.5 text-xs flex items-start gap-2.5 ${
                    isLocked
                      ? "bg-rose-950/60 border-rose-500/50 text-rose-200"
                      : "bg-amber-950/50 border-amber-500/45 text-amber-200"
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="username" className="block text-xs font-semibold text-[#d6cca8] mb-1.5">
                    ឈ្មោះគណនី (Username)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#8f986c] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0a0d05] border border-white/[0.12] text-sm text-white placeholder-[#5e6645] focus:outline-none focus:border-[#d9b15a] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-xs font-semibold text-[#d6cca8] mb-1.5">
                    ពាក្យសម្ងាត់ (Password)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8f986c] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#0a0d05] border border-white/[0.12] text-sm text-white placeholder-[#5e6645] focus:outline-none focus:border-[#d9b15a] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8f986c] hover:text-[#f7e4a8] cursor-pointer"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-[#b8bf96] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#d9b15a]"
                    />
                    <span>រក្សាការចូលប្រើប្រាស់ ៧ ថ្ងៃ (Remember me)</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#c4963f] via-[#f4dc96] to-[#c4963f] text-[#12160a] font-bold text-sm shadow-[0_10px_30px_rgba(217,177,90,0.35)] hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{loading ? "កំពុងផ្ទៀងផ្ទាត់សុវត្ថិភាព..." : "ចូលប្រើប្រាស់ប្រព័ន្ធ (Sign In)"}</span>
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            </div>

            {/* Footer Security Notice */}
            <div className="mt-7 pt-5 border-t border-white/[0.06] space-y-2.5 text-center">
              <p className="text-[11px] text-[#7c845b]">
                Protected by <span className="text-[#c9b77e]">HMAC-SHA256</span> ·{" "}
                <span className="text-[#c9b77e]">Scrypt</span> ·{" "}
                <span className="text-[#c9b77e]">HttpOnly Cookie</span> ·{" "}
                <span className="text-[#c9b77e]">CSP</span>
              </p>
              <div className="lg:hidden">
                <Link href="/invite" className="text-xs text-[#d9b15a] hover:underline">
                  បើកមើលធៀបការសាធារណៈ →
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
