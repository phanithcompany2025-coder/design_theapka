"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Volume2,
  VolumeX,
  MapPin,
  Calendar,
  Phone,
  Clock,
  Heart,
  Gift,
  Copy,
  Check,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  Send,
  Users,
  Download,
  ExternalLink,
  MailOpen,
  ZoomIn,
} from "lucide-react";
import defaultWeddingData from "@/config/wedding-data.json";
import { resolveTheme } from "@/config/themes";
import type { WeddingData, RsvpRecord } from "@/config/types";

interface WeddingInvitationViewProps {
  initialConfig?: WeddingData;
  weddingSlug?: string;
  previewGuestName?: string;
  skipGate?: boolean;
  isEmbeddedPreview?: boolean;
}

const DEFAULT_GALLERY = [
  "/img/gallery/SMI_6621-1600.webp",
  "/img/gallery/SMI_6649-1600.webp",
  "/img/gallery/SMI_6657-1600.webp",
  "/img/gallery/SMI_6721-1600.webp",
  "/img/gallery/SMI_6807-1600.webp",
  "/img/gallery/SMI_7031-1600.webp",
  "/img/gallery/SBI_1285-1600.webp",
  "/img/gallery/SBI_1420-1600.webp",
  "/img/gallery/SBI_1494-1600.webp",
];

function LotusCrest({ className = "w-16 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 72" fill="none" className={className} aria-hidden="true">
      <path
        d="M60 6C54 22 49 34 60 52C71 34 66 22 60 6Z"
        stroke="url(#goldGrad)"
        strokeWidth="1.6"
        fill="url(#goldFill)"
        fillOpacity="0.18"
      />
      <path
        d="M60 52C44 46 34 32 32 16C45 22 54 34 60 52Z"
        stroke="url(#goldGrad)"
        strokeWidth="1.4"
        fill="url(#goldFill)"
        fillOpacity="0.12"
      />
      <path
        d="M60 52C76 46 86 32 88 16C75 22 66 34 60 52Z"
        stroke="url(#goldGrad)"
        strokeWidth="1.4"
        fill="url(#goldFill)"
        fillOpacity="0.12"
      />
      <path
        d="M60 53C38 52 22 44 12 31C27 33 44 40 60 53Z"
        stroke="url(#goldGrad)"
        strokeWidth="1.2"
        fill="url(#goldFill)"
        fillOpacity="0.08"
      />
      <path
        d="M60 53C82 52 98 44 108 31C93 33 76 40 60 53Z"
        stroke="url(#goldGrad)"
        strokeWidth="1.2"
        fill="url(#goldFill)"
        fillOpacity="0.08"
      />
      <path
        d="M28 60C44 56 76 56 92 60"
        stroke="url(#goldGrad)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="60" cy="65" r="2.2" fill="#d9b15a" />
      <defs>
        <linearGradient id="goldGrad" x1="12" y1="6" x2="108" y2="65" gradientUnits="userSpaceOnUse">
          <stop stopColor="#b98d3c" />
          <stop offset="0.5" stopColor="#f7e4a8" />
          <stop offset="1" stopColor="#b98d3c" />
        </linearGradient>
        <linearGradient id="goldFill" x1="60" y1="6" x2="60" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f7e4a8" />
          <stop offset="1" stopColor="#b98d3c" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function GoldDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-6" aria-hidden="true">
      <div className="h-[1px] w-16 sm:w-24 bg-gradient-to-r from-transparent to-[#d9b15a]/70" />
      <div className="w-2 h-2 rotate-45 border border-[#d9b15a] bg-[#d9b15a]/30" />
      <div className="w-3 h-3 rotate-45 border border-[#f7e4a8] bg-[#d9b15a]/50" />
      <div className="w-2 h-2 rotate-45 border border-[#d9b15a] bg-[#d9b15a]/30" />
      <div className="h-[1px] w-16 sm:w-24 bg-gradient-to-l from-transparent to-[#d9b15a]/70" />
    </div>
  );
}

function CornerFlourish({ position }: { position: "tl" | "tr" | "bl" | "br" }) {
  const transforms: Record<string, string> = {
    tl: "",
    tr: "scale-x-[-1]",
    bl: "scale-y-[-1]",
    br: "scale-[-1]",
  };
  const posClasses: Record<string, string> = {
    tl: "top-3 left-3",
    tr: "top-3 right-3",
    bl: "bottom-3 left-3",
    br: "bottom-3 right-3",
  };
  return (
    <svg
      viewBox="0 0 60 60"
      fill="none"
      className={`pointer-events-none absolute w-10 h-10 sm:w-12 sm:h-12 opacity-75 ${posClasses[position]} ${transforms[position]}`}
      aria-hidden="true"
    >
      <path d="M2 58V14C2 7.37 7.37 2 14 2H58" stroke="#d9b15a" strokeWidth="1.5" />
      <path d="M8 44V16C8 11.58 11.58 8 16 8H44" stroke="#d9b15a" strokeWidth="0.9" strokeOpacity="0.65" />
      <circle cx="14" cy="14" r="2.2" fill="#d9b15a" />
    </svg>
  );
}

