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
  Download,
  ExternalLink,
  ZoomIn,
  Navigation,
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

type OpenStage = "closed" | "flap" | "card" | "unfold" | "opened";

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

function LotusCrest({ className = "w-14 h-9", accent = "#d9b15a", accentLight = "#f7e4a8" }: { className?: string; accent?: string; accentLight?: string }) {
  const uid = React.useId();
  return (
    <svg viewBox="0 0 120 68" fill="none" className={className} aria-hidden="true">
      <path
        d="M60 6C54 21 50 33 60 50C70 33 66 21 60 6Z"
        stroke={`url(#${uid}-stroke)`}
        strokeWidth="1.5"
        fill={`url(#${uid}-fill)`}
        fillOpacity="0.16"
      />
      <path
        d="M60 50C45 45 35 32 33 17C46 23 54 34 60 50Z"
        stroke={`url(#${uid}-stroke)`}
        strokeWidth="1.35"
        fill={`url(#${uid}-fill)`}
        fillOpacity="0.1"
      />
      <path
        d="M60 50C75 45 85 32 87 17C74 23 66 34 60 50Z"
        stroke={`url(#${uid}-stroke)`}
        strokeWidth="1.35"
        fill={`url(#${uid}-fill)`}
        fillOpacity="0.1"
      />
      <path
        d="M60 51C39 50 23 43 13 31C28 33 44 39 60 51Z"
        stroke={`url(#${uid}-stroke)`}
        strokeWidth="1.15"
        fill={`url(#${uid}-fill)`}
        fillOpacity="0.06"
      />
      <path
        d="M60 51C81 50 97 43 107 31C92 33 76 39 60 51Z"
        stroke={`url(#${uid}-stroke)`}
        strokeWidth="1.15"
        fill={`url(#${uid}-fill)`}
        fillOpacity="0.06"
      />
      <path
        d="M28 58C44 54.5 76 54.5 92 58"
        stroke={`url(#${uid}-stroke)`}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="60" cy="63" r="2" fill={accent} />
      <defs>
        <linearGradient id={`${uid}-stroke`} x1="13" y1="6" x2="107" y2="63" gradientUnits="userSpaceOnUse">
          <stop stopColor={accent} />
          <stop offset="0.5" stopColor={accentLight} />
          <stop offset="1" stopColor={accent} />
        </linearGradient>
        <linearGradient id={`${uid}-fill`} x1="60" y1="6" x2="60" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor={accentLight} />
          <stop offset="1" stopColor={accent} />
        </linearGradient>
      </defs>
    </svg>
  );
}