export default function WeddingInvitationView({
  initialConfig,
  weddingSlug = "vibol-thida",
  previewGuestName,
  skipGate = false,
  isEmbeddedPreview = false,
}: WeddingInvitationViewProps) {
  const config: WeddingData = useMemo(() => {
    const base = (initialConfig || defaultWeddingData) as WeddingData;
    return {
      ...base,
      gallery: base.gallery && base.gallery.length > 0 ? base.gallery : DEFAULT_GALLERY,
      heroImage: base.heroImage || "/img/hero-1280.webp",
      coupleImage: base.coupleImage || "/img/cozy-1280.webp",
      music: base.music || "/audio/music.mp3",
    };
  }, [initialConfig]);

  const { settings: themeSettings, palette } = useMemo(
    () => resolveTheme(config.theme),
    [config.theme]
  );

  const kmHeadingFont =
    themeSettings.fontStyle === "modern-serif" ? "font-khmer-serif font-bold" : "font-moul";
  const enHeadingFont =
    themeSettings.fontStyle === "classic-script"
      ? "font-script"
      : "font-serif-en font-semibold tracking-wide";

  const [lang, setLang] = useState<"km" | "en">("km");
  const [isOpened, setIsOpened] = useState<boolean>(skipGate || !themeSettings.showEnvelopeGate);
  const [guestName, setGuestName] = useState<string>(previewGuestName || "");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeDay, setActiveDay] = useState<number>(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomedQr, setZoomedQr] = useState<{ src: string; title: string; name: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Countdown state
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false });

  // RSVP & Wishes state
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [rsvpName, setRsvpName] = useState<string>(previewGuestName || "");
  const [rsvpAttending, setRsvpAttending] = useState<"yes" | "no" | "maybe">("yes");
  const [rsvpCount, setRsvpCount] = useState<number>(2);
  const [rsvpWish, setRsvpWish] = useState<string>("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState<boolean>(false);
  const [rsvpDone, setRsvpDone] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Read `?to=...` URL query parameter on client
  useEffect(() => {
    if (previewGuestName !== undefined) {
      setGuestName(previewGuestName);
      if (previewGuestName) setRsvpName(previewGuestName);
      return;
    }
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const toParam = params.get("to") || params.get("guest") || "";
      if (toParam.trim()) {
        setGuestName(toParam.trim());
        setRsvpName(toParam.trim());
      }
    }
  }, [previewGuestName]);

  // Countdown timer
  useEffect(() => {
    const target = new Date(config.date).getTime();
    const tick = () => {
      const now = Date.now();
      const diff = target - now;
      if (isNaN(target) || diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
        return;
      }
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isPast: false,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [config.date]);

  // Load RSVP wishes for this wedding
  useEffect(() => {
    fetch(`/api/rsvp?slug=${encodeURIComponent(weddingSlug)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setRsvps(data);
      })
      .catch(() => {});
  }, [weddingSlug]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const toggleMusic = async () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        audioRef.current.volume = 0.45;
        await audioRef.current.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleOpenEnvelope = async () => {
    setIsOpened(true);
    // Gold celebration confetti burst
    if (themeSettings.enableConfetti) {
      try {
        confetti({
          particleCount: 55,
          spread: 70,
          origin: { y: 0.6 },
          colors: [palette.accent, palette.accentLight, "#faf6ed", "#b68a38"],
        });
      } catch {}
    }
    // Start wedding music gently
    if (audioRef.current && !isEmbeddedPreview && themeSettings.enableMusic) {
      try {
        audioRef.current.volume = 0.4;
        await audioRef.current.play();
        setIsPlaying(true);
      } catch {}
    }
  };

  const copyText = async (text: string, key: string, msg?: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopiedKey(key);
    showToast(msg || (lang === "km" ? "បានចម្លងរួចរាល់!" : "Copied to clipboard!"));
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadCalendar = () => {
    const start = new Date(config.date);
    if (isNaN(start.getTime())) return;
    const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const title = `${config.couple.groom.en} & ${config.couple.bride.en} Wedding`;
    const loc = `${config.venue.name.en}, ${config.venue.address.en}`;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Khmer Digital Wedding Invitation//EN",
      "BEGIN:VEVENT",
      `UID:${fmt(start)}-${weddingSlug}`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${title}`,
      `LOCATION:${loc}`,
      `DESCRIPTION:${config.venue.mapsUrl}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${weddingSlug}-wedding.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(lang === "km" ? "បានទាញយកប្រតិទិន (.ics) រួចរាល់!" : "Calendar event downloaded!");
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    const title =
      lang === "km"
        ? `សិរីសួស្តីអាពាហ៍ពិពាហ៍ · ${config.couple.groom.km} & ${config.couple.bride.km}`
        : `Wedding Invitation · ${config.couple.groom.en} & ${config.couple.bride.en}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {}
    }
    copyText(url, "share-url", lang === "km" ? "បានចម្លងតំណភ្ជាប់ធៀបការ!" : "Invitation link copied!");
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) {
      showToast(lang === "km" ? "សូមបញ្ចូលឈ្មោះរបស់លោកអ្នក" : "Please enter your name");
      return;
    }
    setRsvpSubmitting(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weddingSlug,
          guestName: rsvpName.trim(),
          attending: rsvpAttending,
          guestsCount: rsvpAttending === "no" ? 0 : rsvpCount,
          wish: rsvpWish.trim(),
        }),
      });
      const result = await res.json();
      if (result.success) {
        if (result.rsvp) {
          setRsvps((prev) => [result.rsvp, ...prev]);
        }
        setRsvpDone(true);
        setRsvpWish("");
        showToast(lang === "km" ? "សូមអរគុណសម្រាប់ការឆ្លើយតប និងពាក្យជូនពរ!" : "Thank you for your RSVP & blessing!");
        try {
          confetti({
            particleCount: 40,
            spread: 60,
            origin: { y: 0.7 },
            colors: ["#d9b15a", "#f7e4a8", "#faf6ed"],
          });
        } catch {}
      }
    } catch {
      showToast(lang === "km" ? "មានបញ្ហាក្នុងការផ្ញើ សូមព្យាយាមម្តងទៀត" : "Failed to submit, please try again");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const formattedDate = useMemo(() => {
    const d = new Date(config.date);
    if (isNaN(d.getTime())) return { km: config.date, en: config.date, short: "" };
    const kmMonths = [
      "មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា",
      "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ",
    ];
    const kmDays = ["អាទិត្យ", "ចន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];
    const toKhmerNum = (n: number) =>
      String(n).replace(/\d/g, (dig) => "០១២៣៤៥៦៧៨៩"[Number(dig)]);
    return {
      km: `ថ្ងៃ${kmDays[d.getDay()]} ទី${toKhmerNum(d.getDate())} ខែ${kmMonths[d.getMonth()]} ឆ្នាំ${toKhmerNum(d.getFullYear())}`,
      en: d.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      short: `${String(d.getDate()).padStart(2, "0")} · ${String(d.getMonth() + 1).padStart(2, "0")} · ${d.getFullYear()}`,
    };
  }, [config.date]);

  const gallery = config.gallery || DEFAULT_GALLERY;

  return (
    <div
      className="relative min-h-screen text-[#faf6ed] overflow-x-hidden transition-colors duration-500"
      style={{
        backgroundColor: palette.bgPrimary,
        ["--royal-olive" as any]: palette.bgPrimary,
        ["--royal-gold" as any]: palette.accent,
        ["--royal-gold-bright" as any]: palette.accentLight,
      }}
    >
      {/* Hidden Ambient Audio */}
      <audio ref={audioRef} src={config.music} loop preload="none" />

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] px-5 py-2.5 rounded-full bg-[#232a13]/95 border border-[#d9b15a]/60 text-[#f7e4a8] text-xs sm:text-sm font-medium shadow-2xl backdrop-blur-md flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#d9b15a]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          STAGE 1: ROYAL ENVELOPE COVER GATE
         ========================================================= */}
      <AnimatePresence>
        {!isOpened && (
          <motion.div
            key="envelope-gate"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.06, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }}
            className={`${isEmbeddedPreview ? "absolute" : "fixed"} inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 overflow-y-auto`}
            style={{ backgroundColor: palette.bgSecondary }}
          >
            {/* Atmospheric Background Photo + Pattern */}
            <div className="absolute inset-0 pointer-events-none">
              <img
                src={config.heroImage}
                alt=""
                className="w-full h-full object-cover opacity-20 scale-105 blur-[2px]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(to bottom, ${palette.bgSecondary}dd, ${palette.bgPrimary}cc, ${palette.bgSecondary}f5)`,
                }}
              />
              <div className="absolute inset-0 khmer-pattern-overlay opacity-[0.07]" />
            </div>

            {/* Language Switcher top-right on Gate */}
            <div className="absolute top-5 right-5 z-20 flex items-center rounded-full bg-[#1f2610]/85 border border-[#d9b15a]/40 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setLang("km")}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  lang === "km"
                    ? "bg-gradient-to-r from-[#d9b15a] to-[#f0d58a] text-[#171c0c] font-bold"
                    : "text-[#e5d7b0] hover:text-white"
                }`}
              >
                ខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  lang === "en"
                    ? "bg-gradient-to-r from-[#d9b15a] to-[#f0d58a] text-[#171c0c] font-bold"
                    : "text-[#e5d7b0] hover:text-white"
                }`}
              >
                EN
              </button>
            </div>

            {/* Royal Envelope Card */}
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-md rounded-3xl border p-7 sm:p-10 text-center shadow-[0_30px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl"
              style={{
                borderColor: `${palette.accent}80`,
                background: `linear-gradient(to bottom, ${palette.bgCard}f2, ${palette.bgPrimary}f5, ${palette.bgSecondary}fa)`,
              }}
            >
              <CornerFlourish position="tl" />
              <CornerFlourish position="tr" />
              <CornerFlourish position="bl" />
              <CornerFlourish position="br" />

              {/* Decorative Envelope Flap Triangle Line */}
              <svg
                viewBox="0 0 400 90"
                fill="none"
                className="pointer-events-none absolute top-0 left-0 right-0 w-full opacity-25"
                aria-hidden="true"
              >
                <path d="M0 0L200 76L400 0" stroke="#d9b15a" strokeWidth="1.2" />
              </svg>

              <div className="flex justify-center mb-3 animate-float-slow">
                <LotusCrest className="w-16 h-11" />
              </div>

              <p className="text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[#d9b15a] font-medium mb-2">
                {lang === "km" ? "សិរីសួស្តីអាពាហ៍ពិពាហ៍" : "THE WEDDING INVITATION"}
              </p>

              {/* Monogram Emblem */}
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border border-[#d9b15a]/60 bg-[#273015]/80 shadow-inner mb-4">
                <span className="font-moul text-xl gold-foil">
                  {lang === "km"
                    ? `${config.couple.groom.initialKm} · ${config.couple.bride.initialKm}`
                    : `${config.couple.groom.initialEn} & ${config.couple.bride.initialEn}`}
                </span>
              </div>

              {/* Couple Names */}
              <h1
                className={`${
                  lang === "km" ? `${kmHeadingFont} text-2xl sm:text-3xl` : `${enHeadingFont} text-3xl sm:text-4xl`
                } gold-foil leading-relaxed`}
              >
                {lang === "km" ? config.couple.groom.km : config.couple.groom.en}
                <span className="block font-script text-2xl sm:text-3xl text-[#d9b15a] my-0.5">&amp;</span>
                {lang === "km" ? config.couple.bride.km : config.couple.bride.en}
              </h1>

              <p className="mt-3 text-xs tracking-[0.2em] text-[#d6cca8]/85">{formattedDate.short}</p>

              <GoldDivider />

              {/* Personalized Guest Name Plaque */}
              <div className="rounded-2xl border border-[#d9b15a]/35 bg-[#121708]/75 px-5 py-4 mb-7">
                <p className="text-[11px] text-[#c7bd95] tracking-wider mb-1.5">
                  {lang === "km" ? "សូមគោរពអញ្ជើញ" : "CORDIALLY INVITED"}
                </p>
                <p className="font-khmer-serif text-base sm:text-lg font-semibold text-[#f7e4a8] leading-relaxed">
                  {guestName ||
                    (lang === "km"
                      ? "ឯកឧត្តម លោកជំទាវ អ្នកឧកញ៉ា លោក លោកស្រី អ្នកនាងកញ្ញា"
                      : "Honoured Guest & Beloved Family")}
                </p>
              </div>

              {/* Gold Wax Seal Open Button */}
              <div className="relative inline-flex items-center justify-center">
                <span className="absolute inset-0 rounded-full border border-[#d9b15a]/70 animate-pulse-ring pointer-events-none" />
                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  className="relative inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#c4963f] via-[#f4dc98] to-[#c4963f] text-[#171c0c] font-bold text-sm shadow-[0_10px_35px_rgba(217,177,90,0.45)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                >
                  <MailOpen className="w-4 h-4" />
                  <span>{lang === "km" ? "បើកធៀបការ" : "Open Invitation"}</span>
                </button>
              </div>

              <p className="mt-4 text-[11px] text-[#a7ae84]">
                {lang === "km" ? "ចុចដើម្បីបើកមើលព័ត៌មានលម្អិត និងភ្លេងប្រពៃណី" : "Tap to open the invitation & music"}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          STAGE 2: FULL LUXURY DIGITAL INVITATION (100% GUEST-ONLY)
         ========================================================= */}
      <div className={!isOpened ? "pointer-events-none select-none opacity-0 h-screen overflow-hidden" : "opacity-100 transition-opacity duration-700"}>
        {/* Floating Minimal Guest HUD (NO Admin Buttons!) */}
        <header className={`${isEmbeddedPreview ? "sticky" : "fixed"} top-0 inset-x-0 z-50 px-4 py-3`}>
          <div className="max-w-5xl mx-auto flex items-center justify-between rounded-full bg-[#171c0c]/80 border border-[#d9b15a]/35 px-4 py-2 backdrop-blur-lg shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            {/* Couple Monogram */}
            <a href="#hero" className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full border border-[#d9b15a]/60 bg-[#242c13] flex items-center justify-center font-moul text-xs text-[#f7e4a8]">
                {lang === "km"
                  ? `${config.couple.groom.initialKm}${config.couple.bride.initialKm}`
                  : `${config.couple.groom.initialEn}${config.couple.bride.initialEn}`}
              </span>
              <span className="hidden sm:inline text-xs font-medium text-[#f5e7be]">
                {lang === "km"
                  ? `${config.couple.groom.km} & ${config.couple.bride.km}`
                  : `${config.couple.groom.en} & ${config.couple.bride.en}`}
              </span>
            </a>

            {/* Guest Section Anchor Links */}
            <nav className="hidden md:flex items-center gap-5 text-xs text-[#d6cca8]">
              <a href="#invitation" className="hover:text-[#f7e4a8] transition-colors">
                {lang === "km" ? "លិខិតអញ្ជើញ" : "Invitation"}
              </a>
              <a href="#programme" className="hover:text-[#f7e4a8] transition-colors">
                {lang === "km" ? "កម្មវិធី" : "Programme"}
              </a>
              <a href="#gallery" className="hover:text-[#f7e4a8] transition-colors">
                {lang === "km" ? "រូបភាព" : "Gallery"}
              </a>
              <a href="#venue" className="hover:text-[#f7e4a8] transition-colors">
                {lang === "km" ? "ទីតាំង" : "Venue"}
              </a>
              {config.gift?.enabled && (
                <a href="#gift" className="hover:text-[#f7e4a8] transition-colors">
                  {lang === "km" ? "ចងដៃ" : "Gift"}
                </a>
              )}
              <a href="#rsvp" className="hover:text-[#f7e4a8] transition-colors">
                {lang === "km" ? "ឆ្លើយតប" : "RSVP"}
              </a>
            </nav>

            {/* Language + Music Controls ONLY */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang(lang === "km" ? "en" : "km")}
                className="px-3 py-1.5 rounded-full bg-[#252d14] hover:bg-[#313b1b] border border-[#d9b15a]/40 text-xs font-semibold text-[#f7e4a8] transition-colors cursor-pointer"
                title="Switch Language"
              >
                {lang === "km" ? "EN" : "ខ្មែរ"}
              </button>

              <button
                type="button"
                onClick={toggleMusic}
                className={`p-2 rounded-full border transition-all cursor-pointer ${
                  isPlaying
                    ? "bg-[#d9b15a] text-[#171c0c] border-[#f7e4a8] shadow-[0_0_16px_rgba(217,177,90,0.45)]"
                    : "bg-[#252d14] text-[#f7e4a8] border-[#d9b15a]/40 hover:bg-[#313b1b]"
                }`}
                aria-label={isPlaying ? "Pause music" : "Play music"}
                title={isPlaying ? "Pause Music" : "Play Music"}
              >
                {isPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* 1. ROYAL HERO SECTION */}
        <section id="hero" className="relative min-h-[96vh] flex items-center justify-center overflow-hidden pt-20 pb-16 px-4">
          <div className="absolute inset-0">
            <img
              src={config.heroImage}
              alt={`${config.couple.groom.en} & ${config.couple.bride.en}`}
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to bottom, ${palette.bgSecondary}cc, ${palette.bgPrimary}99, ${palette.bgPrimary})`,
              }}
            />
            <div className="absolute inset-0 khmer-pattern-overlay opacity-[0.06]" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85 }}
            className="relative z-10 max-w-3xl mx-auto text-center"
          >
            <div className="flex justify-center mb-4">
              <LotusCrest className="w-20 h-14" />
            </div>

            {guestName && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#171c0c]/75 border border-[#d9b15a]/50 text-xs sm:text-sm text-[#f7e4a8] mb-5 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-[#d9b15a]" />
                <span>
                  {lang === "km" ? "សូមគោរពអញ្ជើញ៖ " : "Dear "}
                  <strong className="font-semibold text-white">{guestName}</strong>
                </span>
              </div>
            )}

            <p className="text-xs sm:text-sm uppercase tracking-[0.28em] text-[#e4c87b] mb-4">
              {lang === "km" ? "សិរីសួស្តីអាពាហ៍ពិពាហ៍" : "THE WEDDING CELEBRATION OF"}
            </p>

            <h1
              className={`${
                lang === "km"
                  ? "font-moul text-3xl sm:text-5xl md:text-6xl leading-[1.6]"
                  : "font-serif-en text-5xl sm:text-6xl md:text-7xl font-semibold tracking-wide"
              } gold-foil drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]`}
            >
              <span>{lang === "km" ? config.couple.groom.km : config.couple.groom.en}</span>
              <span className="inline-block font-script text-3xl sm:text-5xl text-[#d9b15a] mx-3 sm:mx-5">&amp;</span>
              <span>{lang === "km" ? config.couple.bride.km : config.couple.bride.en}</span>
            </h1>

            <GoldDivider />

            <p className="text-base sm:text-xl font-khmer-serif text-[#faf6ed] font-medium">
              {lang === "km" ? formattedDate.km : formattedDate.en}
            </p>
            <p className="mt-2 text-xs sm:text-sm text-[#d6cca8]/90 max-w-xl mx-auto">
              {lang === "km" ? config.lunar.km : config.lunar.en}
            </p>

            {/* Countdown Timer */}
            {themeSettings.showCountdown && (
            <div className="mt-8 grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto">
              {[
                { val: countdown.days, km: "ថ្ងៃ", en: "Days" },
                { val: countdown.hours, km: "ម៉ោង", en: "Hours" },
                { val: countdown.minutes, km: "នាទី", en: "Mins" },
                { val: countdown.seconds, km: "វិនាទី", en: "Secs" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="rounded-2xl border py-3.5 px-2 backdrop-blur-md shadow-lg"
                  style={{
                    backgroundColor: `${palette.bgSecondary}bf`,
                    borderColor: `${palette.accent}66`,
                  }}
                >
                  <div className="font-serif-en text-2xl sm:text-3xl font-bold" style={{ color: palette.accentLight }}>
                    {String(item.val).padStart(2, "0")}
                  </div>
                  <div className="text-[11px] text-[#c7be98] mt-0.5">
                    {lang === "km" ? item.km : item.en}
                  </div>
                </div>
              ))}
            </div>
            )}

            {/* Hero Actions */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#rsvp"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#c4963f] via-[#f2d992] to-[#c4963f] text-[#171c0c] font-bold text-sm shadow-[0_8px_28px_rgba(217,177,90,0.4)] hover:brightness-110 transition-all"
              >
                <Heart className="w-4 h-4" />
                <span>{lang === "km" ? "បញ្ជាក់ការចូលរួម (RSVP)" : "Confirm Attendance"}</span>
              </a>
              <button
                type="button"
                onClick={handleDownloadCalendar}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#222911]/85 hover:bg-[#2d3717] border border-[#d9b15a]/50 text-[#f7e4a8] text-sm font-medium backdrop-blur-md transition-all cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#d9b15a]" />
                <span>{lang === "km" ? "រក្សាទុកក្នុងប្រតិទិន" : "Save the Date"}</span>
              </button>
            </div>
          </motion.div>
        </section>

        {/* 2. FORMAL KHMER INVITATION CARD & PARENTS (CREAM PARCHMENT) */}
        <section id="invitation" className="relative py-20 px-4 paper-cream-bg text-[#262b14]">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative rounded-3xl border-2 border-[#c89e49]/55 bg-[#fbf7ee]/90 p-7 sm:p-12 md:p-14 shadow-[0_24px_70px_rgba(38,43,20,0.12)]"
            >
              <CornerFlourish position="tl" />
              <CornerFlourish position="tr" />
              <CornerFlourish position="bl" />
              <CornerFlourish position="br" />

              <div className="text-center">
                <p className="text-xs tracking-[0.22em] uppercase text-[#9b7629] font-semibold">
                  {lang === "km" ? "សិរីមង្គលអាពាហ៍ពិពាហ៍" : "WITH THE BLESSINGS OF OUR FAMILIES"}
                </p>
                <h2 className={`${lang === "km" ? "font-moul text-xl sm:text-2xl" : "font-serif-en text-3xl sm:text-4xl font-semibold"} text-[#283014] mt-2`}>
                  {lang === "km" ? "សូមគោរពអញ្ជើញ" : "Cordially Invite You"}
                </h2>
              </div>

              {/* Parents Grid */}
              <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 text-center">
                <div className="rounded-2xl bg-[#f3ead6]/70 border border-[#d2ad5e]/40 p-5">
                  <p className="text-xs uppercase tracking-widest text-[#947027] font-semibold mb-2">
                    {lang === "km" ? "មាតាបិតាខាងកូនប្រុស" : "GROOM'S PARENTS"}
                  </p>
                  <p className="font-khmer-serif text-base sm:text-lg font-semibold text-[#232911]">
                    {lang === "km" ? config.families.groom.father.km : config.families.groom.father.en}
                  </p>
                  <p className="font-khmer-serif text-base sm:text-lg font-semibold text-[#232911] mt-1">
                    {lang === "km" ? config.families.groom.mother.km : config.families.groom.mother.en}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#f3ead6]/70 border border-[#d2ad5e]/40 p-5">
                  <p className="text-xs uppercase tracking-widest text-[#947027] font-semibold mb-2">
                    {lang === "km" ? "មាតាបិតាខាងកូនស្រី" : "BRIDE'S PARENTS"}
                  </p>
                  <p className="font-khmer-serif text-base sm:text-lg font-semibold text-[#232911]">
                    {lang === "km" ? config.families.bride.father.km : config.families.bride.father.en}
                  </p>
                  <p className="font-khmer-serif text-base sm:text-lg font-semibold text-[#232911] mt-1">
                    {lang === "km" ? config.families.bride.mother.km : config.families.bride.mother.en}
                  </p>
                </div>
              </div>

              {/* Invitation Prose */}
              <p className="mt-8 text-center text-sm sm:text-base leading-8 text-[#424926] max-w-2xl mx-auto">
                {lang === "km"
                  ? config.story?.km ||
                    "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ ឯកឧត្តម លោកជំទាវ អ្នកឧកញ៉ា លោក លោកស្រី អ្នកនាងកញ្ញា ចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យ សិរីមង្គល វិបុលសុខ មហាប្រសើរ ដល់គូស្វាមីភរិយាថ្មី។"
                  : config.story?.en ||
                    "With joyful hearts, we request the honour of your presence to celebrate the union and wedding ceremony of our beloved children."}
              </p>

              {/* Couple Portrait & Names */}
              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="text-center md:text-right order-2 md:order-1">
                  <p className="text-xs uppercase tracking-widest text-[#947027] font-semibold">
                    {lang === "km" ? "កូនប្រុសនាម" : "THE GROOM"}
                  </p>
                  <p className={`${lang === "km" ? "font-moul text-xl sm:text-2xl" : "font-serif-en text-3xl font-semibold"} text-[#283014] mt-1.5`}>
                    {lang === "km" ? config.couple.groom.km : config.couple.groom.en}
                  </p>
                  <p className="text-xs text-[#697046] mt-1">
                    {lang === "km" ? config.couple.groom.en : config.couple.groom.km}
                  </p>
                </div>

                <div className="flex justify-center order-1 md:order-2">
                  <div className="relative w-52 h-64 sm:w-56 sm:h-72 rounded-t-full rounded-b-3xl p-1.5 border-2 border-[#c89e49] shadow-xl bg-[#faf6ed]">
                    <img
                      src={config.coupleImage}
                      alt={`${config.couple.groom.en} & ${config.couple.bride.en}`}
                      className="w-full h-full object-cover rounded-t-full rounded-b-2xl"
                    />
                  </div>
                </div>

                <div className="text-center md:text-left order-3">
                  <p className="text-xs uppercase tracking-widest text-[#947027] font-semibold">
                    {lang === "km" ? "កូនស្រីនាម" : "THE BRIDE"}
                  </p>
                  <p className={`${lang === "km" ? "font-moul text-xl sm:text-2xl" : "font-serif-en text-3xl font-semibold"} text-[#283014] mt-1.5`}>
                    {lang === "km" ? config.couple.bride.km : config.couple.bride.en}
                  </p>
                  <p className="text-xs text-[#697046] mt-1">
                    {lang === "km" ? config.couple.bride.en : config.couple.bride.km}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3. 2-DAY WEDDING PROGRAMME */}
        {themeSettings.showProgramme && (
        <section id="programme" className="relative py-20 px-4" style={{ backgroundColor: palette.bgPrimary }}>
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <div className="flex justify-center mb-3">
                <LotusCrest className="w-14 h-10" />
              </div>
              <p className="text-xs tracking-[0.25em] uppercase text-[#d9b15a]">
                {lang === "km" ? "កម្មវិធីសិរីមង្គលអាពាហ៍ពិពាហ៍" : "WEDDING SCHEDULE"}
              </p>
              <h2 className={`${lang === "km" ? "font-moul text-2xl sm:text-3xl" : "font-serif-en text-4xl font-semibold"} gold-foil mt-2`}>
                {lang === "km" ? "កម្មវិធីពិធីមង្គលការ" : "Wedding Programme"}
              </h2>
            </div>

            {/* Day Switcher */}
            {config.programme.length > 1 && (
              <div className="flex flex-wrap justify-center gap-3 mb-10">
                {config.programme.map((day, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveDay(idx)}
                    className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                      activeDay === idx
                        ? "bg-gradient-to-r from-[#c4963f] via-[#f2d992] to-[#c4963f] text-[#171c0c] border-[#f7e4a8] shadow-[0_6px_22px_rgba(217,177,90,0.35)]"
                        : "bg-[#222912]/80 text-[#e6d8b0] border-[#d9b15a]/35 hover:border-[#d9b15a]"
                    }`}
                  >
                    {lang === "km" ? day.km : day.en}
                  </button>
                ))}
              </div>
            )}

            {/* Selected Day Timeline */}
            {config.programme[activeDay] && (
              <motion.div
                key={activeDay}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative rounded-3xl border border-[#d9b15a]/35 bg-[#1e2510]/85 p-6 sm:p-10 backdrop-blur-md shadow-2xl"
              >
                <h3 className="text-center font-khmer-serif text-base sm:text-lg font-semibold text-[#f7e4a8] pb-6 mb-6 border-b border-[#d9b15a]/25">
                  {lang === "km" ? config.programme[activeDay].km : config.programme[activeDay].en}
                </h3>

                <div className="space-y-4">
                  {config.programme[activeDay].rows.map((row, rIdx) => (
                    <div
                      key={rIdx}
                      className={`flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 p-4 rounded-2xl border transition-all ${
                        row.main
                          ? "bg-gradient-to-r from-[#d9b15a]/20 via-[#d9b15a]/10 to-transparent border-[#d9b15a]/60 shadow-lg"
                          : "bg-[#151a0b]/60 border-[#d9b15a]/20 hover:border-[#d9b15a]/45"
                      }`}
                    >
                      <div className="flex items-center gap-2 sm:w-40 shrink-0">
                        <Clock className="w-4 h-4 text-[#d9b15a]" />
                        <span className="font-serif-en text-lg font-bold text-[#f7e4a8]">{row.t}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-[#2a3216] text-[#d9b15a] border border-[#d9b15a]/30">
                          {lang === "km" ? row.pkm : row.pen}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm sm:text-base font-medium text-[#faf6ed] leading-relaxed">
                          {lang === "km" ? row.km : row.en}
                        </p>
                        {lang === "km" && row.en && (
                          <p className="text-xs text-[#aeb589] mt-0.5">{row.en}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </section>
        )}

        {/* 4. PRE-WEDDING PHOTO GALLERY */}
        {themeSettings.showGallery && (
        <section id="gallery" className="relative py-20 px-4" style={{ backgroundColor: palette.bgSecondary }}>
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <p className="text-xs tracking-[0.25em] uppercase text-[#d9b15a]">
                {lang === "km" ? "កម្រងរូបភាពអនុស្សាវរីយ៍" : "CAPTURED MOMENTS"}
              </p>
              <h2 className={`${lang === "km" ? "font-moul text-2xl sm:text-3xl" : "font-serif-en text-4xl font-semibold"} gold-foil mt-2`}>
                {lang === "km" ? "វិចិត្រសាលរូបភាព" : "Our Photo Gallery"}
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
              {gallery.map((src, idx) => (
                <motion.button
                  key={src + idx}
                  type="button"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: (idx % 3) * 0.08 }}
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#d9b15a]/30 bg-[#1e2510] cursor-pointer focus:outline-none"
                >
                  <img
                    src={src}
                    alt={`Wedding portrait ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121609]/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                    <span className="p-2 rounded-full bg-[#171c0c]/80 border border-[#d9b15a]/50 text-[#f7e4a8]">
                      <ZoomIn className="w-4 h-4" />
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* 5. VENUE, MAP & CONTACTS */}
        {themeSettings.showVenueMap && (
        <section id="venue" className="relative py-20 px-4 paper-cream-bg text-[#262b14]">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-xs tracking-[0.25em] uppercase text-[#9b7629] font-semibold">
                {lang === "km" ? "ទីតាំងប្រារព្ធពិធី" : "LOCATION & DIRECTIONS"}
              </p>
              <h2 className={`${lang === "km" ? "font-moul text-2xl sm:text-3xl" : "font-serif-en text-4xl font-semibold"} text-[#283014] mt-2`}>
                {lang === "km" ? "ទីតាំងកម្មវិធី និងទំនាក់ទំនង" : "Venue & Map"}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {/* Venue Details Card */}
              <div className="relative rounded-3xl border border-[#c89e49]/55 bg-[#fbf7ee] p-7 sm:p-9 shadow-lg flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#252d14] text-[#f7e4a8] flex items-center justify-center mb-5 shadow-md">
                    <MapPin className="w-6 h-6 text-[#d9b15a]" />
                  </div>
                  <h3 className="font-khmer-serif text-xl sm:text-2xl font-bold text-[#222911]">
                    {lang === "km" ? config.venue.name.km : config.venue.name.en}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#49512b] leading-relaxed">
                    {lang === "km" ? config.venue.address.km : config.venue.address.en}
                  </p>
                  {config.venue.note && (lang === "km" ? config.venue.note.km : config.venue.note.en) && (
                    <p className="mt-3 text-xs sm:text-sm text-[#7b6127] bg-[#f3ead6] px-4 py-2.5 rounded-xl border border-[#d6b66d]/40">
                      {lang === "km" ? config.venue.note.km : config.venue.note.en}
                    </p>
                  )}

                  {/* Contacts */}
                  {config.contacts && config.contacts.length > 0 && (
                    <div className="mt-6 pt-5 border-t border-[#d8c89e]">
                      <p className="text-xs uppercase tracking-wider text-[#8a6a26] font-semibold mb-3">
                        {lang === "km" ? "លេខទូរស័ព្ទទំនាក់ទំនង" : "CONTACT NUMBERS"}
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {config.contacts.map((c, idx) => (
                          <a
                            key={idx}
                            href={`tel:${c.tel}`}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#232a13] hover:bg-[#313b1b] text-[#f7e4a8] text-xs sm:text-sm font-medium transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#d9b15a]" />
                            <span>{c.label}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={config.venue.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#b88934] via-[#d9b15a] to-[#b88934] text-[#171c0c] font-bold text-sm shadow-md hover:brightness-105 transition-all"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>{lang === "km" ? "បើកផែនទី Google Maps" : "Open Google Maps"}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleDownloadCalendar}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#232a13] hover:bg-[#313b1b] text-[#f7e4a8] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 text-[#d9b15a]" />
                    <span>{lang === "km" ? "ដាក់ប្រតិទិន" : "Add to Calendar"}</span>
                  </button>
                </div>
              </div>

              {/* Embedded Map Preview */}
              <div className="rounded-3xl overflow-hidden border-2 border-[#c89e49]/50 shadow-lg min-h-[320px] bg-[#e9e0ca]">
                <iframe
                  title="Wedding Venue Map"
                  src={`https://maps.google.com/maps?q=${config.venue.lat},${config.venue.lng}&z=15&output=embed`}
                  className="w-full h-full min-h-[320px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>
        )}

        {/* 6. DIGITAL GIFT / BLESSING (KHQR & ABA) */}
        {themeSettings.showGift && config.gift?.enabled && config.gift.accounts?.length > 0 && (
          <section id="gift" className="relative py-20 px-4" style={{ backgroundColor: palette.bgPrimary }}>
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#252d14] border border-[#d9b15a]/45 text-[#d9b15a] mb-3">
                  <Gift className="w-6 h-6" />
                </div>
                <p className="text-xs tracking-[0.25em] uppercase text-[#d9b15a]">
                  {lang === "km" ? "ចងដៃឌីជីថល" : "WEDDING GIFT & BLESSING"}
                </p>
                <h2 className={`${lang === "km" ? "font-moul text-2xl sm:text-3xl" : "font-serif-en text-4xl font-semibold"} gold-foil mt-2`}>
                  {lang === "km" ? "ចងដៃតាមរយៈ KHQR" : "Send a Digital Blessing"}
                </h2>
                <p className="mt-3 text-xs sm:text-sm text-[#c7be98] max-w-xl mx-auto">
                  {lang === "km"
                    ? "វត្តមានរបស់លោកអ្នកគឺជាកិត្តិយសដ៏ខ្ពង់ខ្ពស់បំផុត។ ប្រសិនបើលោកអ្នកមិនអាចអញ្ជើញចូលរួមផ្ទាល់ លោកអ្នកអាចចងដៃតាមរយៈ QR ខាងក្រោម។"
                    : "Your presence is the greatest gift. For loved ones unable to attend in person, digital blessings may be sent below."}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
                {config.gift.accounts.map((acc, idx) => (
                  <div
                    key={idx}
                    className="rounded-3xl border border-[#d9b15a]/40 bg-[#1e2510]/90 p-6 text-center shadow-2xl flex flex-col items-center"
                  >
                    <span className="px-3 py-1 rounded-full bg-[#d9b15a]/15 border border-[#d9b15a]/40 text-[#f7e4a8] text-xs font-bold tracking-wider mb-3">
                      {acc.bank}
                    </span>
                    <h3 className="font-khmer-serif text-base font-semibold text-white">
                      {lang === "km" ? acc.side.km : acc.side.en}
                    </h3>
                    <p className="text-xs text-[#b8bf96] mt-0.5 mb-4">{acc.name}</p>

                    <button
                      type="button"
                      onClick={() =>
                        setZoomedQr({
                          src: acc.qr,
                          title: `${acc.bank} · ${lang === "km" ? acc.side.km : acc.side.en}`,
                          name: acc.name,
                        })
                      }
                      className="group relative w-48 h-48 rounded-2xl overflow-hidden bg-white p-2 border-2 border-[#d9b15a]/60 shadow-lg cursor-pointer"
                    >
                      <img src={acc.qr} alt={acc.bank} className="w-full h-full object-contain" />
                      <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium gap-1">
                        <ZoomIn className="w-4 h-4" />
                        {lang === "km" ? "ពង្រីក QR" : "Enlarge QR"}
                      </span>
                    </button>

                    <div className="mt-4 flex items-center gap-2 w-full">
                      {acc.accountNumber && (
                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              acc.accountNumber!,
                              `acc-${idx}`,
                              lang === "km" ? "បានចម្លងលេខគណនី!" : "Account number copied!"
                            )
                          }
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#2a3316] hover:bg-[#36421d] border border-[#d9b15a]/35 text-xs text-[#f7e4a8] transition-colors cursor-pointer"
                        >
                          {copiedKey === `acc-${idx}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-[#d9b15a]" />
                          )}
                          <span>{acc.accountNumber}</span>
                        </button>
                      )}
                      <a
                        href={acc.qr}
                        download={`${acc.bank.toLowerCase().replace(/\s+/g, "-")}-qr.webp`}
                        className="p-2 rounded-xl bg-[#2a3316] hover:bg-[#36421d] border border-[#d9b15a]/35 text-[#d9b15a] transition-colors"
                        title={lang === "km" ? "ទាញយករូប QR" : "Download QR"}
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 7. INTERACTIVE RSVP & WEDDING WISHES WALL */}
        {themeSettings.showRsvp && (
        <section id="rsvp" className="relative py-20 px-4" style={{ backgroundColor: palette.bgSecondary }}>
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-xs tracking-[0.25em] uppercase text-[#d9b15a]">
                {lang === "km" ? "បញ្ជាក់ការចូលរួម និងជូនពរ" : "RSVP & BLESSINGS"}
              </p>
              <h2 className={`${lang === "km" ? "font-moul text-2xl sm:text-3xl" : "font-serif-en text-4xl font-semibold"} gold-foil mt-2`}>
                {lang === "km" ? "ផ្ញើពាក្យជូនពរ និងឆ្លើយតប" : "Confirm & Send Wishes"}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* RSVP Form */}
              <form
                onSubmit={handleRsvpSubmit}
                className="lg:col-span-3 rounded-3xl border border-[#d9b15a]/40 bg-[#1d2410] p-6 sm:p-8 shadow-2xl space-y-5"
              >
                <div>
                  <label className="block text-xs font-medium text-[#d6cca8] mb-1.5">
                    {lang === "km" ? "ឈ្មោះភ្ញៀវកិត្តិយស *" : "Your Name *"}
                  </label>
                  <input
                    type="text"
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder={lang === "km" ? "ឧ. លោក សុខ ដារ៉ា និងភរិយា" : "e.g. Mr. Sok Dara & Spouse"}
                    className="w-full px-4 py-3 rounded-xl bg-[#13180a] border border-[#d9b15a]/35 text-sm text-white placeholder-[#7c845b] focus:outline-none focus:border-[#d9b15a]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#d6cca8] mb-2">
                    {lang === "km" ? "តើលោកអ្នកនឹងអញ្ជើញចូលរួមដែរឬទេ?" : "Will you attend?"}
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRsvpAttending("yes")}
                      className={`py-3 px-4 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        rsvpAttending === "yes"
                          ? "bg-[#d9b15a] text-[#171c0c] border-[#f7e4a8]"
                          : "bg-[#13180a] text-[#d6cca8] border-[#d9b15a]/30 hover:border-[#d9b15a]/60"
                      }`}
                    >
                      ✓ {lang === "km" ? "ចូលរួមដោយរីករាយ" : "Joyfully Accepts"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRsvpAttending("no")}
                      className={`py-3 px-4 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        rsvpAttending === "no"
                          ? "bg-rose-500/80 text-white border-rose-300"
                          : "bg-[#13180a] text-[#d6cca8] border-[#d9b15a]/30 hover:border-[#d9b15a]/60"
                      }`}
                    >
                      ✕ {lang === "km" ? "មិនអាចចូលរួមបាន" : "Unable to Attend"}
                    </button>
                  </div>
                </div>

                {rsvpAttending === "yes" && (
                  <div>
                    <label className="block text-xs font-medium text-[#d6cca8] mb-1.5">
                      {lang === "km" ? "ចំនួនភ្ញៀវចូលរួម" : "Number of Guests"}
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setRsvpCount(num)}
                          className={`w-10 h-10 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                            rsvpCount === num
                              ? "bg-[#d9b15a] text-[#171c0c] border-[#f7e4a8]"
                              : "bg-[#13180a] text-[#d6cca8] border-[#d9b15a]/30 hover:border-[#d9b15a]"
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#d6cca8] mb-1.5">
                    {lang === "km" ? "ពាក្យជូនពរគូស្វាមីភរិយាថ្មី" : "Wedding Wishes & Blessings"}
                  </label>
                  <textarea
                    rows={3}
                    value={rsvpWish}
                    onChange={(e) => setRsvpWish(e.target.value)}
                    placeholder={
                      lang === "km"
                        ? "សូមជូនពរគូស្វាមីភរិយាថ្មីជួបតែសេចក្តីសុខ សុភមង្គល..."
                        : "Write your warm wishes for the bride & groom..."
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#13180a] border border-[#d9b15a]/35 text-sm text-white placeholder-[#7c845b] focus:outline-none focus:border-[#d9b15a]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={rsvpSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#c4963f] via-[#f2d992] to-[#c4963f] text-[#171c0c] font-bold text-sm shadow-lg hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {rsvpSubmitting
                      ? lang === "km"
                        ? "កំពុងផ្ញើ..."
                        : "Sending..."
                      : rsvpDone
                      ? lang === "km"
                        ? "ផ្ញើពាក្យជូនពរបន្ថែម"
                        : "Send Another Wish"
                      : lang === "km"
                      ? "ផ្ញើការឆ្លើយតប និងពាក្យជូនពរ"
                      : "Submit RSVP & Wish"}
                  </span>
                </button>
              </form>

              {/* Wishes Wall */}
              <div className="lg:col-span-2 rounded-3xl border border-[#d9b15a]/30 bg-[#1a200e] p-6 flex flex-col max-h-[520px]">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#d9b15a]/20">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-[#d9b15a]" />
                    <h3 className="text-sm font-bold text-[#f7e4a8]">
                      {lang === "km" ? "ពាក្យជូនពរពីភ្ញៀវ" : "Guest Wishes"}
                    </h3>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#2a3316] text-[#d9b15a]">
                    {rsvps.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {rsvps.length === 0 ? (
                    <p className="text-xs text-[#8d956b] text-center py-8">
                      {lang === "km"
                        ? "ក្លាយជាអ្នកដំបូងដែលផ្ញើពាក្យជូនពរ!"
                        : "Be the first to leave a wedding wish!"}
                    </p>
                  ) : (
                    rsvps.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-[#13180a]/80 border border-[#d9b15a]/20 p-4"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-xs font-bold text-[#f7e4a8]">{item.guestName}</span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full ${
                              item.attending === "yes"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-rose-500/20 text-rose-300"
                            }`}
                          >
                            {item.attending === "yes"
                              ? lang === "km"
                                ? `ចូលរួម (${item.guestsCount})`
                                : `Attending (${item.guestsCount})`
                              : lang === "km"
                              ? "មិនអាចចូលរួម"
                              : "Declined"}
                          </span>
                        </div>
                        {item.wish && (
                          <p className="text-xs text-[#d6cca8] leading-relaxed">{item.wish}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* 8. THANK YOU FOOTER */}
        <footer className="relative py-16 px-4 border-t border-[#d9b15a]/25 text-center" style={{ backgroundColor: palette.bgPrimary }}>
          <div className="max-w-xl mx-auto">
            <div className="flex justify-center mb-3">
              <LotusCrest className="w-16 h-11" />
            </div>
            <h2 className={`${lang === "km" ? "font-moul text-2xl sm:text-3xl" : "font-serif-en text-4xl font-semibold"} gold-foil`}>
              {lang === "km"
                ? `${config.couple.groom.km} & ${config.couple.bride.km}`
                : `${config.couple.groom.en} & ${config.couple.bride.en}`}
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#c7be98] leading-relaxed">
              {lang === "km"
                ? "សូមថ្លែងអំណរគុណយ៉ាងជ្រាលជ្រៅចំពោះវត្តមានដ៏ឧត្តុង្គឧត្តម និងពាក្យជូនពរដ៏ប្រសើររបស់ភ្ញៀវកិត្តិយសទាំងអស់។"
                : "Thank you from the bottom of our hearts for celebrating this special milestone with us."}
            </p>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#242c13] hover:bg-[#313b1b] border border-[#d9b15a]/45 text-xs font-semibold text-[#f7e4a8] transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-[#d9b15a]" />
                <span>{lang === "km" ? "ចែករំលែកធៀបការ" : "Share Invitation"}</span>
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* LIGHTBOX MODAL FOR GALLERY */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length);
              }}
              className="absolute left-4 sm:left-8 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <img
              src={gallery[lightboxIdx]}
              alt="Enlarged wedding photo"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[86vh] max-w-[90vw] object-contain rounded-xl shadow-2xl"
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % gallery.length);
              }}
              className="absolute right-4 sm:right-8 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Next photo"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ZOOMED QR MODAL */}
      <AnimatePresence>
        {zoomedQr && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setZoomedQr(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-sm w-full rounded-3xl border border-[#d9b15a]/60 bg-[#1b220e] p-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setZoomedQr(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="text-sm font-bold text-[#f7e4a8] mb-1">{zoomedQr.title}</h3>
              <p className="text-xs text-[#aeb589] mb-4">{zoomedQr.name}</p>
              <div className="bg-white rounded-2xl p-3">
                <img src={zoomedQr.src} alt={zoomedQr.title} className="w-full h-auto object-contain" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