function HairlineRule({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex items-center justify-center gap-2.5 ${compact ? "my-2.5 sm:my-4" : "my-5"}`}
      aria-hidden="true"
    >
      <div className="h-[1px] w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#cfa552]/65" />
      <div className="w-1.5 h-1.5 rotate-45 border border-[#cfa552]/80" />
      <div className="w-2 h-2 rotate-45 bg-[#cfa552]/55 border border-[#f3dfa6]/80" />
      <div className="w-1.5 h-1.5 rotate-45 border border-[#cfa552]/80" />
      <div className="h-[1px] w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#cfa552]/65" />
    </div>
  );
}

function PrintedCorner({ position, color = "#cfa552" }: { position: "tl" | "tr" | "bl" | "br"; color?: string }) {
  const transforms: Record<string, string> = {
    tl: "",
    tr: "scale-x-[-1]",
    bl: "scale-y-[-1]",
    br: "scale-[-1]",
  };
  const posClasses: Record<string, string> = {
    tl: "top-2.5 left-2.5",
    tr: "top-2.5 right-2.5",
    bl: "bottom-2.5 left-2.5",
    br: "bottom-2.5 right-2.5",
  };
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={`pointer-events-none absolute w-7 h-7 sm:w-9 sm:h-9 opacity-65 ${posClasses[position]} ${transforms[position]}`}
      aria-hidden="true"
    >
      <path d="M2 46V12C2 6.48 6.48 2 12 2H46" stroke={color} strokeWidth="1.25" />
      <path d="M7 34V14C7 10.13 10.13 7 14 7H34" stroke={color} strokeWidth="0.8" strokeOpacity="0.6" />
      <path d="M12 9L15 12L12 15L9 12Z" fill={color} fillOpacity="0.85" />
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
      coupleImage: base.coupleImage || "",
      music: base.music || "/audio/music.mp3",
    };
  }, [initialConfig]);

  // Hero uses the configured couple portrait when available; falls back to configured heroImage
  const heroPhoto = config.coupleImage || config.heroImage || "/img/hero-1280.webp";
  // Formal invitation portrait frame shows the companion configured image (no invented assets)
  const cardPortrait = config.heroImage || config.coupleImage || "/img/cozy-1280.webp";

  const { settings: themeSettings, palette } = useMemo(
    () => resolveTheme(config.theme),
    [config.theme]
  );

  const kmHeadingFont =
    themeSettings.fontStyle === "modern-serif" ? "font-khmer-serif font-bold" : "khmer-display";
  const enHeadingFont =
    themeSettings.fontStyle === "classic-script"
      ? "font-script"
      : "font-serif-en font-semibold tracking-wide";

  const [lang, setLang] = useState<"km" | "en">("km");
  const [openStage, setOpenStage] = useState<OpenStage>(
    skipGate || !themeSettings.showEnvelopeGate ? "opened" : "closed"
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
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
  const [rsvpFeedback, setRsvpFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const heroHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const openTimersRef = useRef<number[]>([]);
  const isTransitioningRef = useRef<boolean>(false);

  const fireGoldConfetti = (particleCount: number, originY: number) => {
    if (!themeSettings.enableConfetti || prefersReducedMotion) return;
    if (!confettiCanvasRef.current) return;
    try {
      const fire = confetti.create(confettiCanvasRef.current, {
        resize: true,
        useWorker: false,
      });
      fire({
        particleCount,
        spread: 62,
        origin: { y: originY },
        colors: [palette.accent, palette.accentLight, "#faf6ec", "#a67d30"],
        disableForReducedMotion: true,
      });
    } catch {}
  };

  const isOpened = openStage === "opened";
  const isHeroVisible = openStage === "unfold" || openStage === "opened";

  // Detect prefers-reduced-motion media query
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Sync URL `?to=...` guest personalization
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

  // Load RSVP wishes asynchronously (never blocks opening)
  useEffect(() => {
    fetch(`/api/rsvp?slug=${encodeURIComponent(weddingSlug)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setRsvps(data);
      })
      .catch(() => {});
  }, [weddingSlug]);

  // Cleanup timers and audio on unmount
  useEffect(() => {
    return () => {
      openTimersRef.current.forEach((id) => window.clearTimeout(id));
      openTimersRef.current = [];
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const toggleMusic = async () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        audioRef.current.volume = 0.4;
        await audioRef.current.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const focusHeroAfterOpen = () => {
    window.requestAnimationFrame(() => {
      if (heroHeadingRef.current) {
        heroHeadingRef.current.focus({ preventScroll: true });
      }
      if (!isEmbeddedPreview) {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    });
  };

  const handleOpenEnvelope = () => {
    // Strictly prevent double taps or re-entry during transition
    if (isTransitioningRef.current || openStage !== "closed") return;
    isTransitioningRef.current = true;

    // Start music gently without blocking visual opening
    if (audioRef.current && !isEmbeddedPreview && themeSettings.enableMusic) {
      audioRef.current.volume = 0.35;
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }

    const reducedNow =
      prefersReducedMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (reducedNow) {
      setOpenStage("opened");
      focusHeroAfterOpen();
      return;
    }

    // Choreographed sequence:
    // 1. Flap lifts (0ms)
    setOpenStage("flap");

    // 2. Printed ivory card rises out of envelope pocket (420ms)
    const t1 = window.setTimeout(() => {
      setOpenStage("card");
    }, 420);

    // 3. Side velvet panels unfold outward revealing hero (960ms)
    const t2 = window.setTimeout(() => {
      setOpenStage("unfold");
      fireGoldConfetti(42, 0.58);
    }, 960);

    // 4. Complete transition & move keyboard focus into Hero heading (1560ms)
    const t3 = window.setTimeout(() => {
      setOpenStage("opened");
      focusHeroAfterOpen();
    }, 1560);

    openTimersRef.current = [t1, t2, t3];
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
    window.setTimeout(() => setCopiedKey(null), 2000);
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
    setRsvpFeedback(null);
    if (!rsvpName.trim()) {
      const msg = lang === "km" ? "សូមបញ្ចូលឈ្មោះរបស់លោកអ្នក" : "Please enter your name";
      setRsvpFeedback({ ok: false, text: msg });
      showToast(msg);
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
      if (res.ok && result.success) {
        if (result.rsvp) {
          setRsvps((prev) => [result.rsvp, ...prev]);
        }
        setRsvpDone(true);
        setRsvpWish("");
        const okMsg =
          lang === "km"
            ? "សូមអរគុណ! ការឆ្លើយតប និងពាក្យជូនពររបស់លោកអ្នកត្រូវបានកត់ត្រា។"
            : "Thank you! Your RSVP & wedding wish have been recorded.";
        setRsvpFeedback({ ok: true, text: okMsg });
        showToast(okMsg);
        fireGoldConfetti(36, 0.7);
      } else {
        const errMsg =
          result?.error ||
          (lang === "km" ? "មានបញ្ហាក្នុងការផ្ញើ សូមព្យាយាមម្តងទៀត" : "Failed to submit, please try again");
        setRsvpFeedback({ ok: false, text: errMsg });
        showToast(errMsg);
      }
    } catch {
      const errMsg =
        lang === "km" ? "មានបញ្ហាក្នុងការផ្ញើ សូមព្យាយាមម្តងទៀត" : "Failed to submit, please try again";
      setRsvpFeedback({ ok: false, text: errMsg });
      showToast(errMsg);
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const formattedEventDate = useMemo(() => {
    const d = new Date(config.date);
    if (isNaN(d.getTime())) {
      return { kmDate: config.date, enDate: config.date, kmTime: "", enTime: "", short: "" };
    }
    const kmMonths = [
      "មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា",
      "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ",
    ];
    const kmDays = ["អាទិត្យ", "ចន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];
    const toKhmerNum = (n: number | string) =>
      String(n).replace(/\d/g, (dig) => "០១២៣៤៥៦៧៨៩"[Number(dig)]);

    const hours24 = d.getHours();
    const mins = String(d.getMinutes()).padStart(2, "0");
    const hours12 = hours24 % 12 || 12;
    const kmPeriod =
      hours24 < 12 ? "ព្រឹក" : hours24 < 16 ? "រសៀល" : hours24 < 19 ? "ល្ងាច" : "យប់";
    const enPeriod = hours24 < 12 ? "AM" : "PM";

    return {
      kmDate: `ថ្ងៃ${kmDays[d.getDay()]} ទី${toKhmerNum(d.getDate())} ខែ${kmMonths[d.getMonth()]} ឆ្នាំ${toKhmerNum(d.getFullYear())}`,
      enDate: d.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      kmTime: `ម៉ោង ${toKhmerNum(String(hours12).padStart(2, "0"))}:${toKhmerNum(mins)} ${kmPeriod}`,
      enTime: `${hours12}:${mins} ${enPeriod}`,
      short: `${String(d.getDate()).padStart(2, "0")} · ${String(d.getMonth() + 1).padStart(2, "0")} · ${d.getFullYear()}`,
    };
  }, [config.date]);

  const gallery = config.gallery || DEFAULT_GALLERY;

  const monogramText =
    lang === "km"
      ? `${config.couple.groom.initialKm} · ${config.couple.bride.initialKm}`
      : `${config.couple.groom.initialEn} & ${config.couple.bride.initialEn}`;

  return (
    <div
      className="relative min-h-screen text-[#faf6ec] overflow-x-clip transition-colors duration-500"
      style={{
        backgroundColor: palette.bgPrimary,
        ["--royal-olive" as any]: palette.bgPrimary,
        ["--royal-gold" as any]: palette.accent,
        ["--royal-gold-bright" as any]: palette.accentLight,
      }}
    >
      {/* Ambient Wedding Audio (lazy — never blocks opening) */}
      <audio ref={audioRef} src={config.music} loop preload="none" />

      {/* Dedicated CSP-safe main-thread confetti canvas (useWorker: false) */}
      <canvas
        ref={confettiCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[95] w-full h-full"
      />

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] max-w-[90vw] px-4 py-2.5 rounded-full bg-[#1a2210]/95 border border-[#cfa552]/55 text-[#f3dfa6] text-xs sm:text-sm font-medium shadow-2xl backdrop-blur-md flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#cfa552] shrink-0" />
            <span className="truncate">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          STAGE 1: PRINTED KHMER ENVELOPE COVER GATE
          Motion: Tap Wax Seal -> Flap Lifts -> Card Rises -> Side Panels Unfold -> Hero Revealed
         ========================================================= */}
      {!isOpened && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === "km" ? "គម្របធៀបការអាពាហ៍ពិពាហ៍" : "Wedding Invitation Cover"}
          className={`${isEmbeddedPreview ? "absolute" : "fixed"} inset-0 z-[90] overflow-y-auto overflow-x-clip env-perspective env-stage-${openStage}`}
        >
          {/* Left & Right Unfolding Deep-Green Printed Gate Panels */}
          <div className="pointer-events-none fixed inset-0 flex" aria-hidden="true">
            <div
              className="env-door env-door-left w-1/2 h-full relative border-r"
              style={{
                backgroundColor: palette.bgSecondary,
                borderColor: `${palette.accent}33`,
                backgroundImage: `radial-gradient(circle at 100% 45%, ${palette.bgCard} 0%, ${palette.bgSecondary} 75%)`,
              }}
            >
              <div className="absolute inset-0 khmer-pattern-overlay opacity-[0.06]" />
              <div
                className="absolute inset-y-4 left-3 right-0 border-y border-l rounded-l-2xl opacity-25"
                style={{ borderColor: palette.accent }}
              />
            </div>
            <div
              className="env-door env-door-right w-1/2 h-full relative border-l"
              style={{
                backgroundColor: palette.bgSecondary,
                borderColor: `${palette.accent}33`,
                backgroundImage: `radial-gradient(circle at 0% 45%, ${palette.bgCard} 0%, ${palette.bgSecondary} 75%)`,
              }}
            >
              <div className="absolute inset-0 khmer-pattern-overlay opacity-[0.06]" />
              <div
                className="absolute inset-y-4 right-3 left-0 border-y border-r rounded-r-2xl opacity-25"
                style={{ borderColor: palette.accent }}
              />
            </div>
          </div>

          {/* Safe Full-Height Vertical Flow (NEVER clips top at 320x568!) */}
          <div className="relative z-10 min-h-[100dvh] w-full flex flex-col px-3 sm:px-6 pt-3 pb-4 sm:py-6">
            {/* Dedicated Top Utility Bar (normal flow — ZERO overlap with crest or envelope!) */}
            <div className="w-full max-w-[440px] mx-auto flex items-center justify-between gap-2 shrink-0 mb-2 sm:mb-4">
              <span
                className="text-[10px] sm:text-xs tracking-[0.2em] uppercase font-medium truncate"
                style={{ color: `${palette.accentLight}cc` }}
              >
                {formattedEventDate.short}
              </span>

              <div
                role="group"
                aria-label="Language switch"
                className="inline-flex items-center rounded-full p-0.5 border border-[#faf6ec]/20 backdrop-blur-md shrink-0"
                style={{
                  backgroundColor: `${palette.bgCard}e6`,
                }}
              >
                <button
                  type="button"
                  aria-pressed={lang === "km"}
                  onClick={() => setLang("km")}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    lang === "km"
                      ? "bg-[#faf6ec] text-[#141a0d]"
                      : "text-[#e5d8b4] hover:text-white"
                  }`}
                >
                  ខ្មែរ
                </button>
                <button
                  type="button"
                  aria-pressed={lang === "en"}
                  onClick={() => setLang("en")}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    lang === "en"
                      ? "bg-[#faf6ec] text-[#141a0d]"
                      : "text-[#e5d8b4] hover:text-white"
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            {/* Printed Envelope Assembly — my-auto centers safely without ever clipping top < 0 */}
            <div className="relative my-auto w-full max-w-[430px] mx-auto">
              {/* Rising Inner Printed Ivory Card (emerges in 'flap' & 'card' stages) */}
              <div
                aria-hidden="true"
                className="env-inner-card pointer-events-none absolute inset-x-3 sm:inset-x-5 top-4 bottom-8 z-10 rounded-2xl paper-cream-bg border border-[#cfa552]/70 p-5 text-center flex flex-col items-center justify-center"
              >
                <LotusCrest className="w-11 h-7 mb-1.5" accent="#9f7728" accentLight="#cfa552" />
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#8b6824] font-semibold">
                  {lang === "km" ? "សិរីសួស្តីអាពាហ៍ពិពាហ៍" : "THE WEDDING OF"}
                </p>
                <p className={`${lang === "km" ? "khmer-display text-lg" : "font-serif-en text-2xl font-semibold"} text-[#1d240f] mt-1`}>
                  {lang === "km"
                    ? `${config.couple.groom.km} & ${config.couple.bride.km}`
                    : `${config.couple.groom.en} & ${config.couple.bride.en}`}
                </p>
                <p className="text-[11px] text-[#5c633b] mt-1">{formattedEventDate.short}</p>
              </div>

              {/* Outer Printed Envelope Pocket (no overflow-hidden so 3D flap lifts freely above top edge) */}
              <div
                className="env-shell printed-frame relative z-20 rounded-2xl sm:rounded-3xl border shadow-[0_24px_70px_rgba(0,0,0,0.68)]"
                style={{
                  borderColor: `${palette.accent}70`,
                  background: `linear-gradient(168deg, ${palette.bgCard} 0%, ${palette.bgPrimary} 52%, ${palette.bgSecondary} 100%)`,
                }}
              >
                {/* 3D Lifting Top Triangular Envelope Flap (frames Lotus Crest cleanly above text) */}
                <div
                  className="env-flap pointer-events-none absolute top-0 inset-x-0 h-[58px] sm:h-[78px] z-10"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 400 80"
                    preserveAspectRatio="none"
                    className="w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.42)]"
                  >
                    <path
                      d="M12 0 H388 L200 76 Z"
                      fill={palette.bgCard}
                      fillOpacity="0.94"
                    />
                    <path
                      d="M8 2 L200 76 L392 2"
                      fill="none"
                      stroke={palette.accent}
                      strokeWidth="1.2"
                      strokeOpacity="0.6"
                    />
                    <path
                      d="M24 2 L200 66 L376 2"
                      fill="none"
                      stroke={palette.accent}
                      strokeWidth="0.6"
                      strokeOpacity="0.28"
                    />
                  </svg>
                </div>

                {/* Restrained Gold Corner Flourishes */}
                <PrintedCorner position="tl" color={palette.accent} />
                <PrintedCorner position="tr" color={palette.accent} />
                <PrintedCorner position="bl" color={palette.accent} />
                <PrintedCorner position="br" color={palette.accent} />

                {/* Cover Content — Generous Khmer Line-Height & Zero Clipping at 320x568 */}
                <div className="relative z-20 px-4 pt-3.5 pb-5 sm:px-8 sm:pt-5 sm:pb-8 text-center">
                  {/* Lotus Crest nested gracefully inside the triangular envelope flap */}
                  <div className="flex justify-center mb-3.5 sm:mb-5 animate-float-slow">
                    <LotusCrest
                      className="w-11 h-7 sm:w-14 sm:h-9"
                      accent={palette.accent}
                      accentLight={palette.accentLight}
                    />
                  </div>

                  {/* Ceremonial Kicker */}
                  <p
                    className="text-[11px] sm:text-xs tracking-[0.18em] uppercase font-medium"
                    style={{ color: palette.accentLight }}
                  >
                    {lang === "km" ? "សិរីសួស្តីអាពាហ៍ពិពាហ៍" : "THE WEDDING INVITATION"}
                  </p>

                  {/* Couple Names — Stacked on narrow phones with generous line-height for Khmer vowels/subscripts */}
                  <div className="mt-2 sm:mt-3.5">
                    <p
                      className={`${
                        lang === "km"
                          ? `${kmHeadingFont} text-[19px] sm:text-[26px]`
                          : `${enHeadingFont} text-2xl sm:text-3xl`
                      } gold-foil`}
                    >
                      <span className="block">{lang === "km" ? config.couple.groom.km : config.couple.groom.en}</span>
                      <span
                        className="block font-script text-xl sm:text-2xl leading-none my-0.5"
                        style={{ color: palette.accent }}
                        aria-hidden="true"
                      >
                        &amp;
                      </span>
                      <span className="block">{lang === "km" ? config.couple.bride.km : config.couple.bride.en}</span>
                    </p>
                  </div>

                  <HairlineRule compact />

                  {/* Personalized Guest Plaque (quiet ivory hairline border so gold focuses on names & wax seal) */}
                  <div
                    className="rounded-xl sm:rounded-2xl border border-[#faf6ec]/15 px-3.5 py-2.5 sm:px-5 sm:py-3.5 mb-4 sm:mb-6"
                    style={{
                      backgroundColor: `${palette.bgSecondary}b8`,
                    }}
                  >
                    <p className="text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-[#c9bfa0] mb-1">
                      {lang === "km" ? "សូមគោរពអញ្ជើញ" : "CORDIALLY INVITED"}
                    </p>
                    <p className="khmer-body text-[13px] sm:text-[15px] font-semibold text-[#faf6ec] break-words leading-[1.75]">
                      {guestName ||
                        (lang === "km"
                          ? "ឯកឧត្តម លោកជំទាវ អ្នកឧកញ៉ា លោក លោកស្រី អ្នកនាងកញ្ញា"
                          : "Honoured Guest & Beloved Family")}
                    </p>
                  </div>

                  {/* Single Obvious, Keyboard-Accessible Gold Wax Seal Open Button */}
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={handleOpenEnvelope}
                      disabled={openStage !== "closed"}
                      aria-busy={openStage !== "closed"}
                      className="group relative inline-flex items-center gap-3 pl-2.5 pr-6 py-2 rounded-full border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e4a8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141a0d] hover:brightness-110 active:scale-[0.98] disabled:cursor-wait disabled:opacity-90"
                      style={{
                        borderColor: `${palette.accentLight}99`,
                        background: `linear-gradient(135deg, #b88c38 0%, #f0d794 48%, #bd903c 100%)`,
                        boxShadow: "0 10px 28px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(247, 228, 168, 0.3)",
                      }}
                    >
                      <span className="pointer-events-none absolute -inset-1 rounded-full border border-[#f3dfa6]/45 animate-pulse-ring" />
                      {/* Embossed Gold Wax Seal Emblem */}
                      <span className="wax-seal-disc w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 border border-[#fff2c8]/60">
                        <span className="font-moul text-[11px] sm:text-xs text-[#251a04] leading-none">
                          {monogramText}
                        </span>
                      </span>
                      <span className="text-[#141a0d] font-bold text-xs sm:text-sm tracking-wide">
                        {lang === "km" ? "បើកធៀបការ" : "Open Invitation"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          STAGE 2: FULL PRINTED KHMER DIGITAL INVITATION
         ========================================================= */}
      <div
        aria-hidden={!isOpened}
        className={
          !isHeroVisible
            ? "pointer-events-none select-none opacity-0 h-screen overflow-hidden"
            : "opacity-100 transition-opacity duration-700"
        }
      >
        {/* Minimal Restrained Guest HUD (quiet ivory hairline, zero admin buttons) */}
        <header className={`${isEmbeddedPreview ? "sticky" : "fixed"} top-0 inset-x-0 z-50 px-3 sm:px-5 py-2.5`}>
          <div
            className="max-w-5xl mx-auto flex items-center justify-between gap-2 rounded-full border border-[#faf6ec]/15 px-3.5 sm:px-4 py-1.5 backdrop-blur-lg shadow-[0_8px_28px_rgba(0,0,0,0.34)]"
            style={{
              backgroundColor: `${palette.bgSecondary}e0`,
            }}
          >
            <a href="#hero" className="flex items-center gap-2 min-w-0">
              <span
                className="min-w-8 h-7 sm:h-8 px-2.5 rounded-full border flex items-center justify-center font-moul text-[10px] sm:text-[11px] whitespace-nowrap leading-none shrink-0"
                style={{
                  borderColor: `${palette.accent}80`,
                  backgroundColor: palette.bgCard,
                  color: palette.accentLight,
                }}
              >
                {monogramText}
              </span>
              <span className="hidden sm:inline text-xs font-medium text-[#f5e7be] truncate">
                {lang === "km"
                  ? `${config.couple.groom.km} & ${config.couple.bride.km}`
                  : `${config.couple.groom.en} & ${config.couple.bride.en}`}
              </span>
            </a>

            <nav className="hidden md:flex items-center gap-5 text-xs text-[#d6cca8]" aria-label="Invitation sections">
              <a href="#invitation" className="hover:text-[#f7e4a8] transition-colors">
                {lang === "km" ? "លិខិតអញ្ជើញ" : "Invitation"}
              </a>
              {themeSettings.showProgramme && (
                <a href="#programme" className="hover:text-[#f7e4a8] transition-colors">
                  {lang === "km" ? "កម្មវិធី" : "Programme"}
                </a>
              )}
              {themeSettings.showGallery && (
                <a href="#gallery" className="hover:text-[#f7e4a8] transition-colors">
                  {lang === "km" ? "រូបភាព" : "Gallery"}
                </a>
              )}
              {themeSettings.showVenueMap && (
                <a href="#venue" className="hover:text-[#f7e4a8] transition-colors">
                  {lang === "km" ? "ទីតាំង" : "Venue"}
                </a>
              )}
              {themeSettings.showGift && config.gift?.enabled && (
                <a href="#gift" className="hover:text-[#f7e4a8] transition-colors">
                  {lang === "km" ? "ចងដៃ" : "Gift"}
                </a>
              )}
              {themeSettings.showRsvp && (
                <a href="#rsvp" className="hover:text-[#f7e4a8] transition-colors">
                  {lang === "km" ? "ឆ្លើយតប" : "RSVP"}
                </a>
              )}
            </nav>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setLang(lang === "km" ? "en" : "km")}
                className="px-2.5 sm:px-3 py-1 rounded-full border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e4a8]"
                style={{
                  backgroundColor: palette.bgCard,
                  borderColor: `${palette.accent}55`,
                  color: palette.accentLight,
                }}
                aria-label={lang === "km" ? "Switch to English" : "ប្តូរទៅភាសាខ្មែរ"}
              >
                {lang === "km" ? "EN" : "ខ្មែរ"}
              </button>

              <button
                type="button"
                onClick={toggleMusic}
                className="p-1.5 sm:p-2 rounded-full border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e4a8]"
                style={
                  isPlaying
                    ? {
                        backgroundColor: palette.accent,
                        borderColor: palette.accentLight,
                        color: palette.bgSecondary,
                      }
                    : {
                        backgroundColor: palette.bgCard,
                        borderColor: `${palette.accent}55`,
                        color: palette.accentLight,
                      }
                }
                aria-label={isPlaying ? "Pause music" : "Play music"}
              >
                {isPlaying ? <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* =========================================================
            1. ROYAL PRINTED HERO (Couple Portrait + Up-Front Date, Time, Venue, RSVP & Directions)
           ========================================================= */}
        <section
          id="hero"
          className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden pt-16 sm:pt-20 pb-10 sm:pb-16 px-3.5 sm:px-6"
        >
          {/* Configured Couple Portrait Background + Dark Overlay for Crisp Contrast */}
          <div className="absolute inset-0">
            <img
              src={heroPhoto}
              alt={`${config.couple.groom.en} & ${config.couple.bride.en}`}
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(180deg, ${palette.bgSecondary}d6 0%, ${palette.bgPrimary}b3 42%, ${palette.bgPrimary}f7 100%)`,
              }}
            />
            <div className="absolute inset-0 khmer-pattern-overlay opacity-[0.05]" />
          </div>

          <div className="relative z-10 w-full max-w-2xl mx-auto text-center">
            {/* Lotus Crest */}
            <div className="flex justify-center mb-2 sm:mb-3">
              <LotusCrest
                className="w-12 h-8 sm:w-18 sm:h-12"
                accent={palette.accent}
                accentLight={palette.accentLight}
              />
            </div>

            {/* Personalized Guest Greeting */}
            {guestName && (
              <div
                className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 max-w-full px-3.5 py-1.5 rounded-2xl sm:rounded-full border text-[11px] sm:text-xs text-[#f3dfa6] mb-3 backdrop-blur-md"
                style={{
                  backgroundColor: `${palette.bgSecondary}bf`,
                  borderColor: `${palette.accent}55`,
                }}
              >
                <span className="text-[#c9bfa0]">{lang === "km" ? "សូមគោរពអញ្ជើញ៖" : "Honoured Guest:"}</span>
                <strong className="font-semibold text-[#faf6ec] break-words">{guestName}</strong>
              </div>
            )}

            {/* Ceremonial Kicker */}
            <p
              className="text-[11px] sm:text-xs uppercase tracking-[0.22em] font-medium mb-1.5 sm:mb-2"
              style={{ color: palette.accentLight }}
            >
              {lang === "km" ? "សិរីសួស្តីអាពាហ៍ពិពាហ៍" : "THE WEDDING CELEBRATION OF"}
            </p>

            {/* Couple Names — Each Partner on Own Line on Narrow Phones + Generous Khmer Line-Height */}
            <h1
              ref={heroHeadingRef}
              tabIndex={-1}
              className={`${
                lang === "km"
                  ? `${kmHeadingFont} text-[24px] sm:text-4xl md:text-5xl`
                  : `${enHeadingFont} text-3xl sm:text-5xl md:text-6xl`
              } gold-foil drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)] focus:outline-none`}
            >
              <span className="flex flex-col sm:flex-row sm:items-center sm:justify-center sm:gap-4">
                <span className="block">{lang === "km" ? config.couple.groom.km : config.couple.groom.en}</span>
                <span
                  className="block font-script text-2xl sm:text-4xl leading-none my-0.5 sm:my-0"
                  style={{ color: palette.accent }}
                >
                  &amp;
                </span>
                <span className="block">{lang === "km" ? config.couple.bride.km : config.couple.bride.en}</span>
              </span>
            </h1>

            <HairlineRule compact />

            {/* Up-Front Event Essentials: Date, Time & Venue (quiet surface, crisp ivory legibility) */}
            <div
              className="rounded-2xl border border-[#faf6ec]/18 px-4 py-3.5 sm:px-6 sm:py-4 backdrop-blur-md max-w-lg mx-auto text-center space-y-1.5 shadow-lg"
              style={{
                backgroundColor: `${palette.bgSecondary}c7`,
              }}
            >
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[13px] sm:text-base font-semibold text-[#faf6ec]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#dfd5b6]" />
                  <span>{lang === "km" ? formattedEventDate.kmDate : formattedEventDate.enDate}</span>
                </span>
                {(lang === "km" ? formattedEventDate.kmTime : formattedEventDate.enTime) && (
                  <span
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium px-2.5 py-0.5 rounded-full border border-[#faf6ec]/18 text-[#faf6ec]"
                    style={{
                      backgroundColor: `${palette.bgCard}cc`,
                    }}
                  >
                    <Clock className="w-3 h-3 shrink-0 text-[#dfd5b6]" />
                    <span>{lang === "km" ? formattedEventDate.kmTime : formattedEventDate.enTime}</span>
                  </span>
                )}
              </div>

              <p className="text-[11px] sm:text-xs text-[#cfc6a8] leading-relaxed">
                {lang === "km" ? config.lunar.km : config.lunar.en}
              </p>

              <div className="pt-2 mt-1.5 border-t border-[#faf6ec]/12 flex items-start justify-center gap-1.5 text-xs sm:text-sm text-[#faf6ec] font-medium">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 mt-0.5 text-[#dfd5b6]" />
                <span className="break-words">
                  {lang === "km" ? config.venue.name.km : config.venue.name.en}
                </span>
              </div>
            </div>

            {/* Primary (Gold RSVP) & Secondary (Quiet Ivory Directions) Actions — Up Front Above Countdown */}
            <div className="mt-4 sm:mt-6 flex flex-col xs:flex-row sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 max-w-md mx-auto">
              <a
                href="#rsvp"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#bd903c] via-[#f0d794] to-[#bd903c] text-[#141a0d] font-bold text-xs sm:text-sm shadow-[0_8px_24px_rgba(0,0,0,0.45)] hover:brightness-105 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e4a8]"
              >
                <Heart className="w-4 h-4 shrink-0" />
                <span>{lang === "km" ? "បញ្ជាក់ការចូលរួម (RSVP)" : "RSVP Now"}</span>
              </a>

              <a
                href={config.venue.mapsUrl || "#venue"}
                target={config.venue.mapsUrl ? "_blank" : undefined}
                rel={config.venue.mapsUrl ? "noopener noreferrer" : undefined}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-[#faf6ec]/28 text-xs sm:text-sm font-semibold text-[#faf6ec] backdrop-blur-md transition-all hover:bg-[#faf6ec]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e4a8]"
                style={{
                  backgroundColor: `${palette.bgCard}cc`,
                }}
              >
                <Navigation className="w-4 h-4 shrink-0 text-[#dfd5b6]" />
                <span>{lang === "km" ? "បើកផែនទី" : "Directions"}</span>
                {config.venue.mapsUrl && <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" />}
              </a>
            </div>

            {/* Countdown Timer — Quiet Printed Tiles Below Primary & Secondary Actions */}
            {themeSettings.showCountdown && (
              <div className="mt-5 sm:mt-7 grid grid-cols-4 gap-2 sm:gap-3 max-w-sm mx-auto">
                {[
                  { val: countdown.days, km: "ថ្ងៃ", en: "Days" },
                  { val: countdown.hours, km: "ម៉ោង", en: "Hours" },
                  { val: countdown.minutes, km: "នាទី", en: "Mins" },
                  { val: countdown.seconds, km: "វិនាទី", en: "Secs" },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[#faf6ec]/15 py-2.5 sm:py-3 px-1.5 backdrop-blur-md"
                    style={{
                      backgroundColor: `${palette.bgSecondary}b5`,
                    }}
                  >
                    <div className="font-serif-en text-xl sm:text-2xl font-bold leading-none text-[#faf6ec]">
                      {String(item.val).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-[#c7be98] mt-1">
                      {lang === "km" ? item.km : item.en}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* =========================================================
            2. PRINTED IVORY FORMAL INVITATION & PARENTS CARD
           ========================================================= */}
        <section id="invitation" className="relative py-16 sm:py-20 px-3.5 sm:px-6 paper-cream-bg text-[#222813]">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="printed-frame relative rounded-2xl sm:rounded-3xl border border-[#b88f3d]/55 bg-[#fbf7ee]/95 p-6 sm:p-11 md:p-14 shadow-[0_20px_60px_rgba(24,30,12,0.1)]"
            >
              <PrintedCorner position="tl" color="#b28938" />
              <PrintedCorner position="tr" color="#b28938" />
              <PrintedCorner position="bl" color="#b28938" />
              <PrintedCorner position="br" color="#b28938" />

              <div className="text-center">
                <div className="flex justify-center mb-2">
                  <LotusCrest className="w-12 h-8" accent="#9f7728" accentLight="#cfa552" />
                </div>
                <p className="text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#8f6b24] font-semibold">
                  {lang === "km" ? "សិរីមង្គលអាពាហ៍ពិពាហ៍" : "WITH THE BLESSINGS OF OUR FAMILIES"}
                </p>
                <h2
                  className={`${
                    lang === "km" ? "khmer-display text-xl sm:text-2xl" : "font-serif-en text-3xl sm:text-4xl font-semibold"
                  } text-[#1d240f] mt-1`}
                >
                  {lang === "km" ? "សូមគោរពអញ្ជើញ" : "Cordially Invite You"}
                </h2>
              </div>

              {/* Parents Two-Column Formal Header */}
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 text-center">
                <div className="rounded-2xl bg-[#f3ead6]/65 border border-[#cfa552]/35 px-4 py-5">
                  <p className="text-[11px] uppercase tracking-widest text-[#8b6824] font-semibold mb-2">
                    {lang === "km" ? "មាតាបិតាខាងកូនប្រុស" : "GROOM'S PARENTS"}
                  </p>
                  <p className="font-khmer-serif text-base sm:text-lg font-semibold text-[#1c220e]">
                    {lang === "km" ? config.families.groom.father.km : config.families.groom.father.en}
                  </p>
                  <p className="font-khmer-serif text-base sm:text-lg font-semibold text-[#1c220e] mt-1">
                    {lang === "km" ? config.families.groom.mother.km : config.families.groom.mother.en}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#f3ead6]/65 border border-[#cfa552]/35 px-4 py-5">
                  <p className="text-[11px] uppercase tracking-widest text-[#8b6824] font-semibold mb-2">
                    {lang === "km" ? "មាតាបិតាខាងកូនស្រី" : "BRIDE'S PARENTS"}
                  </p>
                  <p className="font-khmer-serif text-base sm:text-lg font-semibold text-[#1c220e]">
                    {lang === "km" ? config.families.bride.father.km : config.families.bride.father.en}
                  </p>
                  <p className="font-khmer-serif text-base sm:text-lg font-semibold text-[#1c220e] mt-1">
                    {lang === "km" ? config.families.bride.mother.km : config.families.bride.mother.en}
                  </p>
                </div>
              </div>

              {/* Invitation Prose */}
              <p className="mt-7 text-center khmer-body text-sm sm:text-base text-[#3b4222] max-w-2xl mx-auto">
                {lang === "km"
                  ? config.story?.km ||
                    "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ ឯកឧត្តម លោកជំទាវ អ្នកឧកញ៉ា លោក លោកស្រី អ្នកនាងកញ្ញា ចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យ សិរីមង្គល វិបុលសុខ មហាប្រសើរ ដល់គូស្វាមីភរិយាថ្មី។"
                  : config.story?.en ||
                    "With joyful hearts, we request the honour of your presence to celebrate the union and wedding ceremony of our beloved children."}
              </p>

              {/* Couple Names & Framed Arch Portrait */}
              <div className="mt-9 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="text-center md:text-right order-2 md:order-1">
                  <p className="text-[11px] uppercase tracking-widest text-[#8b6824] font-semibold">
                    {lang === "km" ? "កូនប្រុសនាម" : "THE GROOM"}
                  </p>
                  <p
                    className={`${
                      lang === "km" ? "khmer-display text-xl sm:text-2xl" : "font-serif-en text-3xl font-semibold"
                    } text-[#1d240f] mt-1`}
                  >
                    {lang === "km" ? config.couple.groom.km : config.couple.groom.en}
                  </p>
                  <p className="text-xs text-[#646b42]">
                    {lang === "km" ? config.couple.groom.en : config.couple.groom.km}
                  </p>
                </div>

                <div className="flex justify-center order-1 md:order-2">
                  <div className="relative w-48 h-60 sm:w-56 sm:h-72 rounded-t-full rounded-b-3xl p-1.5 border border-[#b88f3d] shadow-xl bg-[#faf6ec]">
                    <img
                      src={cardPortrait}
                      alt={`${config.couple.groom.en} & ${config.couple.bride.en}`}
                      loading="lazy"
                      className="w-full h-full object-cover rounded-t-full rounded-b-2xl"
                    />
                  </div>
                </div>

                <div className="text-center md:text-left order-3">
                  <p className="text-[11px] uppercase tracking-widest text-[#8b6824] font-semibold">
                    {lang === "km" ? "កូនស្រីនាម" : "THE BRIDE"}
                  </p>
                  <p
                    className={`${
                      lang === "km" ? "khmer-display text-xl sm:text-2xl" : "font-serif-en text-3xl font-semibold"
                    } text-[#1d240f] mt-1`}
                  >
                    {lang === "km" ? config.couple.bride.km : config.couple.bride.en}
                  </p>
                  <p className="text-xs text-[#646b42]">
                    {lang === "km" ? config.couple.bride.en : config.couple.bride.km}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* =========================================================
            3. 2-DAY WEDDING PROGRAMME
           ========================================================= */}
        {themeSettings.showProgramme && (
          <section id="programme" className="relative py-16 sm:py-20 px-3.5 sm:px-6" style={{ backgroundColor: palette.bgPrimary }}>
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-9">
                <div className="flex justify-center mb-2.5">
                  <LotusCrest className="w-12 h-8" accent={palette.accent} accentLight={palette.accentLight} />
                </div>
                <p className="text-[11px] sm:text-xs tracking-[0.22em] uppercase" style={{ color: palette.accent }}>
                  {lang === "km" ? "កម្មវិធីសិរីមង្គលអាពាហ៍ពិពាហ៍" : "WEDDING SCHEDULE"}
                </p>
                <h2
                  className={`${
                    lang === "km" ? "khmer-display text-2xl sm:text-3xl" : "font-serif-en text-3xl sm:text-4xl font-semibold"
                  } gold-foil mt-1`}
                >
                  {lang === "km" ? "កម្មវិធីពិធីមង្គលការ" : "Wedding Programme"}
                </h2>
              </div>

              {config.programme.length > 1 && (
                <div className="flex flex-wrap justify-center gap-2.5 mb-8">
                  {config.programme.map((day, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveDay(idx)}
                      className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                        activeDay === idx
                          ? "bg-gradient-to-r from-[#bd903c] via-[#f0d794] to-[#bd903c] text-[#141a0d] border-[#f3dfa6] shadow-md"
                          : "bg-[#1c2411]/80 text-[#e6d8b0] border-[#cfa552]/35 hover:border-[#cfa552]"
                      }`}
                    >
                      {lang === "km" ? day.km : day.en}
                    </button>
                  ))}
                </div>
              )}

              {config.programme[activeDay] && (
                <motion.div
                  key={activeDay}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="rounded-2xl sm:rounded-3xl border p-5 sm:p-9 backdrop-blur-md shadow-2xl"
                  style={{
                    borderColor: `${palette.accent}40`,
                    backgroundColor: `${palette.bgCard}d9`,
                  }}
                >
                  <h3 className="text-center font-khmer-serif text-sm sm:text-lg font-semibold text-[#f3dfa6] pb-5 mb-5 border-b border-[#cfa552]/25">
                    {lang === "km" ? config.programme[activeDay].km : config.programme[activeDay].en}
                  </h3>

                  <div className="space-y-3.5">
                    {config.programme[activeDay].rows.map((row, rIdx) => (
                      <div
                        key={rIdx}
                        className={`flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-6 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border transition-all ${
                          row.main
                            ? "bg-gradient-to-r from-[#cfa552]/20 via-[#cfa552]/10 to-transparent border-[#cfa552]/55"
                            : "bg-[#11160a]/60 border-[#cfa552]/20"
                        }`}
                      >
                        <div className="flex items-center gap-2 sm:w-40 shrink-0">
                          <Clock className="w-3.5 h-3.5 text-[#cfa552]" />
                          <span className="font-serif-en text-lg font-bold text-[#f3dfa6]">{row.t}</span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#242d15] text-[#e6c879] border border-[#cfa552]/30">
                            {lang === "km" ? row.pkm : row.pen}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="khmer-body text-sm sm:text-base font-medium text-[#faf6ec] break-words">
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

        {/* =========================================================
            4. PRE-WEDDING PHOTO GALLERY (Lazy-Loaded)
           ========================================================= */}
        {themeSettings.showGallery && (
          <section id="gallery" className="relative py-16 sm:py-20 px-3.5 sm:px-6" style={{ backgroundColor: palette.bgSecondary }}>
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-10">
                <p className="text-[11px] sm:text-xs tracking-[0.22em] uppercase" style={{ color: palette.accent }}>
                  {lang === "km" ? "កម្រងរូបភាពអនុស្សាវរីយ៍" : "CAPTURED MOMENTS"}
                </p>
                <h2
                  className={`${
                    lang === "km" ? "khmer-display text-2xl sm:text-3xl" : "font-serif-en text-3xl sm:text-4xl font-semibold"
                  } gold-foil mt-1`}
                >
                  {lang === "km" ? "វិចិត្រសាលរូបភាព" : "Our Photo Gallery"}
                </h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                {gallery.map((src, idx) => (
                  <button
                    key={src + idx}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative aspect-[3/4] overflow-hidden rounded-xl sm:rounded-2xl border border-[#cfa552]/30 bg-[#1a2210] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3dfa6]"
                  >
                    <img
                      src={src}
                      alt={`Wedding portrait ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121609]/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                      <span className="p-2 rounded-full bg-[#141a0d]/85 border border-[#cfa552]/50 text-[#f3dfa6]">
                        <ZoomIn className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* =========================================================
            5. VENUE, DIRECTIONS, CALENDAR & CONTACTS
           ========================================================= */}
        {themeSettings.showVenueMap && (
          <section id="venue" className="relative py-16 sm:py-20 px-3.5 sm:px-6 paper-cream-bg text-[#222813]">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-9">
                <p className="text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[#8f6b24] font-semibold">
                  {lang === "km" ? "ទីតាំងប្រារព្ធពិធី" : "LOCATION & DIRECTIONS"}
                </p>
                <h2
                  className={`${
                    lang === "km" ? "khmer-display text-2xl sm:text-3xl" : "font-serif-en text-3xl sm:text-4xl font-semibold"
                  } text-[#1d240f] mt-1`}
                >
                  {lang === "km" ? "ទីតាំងកម្មវិធី និងទំនាក់ទំនង" : "Venue & Map"}
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                <div className="relative rounded-2xl sm:rounded-3xl border border-[#b88f3d]/55 bg-[#fbf7ee] p-6 sm:p-9 shadow-lg flex flex-col justify-between">
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-[#1d240f] text-[#f3dfa6] flex items-center justify-center mb-4">
                      <MapPin className="w-5 h-5 text-[#cfa552]" />
                    </div>
                    <h3 className="font-khmer-serif text-lg sm:text-2xl font-bold text-[#1d240f]">
                      {lang === "km" ? config.venue.name.km : config.venue.name.en}
                    </h3>
                    <p className="mt-2.5 khmer-body text-sm sm:text-base text-[#424a26]">
                      {lang === "km" ? config.venue.address.km : config.venue.address.en}
                    </p>
                    {config.venue.note && (lang === "km" ? config.venue.note.km : config.venue.note.en) && (
                      <p className="mt-3 text-xs sm:text-sm text-[#765c23] bg-[#f3ead6] px-4 py-2.5 rounded-xl border border-[#cfa552]/35">
                        {lang === "km" ? config.venue.note.km : config.venue.note.en}
                      </p>
                    )}

                    {config.contacts && config.contacts.length > 0 && (
                      <div className="mt-6 pt-5 border-t border-[#d8c89e]">
                        <p className="text-[11px] uppercase tracking-wider text-[#8a6a26] font-semibold mb-3">
                          {lang === "km" ? "លេខទូរស័ព្ទទំនាក់ទំនង" : "CONTACT NUMBERS"}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {config.contacts.map((c, idx) => (
                            <a
                              key={idx}
                              href={`tel:${c.tel}`}
                              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1d240f] hover:bg-[#2a3416] text-[#f3dfa6] text-xs sm:text-sm font-medium transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#cfa552]" />
                              <span>{c.label}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                    <a
                      href={config.venue.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#b58732] via-[#dbb25d] to-[#b58732] text-[#141a0d] font-bold text-xs sm:text-sm shadow-md hover:brightness-105 transition-all"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>{lang === "km" ? "បើកផែនទី Google Maps" : "Open Google Maps"}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={handleDownloadCalendar}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1d240f] hover:bg-[#2a3416] text-[#f3dfa6] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-[#cfa552]" />
                      <span>{lang === "km" ? "ដាក់ប្រតិទិន" : "Save Date"}</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-[#b88f3d]/50 shadow-lg min-h-[300px] bg-[#e9e0ca]">
                  <iframe
                    title="Wedding Venue Map"
                    src={`https://maps.google.com/maps?q=${config.venue.lat},${config.venue.lng}&z=15&output=embed`}
                    className="w-full h-full min-h-[300px] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* =========================================================
            6. DIGITAL GIFT / BLESSING (KHQR & ABA)
           ========================================================= */}
        {themeSettings.showGift && config.gift?.enabled && config.gift.accounts?.length > 0 && (
          <section id="gift" className="relative py-16 sm:py-20 px-3.5 sm:px-6" style={{ backgroundColor: palette.bgPrimary }}>
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-9">
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#1e2612] border border-[#cfa552]/45 text-[#cfa552] mb-3">
                  <Gift className="w-5 h-5" />
                </div>
                <p className="text-[11px] sm:text-xs tracking-[0.22em] uppercase" style={{ color: palette.accent }}>
                  {lang === "km" ? "ចងដៃឌីជីថល" : "WEDDING GIFT & BLESSING"}
                </p>
                <h2
                  className={`${
                    lang === "km" ? "khmer-display text-2xl sm:text-3xl" : "font-serif-en text-3xl sm:text-4xl font-semibold"
                  } gold-foil mt-1`}
                >
                  {lang === "km" ? "ចងដៃតាមរយៈ KHQR" : "Send a Digital Blessing"}
                </h2>
                <p className="mt-2.5 khmer-body text-xs sm:text-sm text-[#c7be98] max-w-xl mx-auto">
                  {lang === "km"
                    ? "វត្តមានរបស់លោកអ្នកគឺជាកិត្តិយសដ៏ខ្ពង់ខ្ពស់បំផុត។ ប្រសិនបើលោកអ្នកមិនអាចអញ្ជើញចូលរួមផ្ទាល់ លោកអ្នកអាចចងដៃតាមរយៈ QR ខាងក្រោម។"
                    : "Your presence is the greatest gift. For loved ones unable to attend in person, digital blessings may be sent below."}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl mx-auto">
                {config.gift.accounts.map((acc, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl sm:rounded-3xl border border-[#cfa552]/40 bg-[#1a2210]/90 p-5 sm:p-6 text-center shadow-2xl flex flex-col items-center"
                  >
                    <span className="px-3 py-1 rounded-full bg-[#cfa552]/15 border border-[#cfa552]/40 text-[#f3dfa6] text-xs font-bold tracking-wider mb-2.5">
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
                      className="group relative w-44 h-44 sm:w-48 sm:h-48 rounded-2xl overflow-hidden bg-white p-2 border-2 border-[#cfa552]/60 shadow-lg cursor-pointer"
                    >
                      <img src={acc.qr} alt={acc.bank} loading="lazy" className="w-full h-full object-contain" />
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
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#242e15] hover:bg-[#313e1c] border border-[#cfa552]/35 text-xs text-[#f3dfa6] transition-colors cursor-pointer"
                        >
                          {copiedKey === `acc-${idx}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-[#cfa552]" />
                          )}
                          <span>{acc.accountNumber}</span>
                        </button>
                      )}
                      <a
                        href={acc.qr}
                        download={`${acc.bank.toLowerCase().replace(/\s+/g, "-")}-qr.webp`}
                        className="p-2 rounded-xl bg-[#242e15] hover:bg-[#313e1c] border border-[#cfa552]/35 text-[#cfa552] transition-colors"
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

        {/* =========================================================
            7. INTERACTIVE RSVP & WEDDING WISHES WALL
           ========================================================= */}
        {themeSettings.showRsvp && (
          <section id="rsvp" className="relative py-16 sm:py-20 px-3.5 sm:px-6" style={{ backgroundColor: palette.bgSecondary }}>
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-9">
                <p className="text-[11px] sm:text-xs tracking-[0.22em] uppercase" style={{ color: palette.accent }}>
                  {lang === "km" ? "បញ្ជាក់ការចូលរួម និងជូនពរ" : "RSVP & BLESSINGS"}
                </p>
                <h2
                  className={`${
                    lang === "km" ? "khmer-display text-2xl sm:text-3xl" : "font-serif-en text-3xl sm:text-4xl font-semibold"
                  } gold-foil mt-1`}
                >
                  {lang === "km" ? "ផ្ញើពាក្យជូនពរ និងឆ្លើយតប" : "Confirm & Send Wishes"}
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <form
                  onSubmit={handleRsvpSubmit}
                  noValidate
                  className="lg:col-span-3 rounded-2xl sm:rounded-3xl border border-[#cfa552]/40 bg-[#19200e] p-5 sm:p-8 shadow-2xl space-y-5"
                >
                  {rsvpFeedback && (
                    <div
                      role={rsvpFeedback.ok ? "status" : "alert"}
                      className={`rounded-xl border px-4 py-3 text-xs font-medium ${
                        rsvpFeedback.ok
                          ? "bg-emerald-950/60 border-emerald-500/45 text-emerald-200"
                          : "bg-rose-950/60 border-rose-500/45 text-rose-200"
                      }`}
                    >
                      {rsvpFeedback.text}
                    </div>
                  )}
                  <div>
                    <label htmlFor="rsvp-guest-name" className="block text-xs font-medium text-[#d6cca8] mb-1.5">
                      {lang === "km" ? "ឈ្មោះភ្ញៀវកិត្តិយស *" : "Your Name *"}
                    </label>
                    <input
                      id="rsvp-guest-name"
                      type="text"
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder={lang === "km" ? "ឧ. លោក សុខ ដារ៉ា និងភរិយា" : "e.g. Mr. Sok Dara & Spouse"}
                      className="w-full px-4 py-3 rounded-xl bg-[#101509] border border-[#cfa552]/35 text-sm text-white placeholder-[#7c845b] focus:outline-none focus:border-[#cfa552]"
                      required
                    />
                  </div>

                  <div>
                    <p className="block text-xs font-medium text-[#d6cca8] mb-2">
                      {lang === "km" ? "តើលោកអ្នកនឹងអញ្ជើញចូលរួមដែរឬទេ?" : "Will you attend?"}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRsvpAttending("yes")}
                        className={`py-3 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                          rsvpAttending === "yes"
                            ? "bg-[#cfa552] text-[#141a0d] border-[#f3dfa6]"
                            : "bg-[#101509] text-[#d6cca8] border-[#cfa552]/30 hover:border-[#cfa552]/60"
                        }`}
                      >
                        ✓ {lang === "km" ? "ចូលរួម" : "Accepts"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpAttending("no")}
                        className={`py-3 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                          rsvpAttending === "no"
                            ? "bg-rose-500/80 text-white border-rose-300"
                            : "bg-[#101509] text-[#d6cca8] border-[#cfa552]/30 hover:border-[#cfa552]/60"
                        }`}
                      >
                        ✕ {lang === "km" ? "មិនអាចចូលរួម" : "Declines"}
                      </button>
                    </div>
                  </div>

                  {rsvpAttending === "yes" && (
                    <div>
                      <p className="block text-xs font-medium text-[#d6cca8] mb-1.5">
                        {lang === "km" ? "ចំនួនភ្ញៀវចូលរួម" : "Number of Guests"}
                      </p>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setRsvpCount(num)}
                            className={`w-10 h-10 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                              rsvpCount === num
                                ? "bg-[#cfa552] text-[#141a0d] border-[#f3dfa6]"
                                : "bg-[#101509] text-[#d6cca8] border-[#cfa552]/30 hover:border-[#cfa552]"
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="rsvp-wish" className="block text-xs font-medium text-[#d6cca8] mb-1.5">
                      {lang === "km" ? "ពាក្យជូនពរគូស្វាមីភរិយាថ្មី" : "Wedding Wishes & Blessings"}
                    </label>
                    <textarea
                      id="rsvp-wish"
                      rows={3}
                      value={rsvpWish}
                      onChange={(e) => setRsvpWish(e.target.value)}
                      placeholder={
                        lang === "km"
                          ? "សូមជូនពរគូស្វាមីភរិយាថ្មីជួបតែសេចក្តីសុខ សុភមង្គល..."
                          : "Write your warm wishes for the bride & groom..."
                      }
                      className="w-full px-4 py-3 rounded-xl bg-[#101509] border border-[#cfa552]/35 text-sm text-white placeholder-[#7c845b] focus:outline-none focus:border-[#cfa552]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={rsvpSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#bd903c] via-[#f0d794] to-[#bd903c] text-[#141a0d] font-bold text-sm shadow-lg hover:brightness-105 transition-all cursor-pointer disabled:opacity-60"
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
                <div className="lg:col-span-2 rounded-2xl sm:rounded-3xl border border-[#cfa552]/30 bg-[#161d0c] p-5 sm:p-6 flex flex-col max-h-[500px]">
                  <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-[#cfa552]/20">
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-[#cfa552]" />
                      <h3 className="text-sm font-bold text-[#f3dfa6]">
                        {lang === "km" ? "ពាក្យជូនពរពីភ្ញៀវ" : "Guest Wishes"}
                      </h3>
                    </div>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#242e15] text-[#cfa552]">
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
                          className="rounded-xl bg-[#101509]/85 border border-[#cfa552]/20 p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-bold text-[#f3dfa6] break-words">{item.guestName}</span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${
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
                            <p className="khmer-body text-xs text-[#d6cca8] break-words">{item.wish}</p>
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

        {/* =========================================================
            8. THANK YOU FOOTER
           ========================================================= */}
        <footer
          className="relative py-14 sm:py-16 px-4 border-t border-[#cfa552]/25 text-center"
          style={{ backgroundColor: palette.bgPrimary }}
        >
          <div className="max-w-xl mx-auto">
            <div className="flex justify-center mb-2.5">
              <LotusCrest className="w-14 h-9" accent={palette.accent} accentLight={palette.accentLight} />
            </div>
            <h2
              className={`${
                lang === "km" ? "khmer-display text-xl sm:text-3xl" : "font-serif-en text-3xl sm:text-4xl font-semibold"
              } gold-foil`}
            >
              {lang === "km"
                ? `${config.couple.groom.km} & ${config.couple.bride.km}`
                : `${config.couple.groom.en} & ${config.couple.bride.en}`}
            </h2>
            <p className="mt-2.5 khmer-body text-xs sm:text-sm text-[#c7be98]">
              {lang === "km"
                ? "សូមថ្លែងអំណរគុណយ៉ាងជ្រាលជ្រៅចំពោះវត្តមានដ៏ឧត្តុង្គឧត្តម និងពាក្យជូនពរដ៏ប្រសើររបស់ភ្ញៀវកិត្តិយសទាំងអស់។"
                : "Thank you from the bottom of our hearts for celebrating this special milestone with us."}
            </p>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1e2612] hover:bg-[#2a3418] border border-[#cfa552]/45 text-xs font-semibold text-[#f3dfa6] transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-[#cfa552]" />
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
              className="relative max-w-sm w-full rounded-3xl border border-[#cfa552]/60 bg-[#1a2210] p-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setZoomedQr(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="text-sm font-bold text-[#f3dfa6] mb-1">{zoomedQr.title}</h3>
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
