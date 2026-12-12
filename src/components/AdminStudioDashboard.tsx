"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Palette,
  Heart,
  Users,
  Calendar,
  MapPin,
  Clock,
  Gift,
  Link2,
  MessageSquareHeart,
  Save,
  Eye,
  Plus,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  Share2,
  Send,
  Smartphone,
  Monitor,
  X,
  Sparkles,
  CheckCircle2,
  Phone,
  Image as ImageIcon,
  Menu,
  ChevronRight,
  Search,
  UserPlus,
  Download,
  Crown,
  SlidersHorizontal,
  Upload,
  RotateCcw,
  Type,
  Layers,
  Wifi,
  BatteryCharging,
  Signal,
  ShieldCheck,
  LogOut,
  KeyRound,
  Lock,
  Activity,
} from "lucide-react";
import defaultWeddingData from "@/config/wedding-data.json";
import defaultWeddings from "@/config/weddings.json";
import defaultGuests from "@/config/guests.json";
import { THEME_PRESETS, DEFAULT_THEME_SETTINGS, resolveTheme } from "@/config/themes";
import WeddingInvitationView from "@/components/WeddingInvitationView";
import type {
  WeddingData,
  WeddingRecord,
  GuestRecord,
  RsvpRecord,
  ThemePresetId,
  FontStyleId,
  ThemeSettings,
} from "@/config/types";

const HERO_OPTIONS = [
  { label: "Royal Portrait", src: "/img/hero-1280.webp" },
  { label: "Golden Words", src: "/img/words-1280.webp" },
  { label: "Lotus Pond", src: "/img/pond-1280.webp" },
  { label: "Wooden Villa", src: "/img/cozy-1280.webp" },
  { label: "Editorial I", src: "/img/gallery/SMI_6621-1600.webp" },
  { label: "Editorial II", src: "/img/gallery/SMI_6807-1600.webp" },
];

const SALUTATIONS = [
  "ឯកឧត្តម",
  "លោកជំទាវ",
  "អ្នកឧកញ៉ា",
  "លោក",
  "លោកស្រី",
  "អ្នកនាង",
  "កញ្ញា",
  "បងប្រុស",
  "បងស្រី",
  "មិត្តភក្តិ",
];

const CATEGORY_MAP: Record<string, { labelKm: string; cls: string }> = {
  vip: { labelKm: "ភ្ញៀវ VIP", cls: "bg-amber-500/15 text-amber-300 border-amber-500/35" },
  groom: { labelKm: "ខាងកូនកំលោះ", cls: "bg-sky-500/15 text-sky-300 border-sky-500/35" },
  bride: { labelKm: "ខាងកូនក្រមុំ", cls: "bg-pink-500/15 text-pink-300 border-pink-500/35" },
  friend: { labelKm: "មិត្តភក្តិ", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35" },
  colleague: { labelKm: "សហការី", cls: "bg-purple-500/15 text-purple-300 border-purple-500/35" },
  other: { labelKm: "ទូទៅ", cls: "bg-neutral-500/15 text-neutral-300 border-neutral-500/35" },
};

type SectionKey =
  | "overview"
  | "design"
  | "couple"
  | "parents"
  | "date-venue"
  | "programme"
  | "gift"
  | "links"
  | "rsvps"
  | "security";

function RadialRing({
  percent,
  size = 64,
  stroke = 5,
  color = "#d9b15a",
  label,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  color?: string;
  label: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(217,177,90,0.14)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <span className="absolute text-[11px] font-bold text-[#f7e4a8]">{label}</span>
    </div>
  );
}

function LuxuryToggle({
  checked,
  onChange,
  title,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`w-full flex items-center justify-between gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
        checked
          ? "bg-[#171e0d] border-[#d9b15a]/40 shadow-[inset_0_1px_0_rgba(247,228,168,0.08)]"
          : "bg-[#0e1208] border-white/[0.06] opacity-75 hover:opacity-100"
      }`}
    >
      <div>
        <p className="text-xs sm:text-sm font-semibold text-[#faf6ed]">{title}</p>
        <p className="text-[11px] text-[#8d966a] mt-0.5">{description}</p>
      </div>
      <div
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          checked ? "bg-gradient-to-r from-[#c4963f] to-[#efd386]" : "bg-[#242b16]"
        }`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-[#0e1207] shadow-md transition-transform ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </div>
    </button>
  );
}

export default function AdminStudioDashboard() {
  const router = useRouter();
  const initialActive =
    (defaultWeddings as WeddingRecord[]).find((w) => w.active) ||
    (defaultWeddings as WeddingRecord[])[0];

  const [authUser, setAuthUser] = useState<{
    username: string;
    displayName: string;
    role: string;
    expiresAt?: string;
  } | null>(null);
  const [auditLog, setAuditLog] = useState<
    Array<{ id: string; event: string; username: string; ip: string; detail: string; timestamp: string }>
  >([]);
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [newUsernameInput, setNewUsernameInput] = useState("");
  const [pwdUpdating, setPwdUpdating] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [weddings, setWeddings] = useState<WeddingRecord[]>(defaultWeddings as WeddingRecord[]);
  const [selectedSlug, setSelectedSlug] = useState<string>(initialActive?.slug || "vibol-thida");
  const [config, setConfig] = useState<WeddingData>(
    (initialActive?.data || defaultWeddingData) as WeddingData
  );
  const [savedSnapshot, setSavedSnapshot] = useState<WeddingData>(
    (initialActive?.data || defaultWeddingData) as WeddingData
  );
  const [guests, setGuests] = useState<GuestRecord[]>(defaultGuests as GuestRecord[]);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);

  const [activeSection, setActiveSection] = useState<SectionKey>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileViewMode, setMobileViewMode] = useState<"edit" | "preview">("edit");
  const [showLivePhone, setShowLivePhone] = useState(true);
  const [phoneSkipGate, setPhoneSkipGate] = useState(false);
  const [previewGuest, setPreviewGuest] = useState("ឯកឧត្តម ជា សុខា និងលោកជំទាវ");

  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "unsaved" | "saving" | "error">("saved");
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [createError, setCreateError] = useState<string | null>(null);
  const [guestFormError, setGuestFormError] = useState<string | null>(null);
  const [rsvpFilter, setRsvpFilter] = useState<"all" | "attending" | "declined" | "no_reply">("all");
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => Promise<void> | void;
  } | null>(null);

  // Command Search Modal
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

  // Full Review Modal
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewDevice, setReviewDevice] = useState<"mobile" | "desktop">("mobile");

  // Guest Link Quick Dispatcher
  const [quickGuestName, setQuickGuestName] = useState("");
  const [quickGuestCategory, setQuickGuestCategory] = useState<GuestRecord["category"]>("vip");
  const [guestSearch, setGuestSearch] = useState("");

  // Create New Wedding Modal
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newGroomKm, setNewGroomKm] = useState("");
  const [newBrideKm, setNewBrideKm] = useState("");
  const [newGroomEn, setNewGroomEn] = useState("");
  const [newBrideEn, setNewBrideEn] = useState("");
  const [newSlugInput, setNewSlugInput] = useState("");

  const heroUploadRef = useRef<HTMLInputElement | null>(null);
  const coupleUploadRef = useRef<HTMLInputElement | null>(null);

  // Keyboard shortcut Ctrl+K for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Load live data
  useEffect(() => {
    fetch("/api/weddings")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setWeddings(data);
          const active = data.find((w: WeddingRecord) => w.active) || data[0];
          setSelectedSlug(active.slug);
          setConfig(active.data);
          setSavedSnapshot(active.data);
          setIsDirty(false);
        }
      })
      .catch(() => {});

    fetch("/api/guests")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setGuests(data);
      })
      .catch(() => {});

    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated && data.user) {
          setAuthUser(data.user);
          setNewUsernameInput(data.user.username);
          if (Array.isArray(data.auditLog)) setAuditLog(data.auditLog);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(`/api/rsvp?slug=${encodeURIComponent(selectedSlug)}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRsvps(data);
      })
      .catch(() => {});
  }, [selectedSlug]);

  const { settings: themeSettings, palette: activePalette } = useMemo(
    () => resolveTheme(config.theme),
    [config.theme]
  );

  const updateConfig = (next: WeddingData) => {
    setConfig(next);
    setIsDirty(true);
    setSaveStatus("unsaved");
  };

  const updateTheme = (patch: Partial<ThemeSettings>) => {
    updateConfig({
      ...config,
      theme: {
        ...DEFAULT_THEME_SETTINGS,
        ...(config.theme || {}),
        ...patch,
      },
    });
  };

  const handleImageUpload = async (
    file: File | undefined,
    field: "heroImage" | "coupleImage" | "giftQr",
    giftIdx?: number
  ) => {
    if (!file) return;
    setUploadError(null);
    setUploadingField(field + (giftIdx ?? ""));
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const result = await res.json();
      if (res.ok && result.success && result.url) {
        if (field === "heroImage") {
          updateConfig({ ...config, heroImage: result.url });
        } else if (field === "coupleImage") {
          updateConfig({ ...config, coupleImage: result.url });
        } else if (field === "giftQr" && giftIdx !== undefined) {
          const next = [...config.gift.accounts];
          next[giftIdx] = { ...next[giftIdx], qr: result.url };
          updateConfig({ ...config, gift: { ...config.gift, accounts: next } });
        }
        notify("បានបង្ហោះរូបភាពថ្មីជោគជ័យ! (Image uploaded)");
      } else {
        const errText = result.error || "បង្ហោះរូបភាពមិនបានជោគជ័យ (Invalid image file)";
        setUploadError(errText);
        notify(errText, false);
      }
    } catch {
      const errText = "មានបញ្ហាក្នុងការបង្ហោះរូបភាព (Upload request failed)";
      setUploadError(errText);
      notify(errText, false);
    } finally {
      setUploadingField(null);
    }
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const publicInviteUrl = `${origin}/invite/${selectedSlug}`;
  const quickGuestUrl = quickGuestName.trim()
    ? `${publicInviteUrl}?to=${encodeURIComponent(quickGuestName.trim())}`
    : publicInviteUrl;

  const notify = (text: string, ok = true) => {
    setToast({ ok, text });
    setTimeout(() => setToast(null), 3200);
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
    notify(msg || "បានចម្លងរួចរាល់! (Copied)");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const buildShareMessage = (guest?: string, url?: string) => {
    const targetUrl = url || publicInviteUrl;
    const guestLine = guest?.trim()
      ? `សូមគោរពអញ្ជើញ៖ ${guest.trim()}`
      : `សូមគោរពអញ្ជើញ ឯកឧត្តម លោកជំទាវ អ្នកឧកញ៉ា លោក លោកស្រី អ្នកនាងកញ្ញា`;
    return `🌸 សិរីសួស្តីអាពាហ៍ពិពាហ៍ 🌸\n\n${guestLine}\nចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយសក្នុងពិធីមង្គលការរវាង៖\n💍 ${config.couple.groom.km} & ${config.couple.bride.km}\n📍 ${config.venue.name.km}\n\nសូមចុចតំណភ្ជាប់ខាងក្រោមដើម្បីបើកធៀបការឌីជីថល៖\n👉 ${targetUrl}`;
  };

  const handleSelectWedding = (slug: string) => {
    setSelectedSlug(slug);
    const target = weddings.find((w) => w.slug === slug);
    if (target) {
      setConfig(target.data);
      setSavedSnapshot(target.data);
      setIsDirty(false);
      setSaveStatus("saved");
      setSaveError(null);
      setFieldErrors({});
    }
  };

  const handleSetActive = async () => {
    try {
      const res = await fetch("/api/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set_active", slug: selectedSlug }),
      });
      const result = await res.json();
      if (result.success && Array.isArray(result.weddings)) {
        setWeddings(result.weddings);
        notify("បានកំណត់ជាធៀបការចម្បង (Active Event)");
      }
    } catch {}
  };

  const handleDiscard = () => {
    setConfig(savedSnapshot);
    setIsDirty(false);
    setSaveStatus("saved");
    setSaveError(null);
    setFieldErrors({});
    notify("បានត្រឡប់ទៅទិន្នន័យដើមវិញ (Changes discarded)");
  };

  const validateBeforeSave = (): boolean => {
    const errs: Record<string, string> = {};
    if (!config.couple.groom.km.trim()) {
      errs.groomKm = "សូមបញ្ចូលឈ្មោះកូនកំលោះ (Groom Khmer name is required)";
    }
    if (!config.couple.bride.km.trim()) {
      errs.brideKm = "សូមបញ្ចូលឈ្មោះកូនក្រមុំ (Bride Khmer name is required)";
    }
    if (!config.venue.name.km.trim()) {
      errs.venueKm = "សូមបញ្ចូលឈ្មោះទីតាំងកម្មវិធី (Venue name is required)";
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      const firstErr = Object.values(errs)[0];
      setSaveError(firstErr);
      setSaveStatus("error");
      if (errs.groomKm || errs.brideKm) setActiveSection("couple");
      else if (errs.venueKm) setActiveSection("date-venue");
      notify(firstErr, false);
      return false;
    }
    setSaveError(null);
    return true;
  };

  const handleSave = async () => {
    if (!validateBeforeSave()) return;
    setIsSaving(true);
    setSaveStatus("saving");
    setSaveError(null);
    try {
      const res = await fetch("/api/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          slug: selectedSlug,
          title: `អាពាហ៍ពិពាហ៍ ${config.couple.groom.km.trim()} & ${config.couple.bride.km.trim()}`,
          data: config,
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        const msg = result?.error || `Save failed (HTTP ${res.status})`;
        setSaveError(msg);
        setSaveStatus("error");
        notify(msg, false);
        return;
      }

      if (Array.isArray(result.weddings)) {
        setWeddings(result.weddings);
      }

      const current = weddings.find((w) => w.slug === selectedSlug);
      if (current?.active) {
        const cfgRes = await fetch("/api/config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(config),
        });
        if (!cfgRes.ok) {
          setSaveError("បានរក្សាទុកក្នុងធៀបការ ប៉ុន្តែមិនអាច Sync ទៅ config ដើមបានទេ");
          setSaveStatus("error");
          notify("Sync active config failed", false);
          return;
        }
      }
      setSavedSnapshot(config);
      setIsDirty(false);
      setSaveStatus("saved");
      notify("បានរក្សាទុកការរចនា និងទិន្នន័យដោយជោគជ័យ! (Saved)");
    } catch {
      const msg = "មានបញ្ហាការតភ្ជាប់ — ទិន្នន័យត្រូវបានរក្សាទុកលើទម្រង់ សូមព្យាយាមរក្សាទុកម្តងទៀត (Save failed — form values preserved)";
      setSaveError(msg);
      setSaveStatus("error");
      notify(msg, false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteWedding = (slugToDelete: string, title: string) => {
    if (weddings.length <= 1) {
      notify("មិនអាចលុបធៀបការចុងក្រោយក្នុងប្រព័ន្ធបានទេ", false);
      return;
    }
    setConfirmDialog({
      title: "បញ្ជាក់ការលុបធៀបការ (Confirm Delete Event)",
      description: `តើលោកអ្នកពិតជាចង់លុប "${title}" (/invite/${slugToDelete}) មែនទេ? តំណភ្ជាប់នេះនឹងលែងដំណើរការទៀតហើយ។`,
      confirmLabel: "លុបធៀបការ (Delete)",
      onConfirm: async () => {
        try {
          const res = await fetch("/api/weddings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "delete", slug: slugToDelete }),
          });
          const result = await res.json();
          if (res.ok && result.success && Array.isArray(result.weddings)) {
            setWeddings(result.weddings);
            const nextActive = result.weddings.find((w: WeddingRecord) => w.active) || result.weddings[0];
            if (nextActive) {
              setSelectedSlug(nextActive.slug);
              setConfig(nextActive.data);
              setSavedSnapshot(nextActive.data);
              setIsDirty(false);
            }
            notify("បានលុបធៀបការដោយជោគជ័យ");
          } else {
            notify(result?.error || "មិនអាចលុបធៀបការបានទេ", false);
          }
        } catch {
          notify("មានបញ្ហាក្នុងការលុបធៀបការ", false);
        }
      },
    });
  };

  const handleCreateWeddingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    if (!newGroomKm.trim() || !newBrideKm.trim()) {
      setCreateError("សូមបញ្ចូលឈ្មោះកូនកំលោះ និងកូនក្រមុំទាំងពីរ (Both Khmer names are required)");
      return;
    }
    const rawSlug =
      newSlugInput.trim() ||
      `${newGroomEn || "groom"}-${newBrideEn || "bride"}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      `wedding-${Date.now().toString().slice(-4)}`;

    const newData: WeddingData = {
      ...JSON.parse(JSON.stringify(defaultWeddingData)),
      couple: {
        groom: {
          km: newGroomKm.trim(),
          en: newGroomEn.trim() || newGroomKm.trim(),
          initialKm: newGroomKm.trim().charAt(0) || "ក",
          initialEn: (newGroomEn.trim().charAt(0) || "G").toUpperCase(),
        },
        bride: {
          km: newBrideKm.trim(),
          en: newBrideEn.trim() || newBrideKm.trim(),
          initialKm: newBrideKm.trim().charAt(0) || "ស",
          initialEn: (newBrideEn.trim().charAt(0) || "B").toUpperCase(),
        },
      },
      theme: { ...DEFAULT_THEME_SETTINGS },
    };

    try {
      const res = await fetch("/api/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          slug: rawSlug,
          setActive: true,
          wedding: {
            title: `អាពាហ៍ពិពាហ៍ ${newGroomKm.trim()} & ${newBrideKm.trim()}`,
            data: newData,
          },
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setWeddings(result.weddings);
        setSelectedSlug(result.wedding.slug);
        setConfig(newData);
        setSavedSnapshot(newData);
        setIsDirty(false);
        setNewModalOpen(false);
        setCreateError(null);
        setNewGroomKm("");
        setNewBrideKm("");
        setNewGroomEn("");
        setNewBrideEn("");
        setNewSlugInput("");
        notify(`បានបង្កើតធៀបការថ្មី៖ /invite/${result.wedding.slug}`);
      } else {
        setCreateError(result?.error || "មិនអាចបង្កើតធៀបការថ្មីបានទេ");
      }
    } catch {
      setCreateError("មានបញ្ហាការតភ្ជាប់ — សូមព្យាយាមម្តងទៀត");
    }
  };

  const persistGuests = async (updated: GuestRecord[]): Promise<boolean> => {
    const previous = guests;
    setGuests(updated);
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        setGuests(previous);
        notify(result?.error || "មិនអាចរក្សាទុកបញ្ជីភ្ញៀវបានទេ", false);
        return false;
      }
      return true;
    } catch {
      setGuests(previous);
      notify("មានបញ្ហាការតភ្ជាប់ — មិនអាចរក្សាទុកបញ្ជីភ្ញៀវបានទេ", false);
      return false;
    }
  };

  const handleSaveQuickGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuestFormError(null);
    if (!quickGuestName.trim()) {
      setGuestFormError("សូមបញ្ចូលឈ្មោះភ្ញៀវជាមុនសិន (Guest name is required)");
      return;
    }
    const newGuest: GuestRecord = {
      id: "g-" + Date.now(),
      weddingSlug: selectedSlug,
      name: quickGuestName.trim(),
      category: quickGuestCategory,
      sent: false,
      createdAt: new Date().toISOString(),
    };
    const ok = await persistGuests([newGuest, ...guests]);
    if (ok) {
      setPreviewGuest(quickGuestName.trim());
      setQuickGuestName("");
      notify("បានបន្ថែមឈ្មោះភ្ញៀវ និងបង្កើត Link ផ្ទាល់ខ្លួន!");
    }
  };

  const toggleGuestSent = (id: string) => {
    persistGuests(guests.map((g) => (g.id === id ? { ...g, sent: !g.sent } : g)));
  };

  const deleteGuest = (guest: GuestRecord) => {
    setConfirmDialog({
      title: "បញ្ជាក់ការលុបឈ្មោះភ្ញៀវ (Confirm Delete Guest)",
      description: `តើលោកអ្នកពិតជាចង់លុប "${guest.name}" ចេញពីបញ្ជីភ្ញៀវមែនទេ?`,
      confirmLabel: "លុបភ្ញៀវ (Delete)",
      onConfirm: async () => {
        const ok = await persistGuests(guests.filter((g) => g.id !== guest.id));
        if (ok) notify("បានលុបឈ្មោះភ្ញៀវ");
      },
    });
  };

  const handleDeleteRsvp = (rsvp: RsvpRecord) => {
    setConfirmDialog({
      title: "បញ្ជាក់ការលុបការឆ្លើយតប RSVP (Confirm Delete RSVP)",
      description: `តើលោកអ្នកពិតជាចង់លុបការឆ្លើយតប និងពាក្យជូនពររបស់ "${rsvp.guestName}" មែនទេ?`,
      confirmLabel: "លុប RSVP (Delete)",
      onConfirm: async () => {
        try {
          const res = await fetch("/api/rsvp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "delete", id: rsvp.id }),
          });
          const result = await res.json();
          if (res.ok && result.success) {
            setRsvps((prev) => prev.filter((r) => r.id !== rsvp.id));
            notify("បានលុបទិន្នន័យ RSVP");
          } else {
            notify(result?.error || "មិនអាចលុប RSVP បានទេ", false);
          }
        } catch {
          notify("មានបញ្ហាក្នុងការលុប RSVP", false);
        }
      },
    });
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    router.push("/login");
    router.refresh();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdFeedback(null);
    if (newPwd !== confirmPwd) {
      setPwdFeedback({ ok: false, text: "ពាក្យសម្ងាត់ថ្មីទាំងពីរមិនដូចគ្នាទេ (Passwords do not match)" });
      return;
    }
    setPwdUpdating(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: currentPwd,
          newPassword: newPwd,
          newUsername: newUsernameInput.trim(),
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setPwdFeedback({ ok: true, text: result.message || "បានប្តូរពាក្យសម្ងាត់ជោគជ័យ!" });
        setCurrentPwd("");
        setNewPwd("");
        setConfirmPwd("");
        if (result.user) setAuthUser(result.user);
        // Refresh audit log
        fetch("/api/auth/me")
          .then((r) => r.json())
          .then((d) => {
            if (Array.isArray(d?.auditLog)) setAuditLog(d.auditLog);
          })
          .catch(() => {});
      } else {
        setPwdFeedback({ ok: false, text: result.error || "បរាជ័យក្នុងការប្តូរពាក្យសម្ងាត់" });
      }
    } catch {
      setPwdFeedback({ ok: false, text: "មានបញ្ហាការតភ្ជាប់" });
    } finally {
      setPwdUpdating(false);
    }
  };

  const passwordStrengthScore = useMemo(() => {
    let score = 0;
    if (newPwd.length >= 8) score++;
    if (/[A-Z]/.test(newPwd) && /[a-z]/.test(newPwd)) score++;
    if (/[0-9]/.test(newPwd)) score++;
    if (/[^A-Za-z0-9]/.test(newPwd)) score++;
    return score;
  }, [newPwd]);

  // Metrics & Readiness Score (strictly scoped to selected wedding slug)
  const eventGuests = useMemo(
    () => guests.filter((g) => g.weddingSlug === selectedSlug),
    [guests, selectedSlug]
  );

  // Lookup map from normalized guest name -> latest RSVP for this wedding
  const rsvpByGuestName = useMemo(() => {
    const map = new Map<string, RsvpRecord>();
    for (const r of rsvps) {
      const key = r.guestName.trim().toLowerCase();
      if (!map.has(key)) map.set(key, r);
    }
    return map;
  }, [rsvps]);

  const getGuestRsvpStatus = (guestName: string): { status: "attending" | "declined" | "no_reply"; record?: RsvpRecord } => {
    const rec = rsvpByGuestName.get(guestName.trim().toLowerCase());
    if (!rec) return { status: "no_reply" };
    return { status: rec.attending === "no" ? "declined" : "attending", record: rec };
  };

  const filteredGuests = useMemo(() => {
    return eventGuests.filter((g) => {
      if (guestSearch.trim() && !g.name.toLowerCase().includes(guestSearch.trim().toLowerCase())) {
        return false;
      }
      if (rsvpFilter !== "all") {
        const { status } = getGuestRsvpStatus(g.name);
        if (status !== rsvpFilter) return false;
      }
      return true;
    });
  }, [eventGuests, guestSearch, rsvpFilter, rsvpByGuestName]);

  const metrics = useMemo(() => {
    const totalGuests = eventGuests.length;
    const sentGuests = eventGuests.filter((g) => g.sent).length;
    const sentPct = totalGuests > 0 ? Math.round((sentGuests / totalGuests) * 100) : 0;

    const attendingList = rsvps.filter((r) => r.attending === "yes");
    const declinedList = rsvps.filter((r) => r.attending === "no");
    const confirmedSeats = attendingList.reduce((acc, r) => acc + (r.guestsCount || 0), 0);

    let guestAttending = 0;
    let guestDeclined = 0;
    let guestNoReply = 0;
    for (const g of eventGuests) {
      const rec = rsvpByGuestName.get(g.name.trim().toLowerCase());
      if (!rec) guestNoReply++;
      else if (rec.attending === "no") guestDeclined++;
      else guestAttending++;
    }

    const diffMs = new Date(config.date).getTime() - Date.now();
    const daysLeft = isNaN(diffMs) ? 0 : Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    const checklist = [
      { label: "ឈ្មោះគូស្វាមីភរិយា", done: Boolean(config.couple.groom.km && config.couple.bride.km), target: "couple" as SectionKey },
      { label: "ទីតាំង & Google Map", done: Boolean(config.venue.name.km && config.venue.mapsUrl), target: "date-venue" as SectionKey },
      { label: "កម្មវិធី ២ថ្ងៃ", done: config.programme.length > 0, target: "programme" as SectionKey },
      { label: "ចងដៃ KHQR / ABA", done: Boolean(config.gift?.accounts?.length), target: "gift" as SectionKey },
      { label: "បញ្ជី Link ភ្ញៀវ", done: totalGuests > 0, target: "links" as SectionKey },
    ];
    const readinessPct = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);

    return {
      totalGuests,
      sentGuests,
      sentPct,
      totalRsvps: rsvps.length,
      attendingCount: attendingList.length,
      declinedCount: declinedList.length,
      confirmedSeats,
      confirmedHeads: confirmedSeats,
      guestAttending,
      guestDeclined,
      guestNoReply,
      daysLeft,
      checklist,
      readinessPct,
    };
  }, [eventGuests, rsvps, rsvpByGuestName, config]);

  const currentWedding = weddings.find((w) => w.slug === selectedSlug);

  const navGroups: Array<{
    title: string;
    items: Array<{
      id: SectionKey;
      label: string;
      sub: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number | string;
    }>;
  }> = [
    {
      title: "EXECUTIVE SUITE",
      items: [
        { id: "overview", label: "ផ្ទាំងសង្ខេប", sub: "Executive Overview", icon: LayoutDashboard },
        { id: "design", label: "រចនា & កែពណ៌", sub: "Theme & Customizer", icon: Palette, badge: "NEW" },
      ],
    },
    {
      title: "CONTENT STUDIO",
      items: [
        { id: "couple", label: "គូស្វាមីភរិយា & រូបភាព", sub: "Couple & Photos", icon: Heart },
        { id: "parents", label: "មាតាបិតាទាំងសងខាង", sub: "Families", icon: Users },
        { id: "date-venue", label: "កាលបរិច្ឆេទ & ទីតាំង", sub: "Date, Map & Phone", icon: MapPin },
        { id: "programme", label: "កម្មវិធី ២ថ្ងៃ", sub: "2-Day Schedule", icon: Clock },
        { id: "gift", label: "ចងដៃ KHQR", sub: "Digital Blessing", icon: Gift },
      ],
    },
    {
      title: "GUEST DISPATCH",
      items: [
        { id: "links", label: "គ្រប់គ្រង Link ភ្ញៀវ", sub: "Personalized Links", icon: Link2, badge: metrics.totalGuests },
        { id: "rsvps", label: "ការឆ្លើយតប & ជូនពរ", sub: "RSVPs & Wishes", icon: MessageSquareHeart, badge: metrics.totalRsvps },
      ],
    },
    {
      title: "SYSTEM SECURITY",
      items: [
        { id: "security", label: "សុវត្ថិភាព & គណនី", sub: "Password & Audit Log", icon: ShieldCheck },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);
  const activeNavMeta = allNavItems.find((i) => i.id === activeSection);

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0a0d06]/95 border-r border-[#d9b15a]/15 backdrop-blur-2xl">
      {/* Brand Emblem */}
      <div className="px-5 py-5 border-b border-white/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f3da91] via-[#c7983e] to-[#6e4e15] p-[1px] shadow-[0_8px_28px_rgba(217,177,90,0.3)]">
            <div className="w-full h-full rounded-[11px] bg-[#12160a] flex items-center justify-center">
              <Crown className="w-5 h-5 text-[#f3da91]" />
            </div>
          </div>
          <div>
            <p className="font-moul text-xs text-[#f7e4a8] leading-tight">ធៀបការឌីជីថល</p>
            <p className="text-[9px] tracking-[0.22em] uppercase text-[#8f986c] mt-0.5 font-semibold">
              ROYAL STUDIO · PRO
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#9fa778] hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Active Event Switcher */}
      <div className="p-4 border-b border-white/[0.06]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-[0.16em] text-[#7e875e] font-semibold">
            ធៀបការកំពុងគ្រប់គ្រង
          </span>
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#d9b15a]/15 hover:bg-[#d9b15a]/25 text-[10px] font-bold text-[#f3da91] cursor-pointer transition-colors"
          >
            <Plus className="w-3 h-3" /> បង្កើតថ្មី
          </button>
        </div>
        <select
          value={selectedSlug}
          onChange={(e) => handleSelectWedding(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl bg-[#13180b] border border-[#d9b15a]/25 text-xs text-[#f7e4a8] font-medium focus:outline-none focus:border-[#d9b15a]"
        >
          {weddings.map((w) => (
            <option key={w.slug} value={w.slug} className="bg-[#12160a] text-[#faf6ed]">
              {w.title}
            </option>
          ))}
        </select>
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px]">
          <span className="font-mono text-[#7c845b] truncate">/invite/{selectedSlug}</span>
          <div className="flex items-center gap-1.5 shrink-0">
            {currentWedding?.active ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Live
              </span>
            ) : (
              <button
                type="button"
                onClick={handleSetActive}
                className="text-[#d9b15a] hover:underline cursor-pointer"
              >
                Set Active
              </button>
            )}
            {weddings.length > 1 && currentWedding && (
              <button
                type="button"
                onClick={() => handleDeleteWedding(currentWedding.slug, currentWedding.title)}
                className="p-1 rounded-md text-rose-400/80 hover:text-rose-200 hover:bg-rose-950/60 cursor-pointer"
                title="Delete Event"
                aria-label="Delete Event"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-2 text-[9px] tracking-[0.2em] font-bold text-[#666f4a]">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer group ${
                      active
                        ? "bg-gradient-to-r from-[#d9b15a]/20 via-[#d9b15a]/10 to-transparent border border-[#d9b15a]/40 text-[#f7e4a8] shadow-[inset_2px_0_0_#d9b15a,0_4px_20px_rgba(0,0,0,0.25)]"
                        : "border border-transparent text-[#adb58c] hover:bg-white/[0.03] hover:text-[#faf6ed]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-[#f3da91]" : "text-[#717a53] group-hover:text-[#d9b15a]"
                        }`}
                      />
                      <div className="truncate">
                        <span className="block text-xs font-semibold truncate">{item.label}</span>
                        <span className="block text-[10px] text-[#727a54] truncate">{item.sub}</span>
                      </div>
                    </div>
                    {item.badge !== undefined && (
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                          item.badge === "NEW"
                            ? "bg-gradient-to-r from-[#d9b15a] to-[#f4dc96] text-[#12160a]"
                            : active
                            ? "bg-[#d9b15a] text-[#12160a]"
                            : "bg-[#1a200f] text-[#adb58c]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sidebar Bottom Quick Actions */}
      <div className="p-4 border-t border-white/[0.06] space-y-2">
        <Link
          href={`/guests?slug=${encodeURIComponent(selectedSlug)}`}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#141a0b] hover:bg-[#1e2611] border border-white/[0.08] text-xs font-semibold text-[#f7e4a8] transition-colors"
        >
          <span className="flex items-center gap-2">
            <UserPlus className="w-3.5 h-3.5 text-[#d9b15a]" />
            Bulk Guest Hub
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#7c845b]" />
        </Link>

        <a
          href={`/invite/${selectedSlug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#141a0b] hover:bg-[#1e2611] border border-white/[0.1] text-[#faf6ed] text-xs font-semibold transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 text-[#d9b15a]" />
            <span>បើកធៀបការភ្ញៀវ</span>
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#7c845b]" />
        </a>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-rose-950/35 hover:bg-rose-950/60 border border-rose-500/25 text-xs font-semibold text-rose-200 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <LogOut className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="truncate">ចាកចេញ ({authUser?.username || "admin"})</span>
          </span>
          <Lock className="w-3 h-3 text-rose-400/70 shrink-0" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0c0f08] text-[#faf6ed] flex relative overflow-x-clip">
      {/* Hidden File Inputs for Photo Upload */}
      <input
        ref={heroUploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleImageUpload(e.target.files?.[0], "heroImage")}
      />
      <input
        ref={coupleUploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleImageUpload(e.target.files?.[0], "coupleImage")}
      />

      {/* Desktop Fixed Sidebar (slimmer 244px so 1280px 3-column studio has zero overlap) */}
      <aside className="hidden lg:block w-[244px] shrink-0 sticky top-0 h-screen z-30">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-black/80 backdrop-blur-sm flex"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="w-[276px] h-full"
              onClick={(e) => e.stopPropagation()}
            >
              {SidebarContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Quiet Studio Header — One Clear Gold Primary CTA (Save) + Live 4-State Save Pill */}
        <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#0e1209]/92 backdrop-blur-xl px-3.5 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-[#151b0d] border border-white/[0.1] text-[#faf6ed] cursor-pointer shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-moul text-sm sm:text-base text-[#faf6ed] truncate">
                    {activeNavMeta?.label || "ផ្ទាំងគ្រប់គ្រង"}
                  </h1>
                  {/* 4-State Live Save Status Indicator */}
                  <span
                    role="status"
                    aria-live="polite"
                    className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full border font-medium whitespace-nowrap ${
                      saveStatus === "saving"
                        ? "bg-amber-500/15 border-amber-400/35 text-amber-200"
                        : saveStatus === "unsaved"
                        ? "bg-amber-500/15 border-amber-400/40 text-amber-300"
                        : saveStatus === "error"
                        ? "bg-rose-500/15 border-rose-500/45 text-rose-200"
                        : "bg-emerald-500/12 border-emerald-500/30 text-emerald-300"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        saveStatus === "saving"
                          ? "bg-amber-300 animate-pulse"
                          : saveStatus === "unsaved"
                          ? "bg-amber-400"
                          : saveStatus === "error"
                          ? "bg-rose-400"
                          : "bg-emerald-400"
                      }`}
                    />
                    {saveStatus === "saving"
                      ? "Saving…"
                      : saveStatus === "unsaved"
                      ? "Unsaved changes"
                      : saveStatus === "error"
                      ? "Save failed"
                      : "Saved"}
                  </span>
                </div>
                <p className="text-[11px] text-[#8b946c] truncate">
                  {config.couple.groom.km} &amp; {config.couple.bride.km}
                </p>
              </div>
            </div>

            {/* Right Controls: Quiet secondary actions + ONE clear Gold Primary Action (Save) */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="hidden 2xl:inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#141a0c] hover:bg-[#1b2310] border border-white/[0.08] text-xs text-[#8f986c] hover:text-[#faf6ed] transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>ស្វែងរក...</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-[#a3ab7c] font-mono">
                  Ctrl K
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => copyText(publicInviteUrl, "header-copy", "បានចម្លងតំណភ្ជាប់ភ្ញៀវ! (Link copied)")}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-[#141a0c] hover:bg-[#1c2411] border border-white/[0.1] text-[#e8e3d1] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                title="Copy Guest Link"
              >
                {copiedKey === "header-copy" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#a8b087]" />
                )}
                <span className="hidden md:inline">{copiedKey === "header-copy" ? "Copied" : "Copy link"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowLivePhone((v) => !v)}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141a0c] hover:bg-[#1c2411] border border-white/[0.1] text-[#e8e3d1] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#a8b087]" />
                <span>{showLivePhone ? "Hide preview" : "Show preview"}</span>
              </button>

              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141a0c] hover:bg-[#1c2411] border border-white/[0.1] text-[#e8e3d1] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                title="Full Screen Preview"
              >
                <Eye className="w-3.5 h-3.5 text-[#a8b087]" />
                <span>Preview</span>
              </button>

              {/* ONE clear Gold Primary Action */}
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#bd903c] via-[#ebd08a] to-[#bd903c] text-[#141a0d] font-bold text-xs whitespace-nowrap shadow-[0_4px_16px_rgba(0,0,0,0.35)] hover:brightness-105 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5 shrink-0" />
                <span>{isSaving ? "កំពុងរក្សាទុក..." : "រក្សាទុក"}</span>
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Inline Bar: Save Status + Edit / Preview Segmented Switch */}
          <div className="xl:hidden mt-2.5 pt-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium truncate ${
                saveStatus === "saving"
                  ? "text-amber-200"
                  : saveStatus === "unsaved"
                  ? "text-amber-300"
                  : saveStatus === "error"
                  ? "text-rose-300"
                  : "text-emerald-300"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  saveStatus === "saving"
                    ? "bg-amber-300 animate-pulse"
                    : saveStatus === "unsaved"
                    ? "bg-amber-400"
                    : saveStatus === "error"
                    ? "bg-rose-400"
                    : "bg-emerald-400"
                }`}
              />
              {saveStatus === "saving"
                ? "Saving…"
                : saveStatus === "unsaved"
                ? "Unsaved changes"
                : saveStatus === "error"
                ? "Save failed"
                : "Saved"}
            </span>

            <div
              role="tablist"
              aria-label="Mobile studio mode"
              className="inline-flex items-center rounded-xl bg-[#0a0d06] border border-white/[0.1] p-0.5 shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileViewMode === "edit"}
                onClick={() => setMobileViewMode("edit")}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  mobileViewMode === "edit"
                    ? "bg-[#242d16] text-[#faf6ed]"
                    : "text-[#8b946c] hover:text-white"
                }`}
              >
                កែសម្រួល (Edit)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileViewMode === "preview"}
                onClick={() => setMobileViewMode("preview")}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  mobileViewMode === "preview"
                    ? "bg-[#242d16] text-[#faf6ed]"
                    : "text-[#8b946c] hover:text-white"
                }`}
              >
                ពិនិត្យ (Preview)
              </button>
            </div>
          </div>
        </header>

        {/* Main Studio Canvas + Zero-Overlap Side-by-Side Phone Preview (Desktop) / Inline Preview (Mobile) */}
        <div className="flex-1 px-3.5 sm:px-6 py-5 sm:py-6 pb-24">
          {saveError && (
            <div
              role="alert"
              className="max-w-[1440px] mx-auto mb-5 rounded-2xl border border-rose-500/45 bg-rose-950/60 px-4 py-3 text-xs font-medium text-rose-200 flex items-center justify-between gap-3"
            >
              <span>⚠ {saveError}</span>
              <button
                type="button"
                onClick={() => setSaveError(null)}
                className="p-1 rounded hover:bg-white/10 text-rose-200 cursor-pointer shrink-0"
                aria-label="Dismiss error"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Mobile Inline Preview Mode (< xl when mobileViewMode === "preview") */}
          {mobileViewMode === "preview" && (
            <div className="xl:hidden max-w-md mx-auto space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#faf6ed] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Live Phone Preview
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPhoneSkipGate((v) => !v)}
                    className="px-2.5 py-1 rounded-lg bg-[#161d0d] border border-white/[0.12] text-[11px] font-medium text-[#faf6ed] cursor-pointer"
                  >
                    {phoneSkipGate ? "មើលគម្រប (Cover)" : "មើលខាងក្នុង (Hero)"}
                  </button>
                  <a
                    href={`/invite/${selectedSlug}${previewGuest ? `?to=${encodeURIComponent(previewGuest)}` : ""}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#161d0d] border border-white/[0.12] text-[11px] font-medium text-[#d9b15a]"
                  >
                    <span>បើកផ្ទាំងពេញ</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="w-full h-[640px] rounded-[34px] p-2 bg-[#1b2211] border border-white/[0.14] shadow-2xl overflow-hidden">
                <div className="relative w-full h-full rounded-[26px] overflow-y-auto overflow-x-hidden bg-[#141a0d]">
                  <WeddingInvitationView
                    key={`mob-${selectedSlug}-${themeSettings.preset}-${phoneSkipGate ? "open" : "gate"}`}
                    initialConfig={config}
                    weddingSlug={selectedSlug}
                    previewGuestName={previewGuest}
                    skipGate={phoneSkipGate}
                    isEmbeddedPreview={true}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#14190d] border border-white/[0.08]">
                <span className="text-[11px] text-[#8b946c] shrink-0">ភ្ញៀវសាកល្បង៖</span>
                <input
                  type="text"
                  value={previewGuest}
                  onChange={(e) => setPreviewGuest(e.target.value)}
                  className="flex-1 bg-transparent text-xs text-[#faf6ed] focus:outline-none min-w-0"
                />
              </div>
            </div>
          )}

          <div
            className={`max-w-[1440px] mx-auto grid grid-cols-1 gap-6 items-start ${
              showLivePhone ? "xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_364px]" : ""
            } ${mobileViewMode === "preview" ? "hidden xl:grid" : ""}`}
          >
            <div className="min-w-0 space-y-6">
              {/* =========================================================
                  SECTION 1: EXECUTIVE OVERVIEW DASHBOARD
                 ========================================================= */}
              {activeSection === "overview" && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {/* Quiet Studio Hero Card */}
                  <div className="rounded-3xl border border-white/[0.08] bg-[#14190d] p-5 sm:p-6 shadow-lg">
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={config.coupleImage || config.heroImage || "/img/hero-1280.webp"}
                            alt=""
                            className="w-14 h-14 rounded-2xl object-cover border border-white/[0.12] hidden sm:block shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300 mb-1">
                              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                              Public Guest Link · គ្មានប៊ូតុង Admin
                            </span>
                            <h2 className="font-moul text-lg sm:text-xl text-[#f3dfa6] break-words">
                              {config.couple.groom.km} &amp; {config.couple.bride.km}
                            </h2>
                            <p className="text-xs text-[#959e74] mt-0.5 break-words">
                              {config.venue.name.km} · នៅសល់{" "}
                              <strong className="text-[#faf6ed]">{metrics.daysLeft} ថ្ងៃ</strong>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveSection("design")}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1c2312] hover:bg-[#252f17] border border-white/[0.1] text-xs font-medium text-[#faf6ed] cursor-pointer transition-colors"
                          >
                            <Palette className="w-3.5 h-3.5 text-[#cfa552]" />
                            <span>កែពណ៌ &amp; រចនា</span>
                          </button>
                          <a
                            href={`/invite/${selectedSlug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1c2312] hover:bg-[#252f17] border border-white/[0.1] text-xs font-medium text-[#faf6ed] transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-[#cfa552]" />
                            <span>បើកធៀបការ</span>
                          </a>
                        </div>
                      </div>

                      {/* Clean Guest URL Bar */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl bg-[#0c0f08] border border-white/[0.08]">
                        <div className="flex-1 flex items-center gap-2 px-3 py-1.5 min-w-0">
                          <Link2 className="w-4 h-4 text-[#8f986c] shrink-0" />
                          <span className="font-mono text-xs text-[#dfd5b6] truncate">{publicInviteUrl}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => copyText(publicInviteUrl, "hero-copy", "បានចម្លងតំណភ្ជាប់ភ្ញៀវ!")}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                              copiedKey === "hero-copy"
                                ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
                                : "bg-[#1d2412] hover:bg-[#273118] border-white/[0.12] text-[#faf6ed]"
                            }`}
                          >
                            {copiedKey === "hero-copy" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-[#cfa552]" />}
                            <span>{copiedKey === "hero-copy" ? "បានចម្លង!" : "Copy link"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              copyText(
                                buildShareMessage("", publicInviteUrl),
                                "hero-msg",
                                "បានចម្លងសារអញ្ជើញខ្មែរ + Link!"
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#181f0f] hover:bg-[#232d16] border border-white/[0.08] text-[#e8e3d1] text-xs font-medium cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5 text-[#8f986c]" />
                            <span>សារ + Link</span>
                          </button>
                          <a
                            href={`https://t.me/share/url?url=${encodeURIComponent(publicInviteUrl)}&text=${encodeURIComponent(buildShareMessage("", publicInviteUrl))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-200 text-xs font-medium"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Telegram</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4 Spacious Studio KPI Cards — Confirmed Seats Clearly Separated from Number of Replies */}
                  <div className={`grid grid-cols-1 sm:grid-cols-2 ${showLivePhone ? "2xl:grid-cols-4" : "lg:grid-cols-4"} gap-4`}>
                    <div className="rounded-2xl border border-white/[0.08] bg-[#14190d] p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[#959e74] font-medium">កៅអីបញ្ជាក់ (Confirmed Seats)</span>
                        <span className="w-8 h-8 rounded-lg bg-emerald-500/12 flex items-center justify-center text-emerald-300 shrink-0">
                          <Users className="w-4 h-4" />
                        </span>
                      </div>
                      <div className="mt-3">
                        <p className="font-serif-en text-3xl font-bold text-[#faf6ed]">{metrics.confirmedSeats}</p>
                        <p className="text-[11px] text-[#7c845b] mt-0.5">
                          ភ្ញៀវចូលរួមសរុប (Attending seats)
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-[#14190d] p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[#959e74] font-medium">ការឆ្លើយតប (Replies)</span>
                        <span className="w-8 h-8 rounded-lg bg-[#1e2613] flex items-center justify-center text-[#cfa552] shrink-0">
                          <MessageSquareHeart className="w-4 h-4" />
                        </span>
                      </div>
                      <div className="mt-3">
                        <p className="font-serif-en text-3xl font-bold text-[#faf6ed]">{metrics.totalRsvps}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="text-emerald-300 font-medium">✓ {metrics.attendingCount} ចូលរួម</span>
                          <span className="text-rose-300 font-medium">✕ {metrics.declinedCount} មិនចូលរួម</span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-[#14190d] p-5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-[#959e74] font-medium">មិនទាន់ឆ្លើយតប (No reply)</p>
                        <p className="font-serif-en text-3xl font-bold text-[#faf6ed] mt-1">{metrics.guestNoReply}</p>
                        <p className="text-[11px] text-[#7c845b] mt-0.5">
                          បានផ្ញើ {metrics.sentGuests}/{metrics.totalGuests} ភ្ញៀវ
                        </p>
                      </div>
                      <RadialRing percent={metrics.sentPct} size={56} stroke={4.5} color="#34d399" label={`${metrics.sentPct}%`} />
                    </div>

                    <div className="rounded-2xl border border-white/[0.08] bg-[#14190d] p-5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-[#959e74] font-medium">រាប់ថយក្រោយ (Countdown)</p>
                        <p className="font-serif-en text-3xl font-bold text-[#faf6ed] mt-1">{metrics.daysLeft}</p>
                        <p className="text-[11px] text-[#7c845b] mt-0.5">ថ្ងៃ · រួចរាល់ {metrics.readinessPct}%</p>
                      </div>
                      <RadialRing percent={metrics.readinessPct} size={56} stroke={4.5} color="#cfa552" label="✓" />
                    </div>
                  </div>

                  {/* Quick Theme Strip + Readiness Checklist Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Quick 1-Click Theme Switcher */}
                    <div className="lg:col-span-7 rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Palette className="w-4 h-4 text-[#d9b15a]" />
                          <h3 className="text-xs font-bold text-[#f7e4a8]">ប្តូរពណ៌ធៀបការរហ័ស (Instant Theme)</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSection("design")}
                          className="text-[11px] font-semibold text-[#d9b15a] hover:underline cursor-pointer"
                        >
                          បើក Design Studio →
                        </button>
                      </div>
                      <div className="grid grid-cols-5 gap-2.5">
                        {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((id) => {
                          const p = THEME_PRESETS[id];
                          const selected = themeSettings.preset === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => updateTheme({ preset: id })}
                              className={`group rounded-2xl p-2.5 border text-left transition-all cursor-pointer ${
                                selected
                                  ? "border-[#d9b15a] bg-[#1c2310] shadow-[0_0_20px_rgba(217,177,90,0.2)]"
                                  : "border-white/[0.07] bg-[#0c1006] hover:border-white/20"
                              }`}
                            >
                              <div className="flex items-center gap-1 mb-2">
                                {p.swatches.map((hex, i) => (
                                  <span
                                    key={i}
                                    className="w-4 h-4 rounded-full border border-white/20"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </div>
                              <p className="text-[10px] font-semibold text-[#e8d9a8] truncate">{p.nameEn.split(" ")[0]}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Readiness Checklist */}
                    <div className="lg:col-span-5 rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold text-[#f7e4a8]">ពិនិត្យភាពរួចរាល់ (Checklist)</h3>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-bold">
                          {metrics.readinessPct}%
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {metrics.checklist.map((item, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setActiveSection(item.target)}
                            className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#0c1006] hover:bg-[#171d0c] text-xs transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2 text-[#d6cca8]">
                              <CheckCircle2
                                className={`w-3.5 h-3.5 ${item.done ? "text-emerald-400" : "text-[#4a5235]"}`}
                              />
                              {item.label}
                            </span>
                            <ChevronRight className="w-3 h-3 text-[#666f4a]" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Quick Instant Personalized Guest Link Generator */}
                  <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-moul text-sm sm:text-base text-[#f7e4a8]">
                          បង្កើត Link អញ្ជើញភ្ញៀវរហ័ស (Instant Guest Link)
                        </h3>
                        <p className="text-xs text-[#838c62] mt-0.5">
                          វាយឈ្មោះភ្ញៀវ ដើម្បីបង្កើត Link ផ្ទាល់ខ្លួន និងពិនិត្យមើលលើទូរស័ព្ទភ្លាមៗ
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSection("links")}
                        className="text-xs font-semibold text-[#d9b15a] hover:text-[#f7e4a8] inline-flex items-center gap-1 cursor-pointer"
                      >
                        មើលបញ្ជីភ្ញៀវទាំងអស់ <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {SALUTATIONS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            const nextName = `${s} ${quickGuestName.replace(
                              /^(ឯកឧត្តម|លោកជំទាវ|អ្នកឧកញ៉ា|លោកស្រី|លោក|អ្នកនាង|កញ្ញា|បងប្រុស|បងស្រី|មិត្តភក្តិ)\s*/,
                              ""
                            )}`;
                            setQuickGuestName(nextName);
                            setPreviewGuest(nextName);
                          }}
                          className="px-2.5 py-1 rounded-full bg-[#0b0e06] hover:bg-[#202811] border border-white/[0.08] hover:border-[#d9b15a]/40 text-[11px] text-[#e6d7a8] transition-colors cursor-pointer"
                        >
                          + {s}
                        </button>
                      ))}
                    </div>

                    <form onSubmit={handleSaveQuickGuest} className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        value={quickGuestName}
                        onChange={(e) => {
                          setQuickGuestName(e.target.value);
                          if (e.target.value.trim()) setPreviewGuest(e.target.value.trim());
                        }}
                        placeholder="វាយឈ្មោះភ្ញៀវ (ឧ. ឯកឧត្តម ជា សុខា និងលោកជំទាវ)"
                        className="flex-1 px-4 py-3 rounded-xl bg-[#0a0d05] border border-white/[0.1] text-sm text-white placeholder-[#68714d] focus:outline-none focus:border-[#d9b15a]"
                      />
                      <select
                        value={quickGuestCategory}
                        onChange={(e) => setQuickGuestCategory(e.target.value as GuestRecord["category"])}
                        className="px-3.5 py-3 rounded-xl bg-[#0a0d05] border border-white/[0.1] text-xs text-[#f7e4a8]"
                      >
                        {Object.entries(CATEGORY_MAP).map(([k, v]) => (
                          <option key={k} value={k} className="bg-[#12160a]">
                            {v.labelKm}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-gradient-to-r from-[#c4963f] via-[#f4dc96] to-[#c4963f] text-[#12160a] font-bold text-xs cursor-pointer hover:brightness-105 shrink-0"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>រក្សាទុក &amp; បង្កើត</span>
                      </button>
                    </form>

                    {quickGuestName.trim() && (
                      <div className="rounded-2xl bg-[#0a0d05] border border-[#d9b15a]/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="font-mono text-[11px] text-[#f0dca0] truncate">{quickGuestUrl}</span>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => copyText(quickGuestUrl, "quick-copy", "បានចម្លង Link ភ្ញៀវ!")}
                            className="px-3 py-1.5 rounded-lg bg-[#d9b15a] text-[#12160a] text-[11px] font-bold cursor-pointer"
                          >
                            Copy Link
                          </button>
                          <a
                            href={`https://t.me/share/url?url=${encodeURIComponent(quickGuestUrl)}&text=${encodeURIComponent(buildShareMessage(quickGuestName, quickGuestUrl))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/35 text-sky-200 text-[11px] font-semibold"
                          >
                            Telegram
                          </a>
                          <a
                            href={`/invite/${selectedSlug}?to=${encodeURIComponent(quickGuestName.trim())}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 text-[11px] font-semibold"
                          >
                            ពិនិត្យផ្ទាល់
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* =========================================================
                  SECTION 2: CUSTOM DESIGN & THEME STUDIO (NEW!)
                 ========================================================= */}
              {activeSection === "design" && (
                <motion.div
                  key="design"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {/* 1. Luxury Theme Palette Selector */}
                  <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest uppercase text-[#d9b15a] mb-1">
                          <Palette className="w-3.5 h-3.5" /> COLOR PALETTE STUDIO
                        </div>
                        <h2 className="font-moul text-lg text-[#f7e4a8]">ជ្រើសរើសពណ៌ធៀបការប្រណិត (Luxury Themes)</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateTheme({ ...DEFAULT_THEME_SETTINGS })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1a210f] border border-white/[0.08] text-xs text-[#c7be98] hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> កំណត់ដើមវិញ
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((id) => {
                        const p = THEME_PRESETS[id];
                        const selected = themeSettings.preset === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => updateTheme({ preset: id, accentColor: undefined })}
                            className={`relative rounded-2xl p-4 border text-left transition-all cursor-pointer ${
                              selected
                                ? "border-[#d9b15a] bg-[#1c2410] shadow-[0_8px_32px_rgba(217,177,90,0.2)]"
                                : "border-white/[0.08] bg-[#0b0e06] hover:border-[#d9b15a]/40"
                            }`}
                          >
                            {selected && (
                              <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#d9b15a] text-[#12160a] flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                            {/* Mini Palette Preview Bar */}
                            <div
                              className="h-14 rounded-xl mb-3 p-3 flex items-end justify-between border border-white/10"
                              style={{
                                background: `linear-gradient(135deg, ${p.bgPrimary} 0%, ${p.bgCard} 100%)`,
                              }}
                            >
                              <span className="font-moul text-xs" style={{ color: p.accentLight }}>
                                សិរីសួស្តី
                              </span>
                              <div className="flex -space-x-1.5">
                                {p.swatches.map((hex, i) => (
                                  <span
                                    key={i}
                                    className="w-5 h-5 rounded-full border-2 border-[#0b0e06]"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-xs font-bold text-[#f7e4a8]">{p.nameKm}</p>
                            <p className="text-[11px] text-[#838c62] mt-0.5">{p.nameEn}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Typography Style Picker */}
                  <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-4">
                    <div className="flex items-center gap-2">
                      <Type className="w-4 h-4 text-[#d9b15a]" />
                      <h3 className="font-moul text-base text-[#f7e4a8]">រចនាប័ទ្មអក្សរ (Typography Style)</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {[
                        {
                          id: "royal-moul" as FontStyleId,
                          title: "អក្សរឆ្លាក់មូល (Royal Moul)",
                          sample: "សុខ វិបុល & ចាន់ ធីតា",
                          cls: "font-moul text-base",
                        },
                        {
                          id: "modern-serif" as FontStyleId,
                          title: "ទំនើបប្រណិត (Modern Serif)",
                          sample: "សុខ វិបុល & ចាន់ ធីតា",
                          cls: "font-khmer-serif font-bold text-lg",
                        },
                        {
                          id: "classic-script" as FontStyleId,
                          title: "បុរាណក្លាស៊ីក (Classic Script)",
                          sample: "Sok Vibol & Chan Thida",
                          cls: "font-script text-2xl",
                        },
                      ].map((f) => {
                        const selected = themeSettings.fontStyle === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => updateTheme({ fontStyle: f.id })}
                            className={`rounded-2xl p-4 border text-left transition-all cursor-pointer ${
                              selected
                                ? "border-[#d9b15a] bg-[#1b220f]"
                                : "border-white/[0.08] bg-[#0b0e06] hover:border-white/20"
                            }`}
                          >
                            <p className={`${f.cls} gold-foil mb-2`}>{f.sample}</p>
                            <p className="text-[11px] font-semibold text-[#c7be98]">{f.title}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Section Visibility & Interactive Feature Switches */}
                  <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-4">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#d9b15a]" />
                      <div>
                        <h3 className="font-moul text-base text-[#f7e4a8]">បើក/បិទ ផ្នែកនីមួយៗលើធៀបការ (Custom Modules)</h3>
                        <p className="text-xs text-[#838c62]">ជ្រើសរើសផ្នែកដែលលោកអ្នកចង់បង្ហាញជូនភ្ញៀវ</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <LuxuryToggle
                        checked={themeSettings.showEnvelopeGate}
                        onChange={(v) => updateTheme({ showEnvelopeGate: v })}
                        title="គម្របស្រោមសំបុត្ររាជវង្ស (Envelope Gate)"
                        description="បង្ហាញគម្របឈ្មោះភ្ញៀវ និងប៊ូតុងបើកធៀបការដំបូង"
                      />
                      <LuxuryToggle
                        checked={themeSettings.showCountdown}
                        onChange={(v) => updateTheme({ showCountdown: v })}
                        title="នាឡិការាប់ថយក្រោយ (Countdown Timer)"
                        description="បង្ហាញថ្ងៃ ម៉ោង នាទី វិនាទី ដល់ថ្ងៃមង្គលការ"
                      />
                      <LuxuryToggle
                        checked={themeSettings.showProgramme}
                        onChange={(v) => updateTheme({ showProgramme: v })}
                        title="កម្មវិធីសិរីមង្គល ២ថ្ងៃ (2-Day Schedule)"
                        description="បង្ហាញតារាងម៉ោងកម្មវិធីថ្ងៃទី១ និងថ្ងៃទី២"
                      />
                      <LuxuryToggle
                        checked={themeSettings.showGallery}
                        onChange={(v) => updateTheme({ showGallery: v })}
                        title="វិចិត្រសាលរូបភាព (Photo Gallery)"
                        description="បង្ហាញកម្រងរូបភាព Pre-Wedding និង Lightbox"
                      />
                      <LuxuryToggle
                        checked={themeSettings.showVenueMap}
                        onChange={(v) => updateTheme({ showVenueMap: v })}
                        title="ទីតាំង & ផែនទី Google Maps"
                        description="បង្ហាញផែនទីអាសយដ្ឋាន លេខទូរស័ព្ទ និងដាក់ប្រតិទិន"
                      />
                      <LuxuryToggle
                        checked={themeSettings.showGift}
                        onChange={(v) => updateTheme({ showGift: v })}
                        title="ចងដៃឌីជីថល KHQR / ABA"
                        description="បង្ហាញ QR Code សម្រាប់ភ្ញៀវផ្ញើចំណងដៃ"
                      />
                      <LuxuryToggle
                        checked={themeSettings.showRsvp}
                        onChange={(v) => updateTheme({ showRsvp: v })}
                        title="ទម្រង់បញ្ជាក់ការចូលរួម (RSVP & Wishes)"
                        description="អនុញ្ញាតឱ្យភ្ញៀវឆ្លើយតប និងសរសេរពាក្យជូនពរ"
                      />
                      <LuxuryToggle
                        checked={themeSettings.enableConfetti}
                        onChange={(v) => updateTheme({ enableConfetti: v })}
                        title="កាំជ្រួចមាសពេលបើកធៀប (Gold Confetti)"
                        description="បង្ហាញឥទ្ធិពលក្រដាសមាសអបអរសាទរពេលភ្ញៀវបើកធៀប"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* =========================================================
                  SECTION 3: COUPLE & PHOTOS (WITH REAL UPLOAD!)
                 ========================================================= */}
              {activeSection === "couple" && (
                <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-6">
                  <div>
                    <h2 className="font-moul text-lg text-[#f7e4a8]">ព័ត៌មានកូនកំលោះ កូនក្រមុំ និងរូបភាព</h2>
                    <p className="text-xs text-[#838c62] mt-1">
                      កែឈ្មោះ ខ្លឹមសារអញ្ជើញ និងបង្ហោះរូបភាពផ្ទាល់ខ្លួនរបស់លោកអ្នក
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="rounded-2xl bg-[#0c1006] border border-white/[0.07] p-5 space-y-3.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#d9b15a]">🤵 កូនកំលោះ (The Groom)</h3>
                      <div>
                        <label className="block text-[11px] text-[#9fa778] mb-1">ឈ្មោះភាសាខ្មែរ *</label>
                        <input
                          type="text"
                          value={config.couple.groom.km}
                          onChange={(e) => {
                            setFieldErrors((prev) => ({ ...prev, groomKm: "" }));
                            updateConfig({
                              ...config,
                              couple: { ...config.couple, groom: { ...config.couple.groom, km: e.target.value } },
                            });
                          }}
                          className={`w-full px-3.5 py-2.5 rounded-xl bg-[#141a0b] border text-sm text-white focus:outline-none ${
                            fieldErrors.groomKm ? "border-rose-500" : "border-white/[0.1] focus:border-[#d9b15a]"
                          }`}
                        />
                        {fieldErrors.groomKm && (
                          <p className="text-[11px] text-rose-300 mt-1">{fieldErrors.groomKm}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9fa778] mb-1">English Name</label>
                        <input
                          type="text"
                          value={config.couple.groom.en}
                          onChange={(e) =>
                            updateConfig({
                              ...config,
                              couple: { ...config.couple, groom: { ...config.couple.groom, en: e.target.value } },
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#141a0b] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#d9b15a]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-[#9fa778] mb-1">អក្សរកាត់ខ្មែរ</label>
                          <input
                            type="text"
                            value={config.couple.groom.initialKm}
                            onChange={(e) =>
                              updateConfig({
                                ...config,
                                couple: { ...config.couple, groom: { ...config.couple.groom, initialKm: e.target.value } },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#141a0b] border border-white/[0.1] text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#9fa778] mb-1">Initial EN</label>
                          <input
                            type="text"
                            value={config.couple.groom.initialEn}
                            onChange={(e) =>
                              updateConfig({
                                ...config,
                                couple: { ...config.couple, groom: { ...config.couple.groom, initialEn: e.target.value } },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#141a0b] border border-white/[0.1] text-sm text-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#0c1006] border border-white/[0.07] p-5 space-y-3.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#d9b15a]">👰 កូនក្រមុំ (The Bride)</h3>
                      <div>
                        <label className="block text-[11px] text-[#9fa778] mb-1">ឈ្មោះភាសាខ្មែរ *</label>
                        <input
                          type="text"
                          value={config.couple.bride.km}
                          onChange={(e) => {
                            setFieldErrors((prev) => ({ ...prev, brideKm: "" }));
                            updateConfig({
                              ...config,
                              couple: { ...config.couple, bride: { ...config.couple.bride, km: e.target.value } },
                            });
                          }}
                          className={`w-full px-3.5 py-2.5 rounded-xl bg-[#141a0b] border text-sm text-white focus:outline-none ${
                            fieldErrors.brideKm ? "border-rose-500" : "border-white/[0.1] focus:border-[#d9b15a]"
                          }`}
                        />
                        {fieldErrors.brideKm && (
                          <p className="text-[11px] text-rose-300 mt-1">{fieldErrors.brideKm}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9fa778] mb-1">English Name</label>
                        <input
                          type="text"
                          value={config.couple.bride.en}
                          onChange={(e) =>
                            updateConfig({
                              ...config,
                              couple: { ...config.couple, bride: { ...config.couple.bride, en: e.target.value } },
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#141a0b] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#d9b15a]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-[#9fa778] mb-1">អក្សរកាត់ខ្មែរ</label>
                          <input
                            type="text"
                            value={config.couple.bride.initialKm}
                            onChange={(e) =>
                              updateConfig({
                                ...config,
                                couple: { ...config.couple, bride: { ...config.couple.bride, initialKm: e.target.value } },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#141a0b] border border-white/[0.1] text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#9fa778] mb-1">Initial EN</label>
                          <input
                            type="text"
                            value={config.couple.bride.initialEn}
                            onChange={(e) =>
                              updateConfig({
                                ...config,
                                couple: { ...config.couple, bride: { ...config.couple.bride, initialEn: e.target.value } },
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#141a0b] border border-white/[0.1] text-sm text-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Invitation Prose */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] text-[#9fa778] mb-1.5">ខ្លឹមសារលិខិតអញ្ជើញ (ខ្មែរ)</label>
                      <textarea
                        rows={3}
                        value={config.story?.km || ""}
                        onChange={(e) =>
                          updateConfig({ ...config, story: { km: e.target.value, en: config.story?.en || "" } })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#d9b15a]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#9fa778] mb-1.5">Invitation Prose (English)</label>
                      <textarea
                        rows={3}
                        value={config.story?.en || ""}
                        onChange={(e) =>
                          updateConfig({ ...config, story: { km: config.story?.km || "", en: e.target.value } })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#d9b15a]"
                      />
                    </div>
                  </div>

                  {/* Custom Photo Upload + Presets */}
                  <div className="space-y-4">
                    {uploadError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-rose-500/45 bg-rose-950/60 px-4 py-2.5 text-xs text-rose-200 flex items-center justify-between gap-2"
                      >
                        <span>⚠ {uploadError}</span>
                        <button
                          type="button"
                          onClick={() => setUploadError(null)}
                          className="p-0.5 hover:bg-white/10 rounded cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#f7e4a8] flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-[#d9b15a]" /> រូបភាពគម្រប &amp; រូបគូស្វាមីភរិយា
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => heroUploadRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1f2812] hover:bg-[#2a3618] border border-[#d9b15a]/40 text-xs font-semibold text-[#f7e4a8] cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#d9b15a]" />
                          <span>{uploadingField === "heroImage" ? "កំពុងបង្ហោះ..." : "បង្ហោះរូបគម្រប (Hero)"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => coupleUploadRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1f2812] hover:bg-[#2a3618] border border-white/[0.12] text-xs font-semibold text-[#d6cca8] cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#d9b15a]" />
                          <span>{uploadingField === "coupleImage" ? "កំពុងបង្ហោះ..." : "បង្ហោះរូបគូ (Portrait)"}</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                      {HERO_OPTIONS.map((opt) => {
                        const selected = (config.heroImage || "/img/hero-1280.webp") === opt.src;
                        return (
                          <button
                            key={opt.src}
                            type="button"
                            onClick={() => updateConfig({ ...config, heroImage: opt.src })}
                            className={`relative aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                              selected
                                ? "border-[#d9b15a] ring-2 ring-[#d9b15a]/40"
                                : "border-white/10 opacity-70 hover:opacity-100"
                            }`}
                          >
                            <img src={opt.src} alt={opt.label} className="w-full h-full object-cover" />
                            {selected && (
                              <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#d9b15a] text-[#12160a] flex items-center justify-center shadow">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================
                  SECTION 4: PARENTS
                 ========================================================= */}
              {activeSection === "parents" && (
                <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-6">
                  <h2 className="font-moul text-lg text-[#f7e4a8]">ព័ត៌មានមាតាបិតាទាំងសងខាង</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="rounded-2xl bg-[#0c1006] border border-white/[0.07] p-5 space-y-3.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#d9b15a]">មាតាបិតាខាងកូនប្រុស</h3>
                      {[
                        { label: "ឪពុក (ខ្មែរ)", val: config.families.groom.father.km, onChange: (v: string) => updateConfig({ ...config, families: { ...config.families, groom: { ...config.families.groom, father: { ...config.families.groom.father, km: v } } } }) },
                        { label: "Father (EN)", val: config.families.groom.father.en, onChange: (v: string) => updateConfig({ ...config, families: { ...config.families, groom: { ...config.families.groom, father: { ...config.families.groom.father, en: v } } } }) },
                        { label: "ម្តាយ (ខ្មែរ)", val: config.families.groom.mother.km, onChange: (v: string) => updateConfig({ ...config, families: { ...config.families, groom: { ...config.families.groom, mother: { ...config.families.groom.mother, km: v } } } }) },
                        { label: "Mother (EN)", val: config.families.groom.mother.en, onChange: (v: string) => updateConfig({ ...config, families: { ...config.families, groom: { ...config.families.groom, mother: { ...config.families.groom.mother, en: v } } } }) },
                      ].map((f, i) => (
                        <div key={i}>
                          <label className="block text-[11px] text-[#9fa778] mb-1">{f.label}</label>
                          <input
                            type="text"
                            value={f.val}
                            onChange={(e) => f.onChange(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#141a0b] border border-white/[0.1] text-sm text-white"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl bg-[#0c1006] border border-white/[0.07] p-5 space-y-3.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#d9b15a]">មាតាបិតាខាងកូនស្រី</h3>
                      {[
                        { label: "ឪពុក (ខ្មែរ)", val: config.families.bride.father.km, onChange: (v: string) => updateConfig({ ...config, families: { ...config.families, bride: { ...config.families.bride, father: { ...config.families.bride.father, km: v } } } }) },
                        { label: "Father (EN)", val: config.families.bride.father.en, onChange: (v: string) => updateConfig({ ...config, families: { ...config.families, bride: { ...config.families.bride, father: { ...config.families.bride.father, en: v } } } }) },
                        { label: "ម្តាយ (ខ្មែរ)", val: config.families.bride.mother.km, onChange: (v: string) => updateConfig({ ...config, families: { ...config.families, bride: { ...config.families.bride, mother: { ...config.families.bride.mother, km: v } } } }) },
                        { label: "Mother (EN)", val: config.families.bride.mother.en, onChange: (v: string) => updateConfig({ ...config, families: { ...config.families, bride: { ...config.families.bride, mother: { ...config.families.bride.mother, en: v } } } }) },
                      ].map((f, i) => (
                        <div key={i}>
                          <label className="block text-[11px] text-[#9fa778] mb-1">{f.label}</label>
                          <input
                            type="text"
                            value={f.val}
                            onChange={(e) => f.onChange(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#141a0b] border border-white/[0.1] text-sm text-white"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================
                  SECTION 5: DATE, VENUE & CONTACTS
                 ========================================================= */}
              {activeSection === "date-venue" && (
                <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-6">
                  <h2 className="font-moul text-lg text-[#f7e4a8]">កាលបរិច្ឆេទ ទីតាំង និងទំនាក់ទំនង</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-[11px] text-[#9fa778] mb-1">កាលបរិច្ឆេទ និងម៉ោងកម្មវិធី</label>
                      <input
                        type="datetime-local"
                        value={config.date ? config.date.slice(0, 16) : ""}
                        onChange={(e) => updateConfig({ ...config, date: `${e.target.value}:00+07:00` })}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#9fa778] mb-1">ចន្ទគតិខ្មែរ (Lunar KM)</label>
                      <input
                        type="text"
                        value={config.lunar.km}
                        onChange={(e) => updateConfig({ ...config, lunar: { ...config.lunar, km: e.target.value } })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#9fa778] mb-1">Lunar Date (EN)</label>
                      <input
                        type="text"
                        value={config.lunar.en}
                        onChange={(e) => updateConfig({ ...config, lunar: { ...config.lunar, en: e.target.value } })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#9fa778] mb-1">ឈ្មោះទីតាំង (ខ្មែរ)</label>
                      <input
                        type="text"
                        value={config.venue.name.km}
                        onChange={(e) =>
                          updateConfig({ ...config, venue: { ...config.venue, name: { ...config.venue.name, km: e.target.value } } })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#9fa778] mb-1">Venue Name (EN)</label>
                      <input
                        type="text"
                        value={config.venue.name.en}
                        onChange={(e) =>
                          updateConfig({ ...config, venue: { ...config.venue, name: { ...config.venue.name, en: e.target.value } } })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#9fa778] mb-1">អាសយដ្ឋាន (ខ្មែរ)</label>
                      <input
                        type="text"
                        value={config.venue.address.km}
                        onChange={(e) =>
                          updateConfig({ ...config, venue: { ...config.venue, address: { ...config.venue.address, km: e.target.value } } })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#9fa778] mb-1">Address (EN)</label>
                      <input
                        type="text"
                        value={config.venue.address.en}
                        onChange={(e) =>
                          updateConfig({ ...config, venue: { ...config.venue, address: { ...config.venue.address, en: e.target.value } } })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[11px] text-[#9fa778] mb-1">Google Maps Link</label>
                      <input
                        type="url"
                        value={config.venue.mapsUrl}
                        onChange={(e) => updateConfig({ ...config, venue: { ...config.venue, mapsUrl: e.target.value } })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/[0.06] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#f7e4a8] flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#d9b15a]" /> លេខទូរស័ព្ទទំនាក់ទំនង
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateConfig({
                            ...config,
                            contacts: [...config.contacts, { label: "012 345 678", tel: "+85512345678" }],
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1d2510] border border-[#d9b15a]/35 text-xs text-[#f7e4a8] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> បន្ថែមលេខ
                      </button>
                    </div>
                    {config.contacts.map((c, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={c.label}
                          onChange={(e) => {
                            const next = [...config.contacts];
                            next[idx] = { ...next[idx], label: e.target.value };
                            updateConfig({ ...config, contacts: next });
                          }}
                          className="flex-1 px-3 py-2 rounded-xl bg-[#0c1006] border border-white/[0.1] text-xs text-white"
                        />
                        <input
                          type="text"
                          value={c.tel}
                          onChange={(e) => {
                            const next = [...config.contacts];
                            next[idx] = { ...next[idx], tel: e.target.value };
                            updateConfig({ ...config, contacts: next });
                          }}
                          className="flex-1 px-3 py-2 rounded-xl bg-[#0c1006] border border-white/[0.1] text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateConfig({ ...config, contacts: config.contacts.filter((_, i) => i !== idx) })
                          }
                          className="p-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* =========================================================
                  SECTION 6: 2-DAY PROGRAMME
                 ========================================================= */}
              {activeSection === "programme" && (
                <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-6">
                  <h2 className="font-moul text-lg text-[#f7e4a8]">កម្មវិធីសិរីមង្គលអាពាហ៍ពិពាហ៍</h2>
                  {config.programme.map((day, dIdx) => (
                    <div key={dIdx} className="rounded-2xl bg-[#0c1006] border border-white/[0.07] p-5 space-y-3.5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={day.km}
                          onChange={(e) => {
                            const next = [...config.programme];
                            next[dIdx] = { ...next[dIdx], km: e.target.value };
                            updateConfig({ ...config, programme: next });
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#141a0b] border border-white/[0.1] text-sm font-bold text-[#f7e4a8]"
                        />
                        <input
                          type="text"
                          value={day.en}
                          onChange={(e) => {
                            const next = [...config.programme];
                            next[dIdx] = { ...next[dIdx], en: e.target.value };
                            updateConfig({ ...config, programme: next });
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#141a0b] border border-white/[0.1] text-sm text-[#d6cca8]"
                        />
                      </div>

                      <div className="space-y-2">
                        {day.rows.map((row, rIdx) => (
                          <div key={rIdx} className="grid grid-cols-12 gap-2 items-center">
                            <input
                              type="text"
                              value={row.t}
                              onChange={(e) => {
                                const next = [...config.programme];
                                next[dIdx].rows[rIdx].t = e.target.value;
                                updateConfig({ ...config, programme: next });
                              }}
                              className="col-span-3 sm:col-span-2 px-2.5 py-2 rounded-lg bg-[#141a0b] border border-white/[0.08] text-xs text-white"
                            />
                            <input
                              type="text"
                              value={row.pkm}
                              onChange={(e) => {
                                const next = [...config.programme];
                                next[dIdx].rows[rIdx].pkm = e.target.value;
                                updateConfig({ ...config, programme: next });
                              }}
                              className="col-span-3 sm:col-span-2 px-2.5 py-2 rounded-lg bg-[#141a0b] border border-white/[0.08] text-xs text-white"
                            />
                            <input
                              type="text"
                              value={row.km}
                              onChange={(e) => {
                                const next = [...config.programme];
                                next[dIdx].rows[rIdx].km = e.target.value;
                                updateConfig({ ...config, programme: next });
                              }}
                              className="col-span-6 sm:col-span-4 px-2.5 py-2 rounded-lg bg-[#141a0b] border border-white/[0.08] text-xs text-white"
                            />
                            <input
                              type="text"
                              value={row.en}
                              onChange={(e) => {
                                const next = [...config.programme];
                                next[dIdx].rows[rIdx].en = e.target.value;
                                updateConfig({ ...config, programme: next });
                              }}
                              className="col-span-10 sm:col-span-3 px-2.5 py-2 rounded-lg bg-[#141a0b] border border-white/[0.08] text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...config.programme];
                                next[dIdx].rows = next[dIdx].rows.filter((_, i) => i !== rIdx);
                                updateConfig({ ...config, programme: next });
                              }}
                              className="col-span-2 sm:col-span-1 p-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 flex justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const next = [...config.programme];
                          next[dIdx].rows.push({ t: "08:00", pkm: "ព្រឹក", pen: "AM", km: "កម្មវិធីថ្មី", en: "New ceremony" });
                          updateConfig({ ...config, programme: next });
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1d2510] border border-[#d9b15a]/35 text-xs text-[#f7e4a8] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> បន្ថែមម៉ោងកម្មវិធី
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* =========================================================
                  SECTION 7: DIGITAL GIFT / KHQR (WITH QR UPLOAD!)
                 ========================================================= */}
              {activeSection === "gift" && (
                <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-moul text-lg text-[#f7e4a8]">ចងដៃឌីជីថល (KHQR &amp; ABA)</h2>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#f7e4a8] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.gift.enabled}
                        onChange={(e) =>
                          updateConfig({ ...config, gift: { ...config.gift, enabled: e.target.checked } })
                        }
                        className="w-4 h-4 accent-[#d9b15a]"
                      />
                      <span>បង្ហាញលើធៀបការ</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {config.gift.accounts.map((acc, idx) => (
                      <div key={idx} className="rounded-2xl bg-[#0c1006] border border-white/[0.07] p-5 space-y-3">
                        <div className="flex items-center gap-3">
                          <img src={acc.qr} alt={acc.bank} className="w-16 h-16 rounded-xl bg-white p-1 object-contain" />
                          <div className="flex-1 space-y-2">
                            <input
                              type="text"
                              value={acc.bank}
                              onChange={(e) => {
                                const next = [...config.gift.accounts];
                                next[idx] = { ...next[idx], bank: e.target.value };
                                updateConfig({ ...config, gift: { ...config.gift, accounts: next } });
                              }}
                              className="w-full px-3 py-1.5 rounded-lg bg-[#141a0b] border border-white/[0.1] text-xs font-bold text-[#f7e4a8]"
                            />
                            <input
                              type="text"
                              value={acc.name}
                              onChange={(e) => {
                                const next = [...config.gift.accounts];
                                next[idx] = { ...next[idx], name: e.target.value };
                                updateConfig({ ...config, gift: { ...config.gift, accounts: next } });
                              }}
                              className="w-full px-3 py-1.5 rounded-lg bg-[#141a0b] border border-white/[0.1] text-xs text-white"
                            />
                          </div>
                        </div>
                        <input
                          type="text"
                          value={acc.accountNumber || ""}
                          placeholder="Account Number"
                          onChange={(e) => {
                            const next = [...config.gift.accounts];
                            next[idx] = { ...next[idx], accountNumber: e.target.value };
                            updateConfig({ ...config, gift: { ...config.gift, accounts: next } });
                          }}
                          className="w-full px-3 py-2 rounded-lg bg-[#141a0b] border border-white/[0.1] text-xs text-white"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1c2410] hover:bg-[#253015] border border-[#d9b15a]/35 text-[11px] font-semibold text-[#f7e4a8] cursor-pointer">
                          <Upload className="w-3 h-3 text-[#d9b15a]" />
                          <span>{uploadingField === `giftQr${idx}` ? "កំពុងបង្ហោះ..." : "បង្ហោះរូប QR ថ្មី"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageUpload(e.target.files?.[0], "giftQr", idx)}
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* =========================================================
                  SECTION 8: GUEST LINKS MANAGER
                 ========================================================= */}
              {activeSection === "links" && (
                <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-moul text-lg text-[#f7e4a8]">បញ្ជីភ្ញៀវ និងតំណភ្ជាប់អញ្ជើញផ្ទាល់ខ្លួន</h2>
                      <p className="text-xs text-[#838c62] mt-0.5">
                        បង្កើត ពិនិត្យ និងផ្ញើ Link ដែលមានឈ្មោះភ្ញៀវម្នាក់ៗដោយផ្ទាល់
                      </p>
                    </div>
                    <Link
                      href={`/guests?slug=${encodeURIComponent(selectedSlug)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#d9b15a] text-[#12160a] text-xs font-bold hover:brightness-110"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Bulk Import &amp; CSV Hub</span>
                    </Link>
                  </div>

                  <form onSubmit={handleSaveQuickGuest} noValidate className="space-y-2">
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        value={quickGuestName}
                        onChange={(e) => {
                          setGuestFormError(null);
                          setQuickGuestName(e.target.value);
                        }}
                        placeholder="បញ្ចូលឈ្មោះភ្ញៀវថ្មី (ឧ. លោក សុខ ដារ៉ា និងភរិយា)"
                        className={`flex-1 px-4 py-2.5 rounded-xl bg-[#0c1006] border text-sm text-white placeholder-[#68714d] ${
                          guestFormError ? "border-rose-500" : "border-white/[0.1]"
                        }`}
                      />
                      <select
                        value={quickGuestCategory}
                        onChange={(e) => setQuickGuestCategory(e.target.value as GuestRecord["category"])}
                        className="px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-xs text-[#f7e4a8]"
                      >
                        {Object.entries(CATEGORY_MAP).map(([k, v]) => (
                          <option key={k} value={k} className="bg-[#12160a]">
                            {v.labelKm}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c4963f] via-[#f4dc96] to-[#c4963f] text-[#12160a] text-xs font-bold cursor-pointer"
                      >
                        + បន្ថែមភ្ញៀវ
                      </button>
                    </div>
                    {guestFormError && (
                      <p role="alert" className="text-xs text-rose-300">
                        {guestFormError}
                      </p>
                    )}
                  </form>

                  {/* RSVP Scannable Filter Strip + Search */}
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: "all" as const, label: `ទាំងអស់ (${metrics.totalGuests})` },
                      { id: "attending" as const, label: `✓ ចូលរួម (${metrics.guestAttending})` },
                      { id: "declined" as const, label: `✕ មិនអាចចូលរួម (${metrics.guestDeclined})` },
                      { id: "no_reply" as const, label: `○ មិនទាន់ឆ្លើយតប (${metrics.guestNoReply})` },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setRsvpFilter(f.id)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                          rsvpFilter === f.id
                            ? "bg-[#242e16] border-[#cfa552]/55 text-[#f3dfa6]"
                            : "bg-[#0c1006] border-white/[0.08] text-[#959e74] hover:text-white"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-[#7c845b] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={guestSearch}
                      onChange={(e) => setGuestSearch(e.target.value)}
                      placeholder="ស្វែងរកឈ្មោះភ្ញៀវ..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.08] text-xs text-white placeholder-[#68714d]"
                    />
                  </div>

                  <div className="space-y-2.5">
                    {filteredGuests.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0c1006]/60 p-8 text-center space-y-1.5">
                        <p className="text-sm font-semibold text-[#dfd5b6]">
                          {eventGuests.length === 0
                            ? "មិនទាន់មានឈ្មោះភ្ញៀវសម្រាប់ធៀបការនេះទេ (No guests yet)"
                            : "រកមិនឃើញភ្ញៀវត្រូវនឹងតម្រងទេ (No matching guests)"}
                        </p>
                        <p className="text-xs text-[#7c845b]">
                          {eventGuests.length === 0
                            ? "បញ្ចូលឈ្មោះភ្ញៀវខាងលើ ដើម្បីបង្កើតតំណភ្ជាប់អញ្ជើញផ្ទាល់ខ្លួន។"
                            : "សូមសាកល្បងប្តូរពាក្យស្វែងរក ឬតម្រងស្ថានភាព។"}
                        </p>
                      </div>
                    ) : (
                      filteredGuests.map((guest) => {
                        const url = `${publicInviteUrl}?to=${encodeURIComponent(guest.name)}`;
                        const msg = buildShareMessage(guest.name, url);
                        const cat = CATEGORY_MAP[guest.category] || CATEGORY_MAP.other;
                        const rsvpInfo = getGuestRsvpStatus(guest.name);
                        const isCopied = copiedKey === `gl-${guest.id}`;
                        return (
                          <div
                            key={guest.id}
                            className="rounded-2xl bg-[#0c1006] border border-white/[0.07] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-white/[0.16] transition-all"
                          >
                            <div className="min-w-0 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-khmer-serif text-sm font-bold text-[#faf6ed] break-words">
                                  {guest.name}
                                </span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${cat.cls}`}>{cat.labelKm}</span>
                                {/* Scannable RSVP Status Pill: Attending / Declined / No reply */}
                                {rsvpInfo.status === "attending" ? (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full border bg-emerald-500/15 text-emerald-300 border-emerald-500/35 font-semibold">
                                    ✓ ចូលរួម · {rsvpInfo.record?.guestsCount ?? 1} កៅអី
                                  </span>
                                ) : rsvpInfo.status === "declined" ? (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full border bg-rose-500/15 text-rose-300 border-rose-500/35 font-semibold">
                                    ✕ មិនអាចចូលរួម (0 កៅអី)
                                  </span>
                                ) : (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full border bg-white/[0.04] text-[#9fa778] border-white/[0.12] font-medium">
                                    ○ មិនទាន់ឆ្លើយតប (No reply)
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => toggleGuestSent(guest.id)}
                                  className={`text-[10px] px-2 py-0.5 rounded-full border cursor-pointer ${
                                    guest.sent
                                      ? "bg-sky-500/12 text-sky-300 border-sky-500/30"
                                      : "bg-amber-500/12 text-amber-300 border-amber-500/30"
                                  }`}
                                >
                                  {guest.sent ? "បានផ្ញើ Link" : "មិនទាន់ផ្ញើ"}
                                </button>
                              </div>
                              <p className="font-mono text-[10px] text-[#7c845b] truncate">{url}</p>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => copyText(url, `gl-${guest.id}`, `បានចម្លង Link របស់ ${guest.name}`)}
                                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                                  isCopied
                                    ? "bg-emerald-500/20 border-emerald-400/45 text-emerald-200"
                                    : "bg-[#222b15] hover:bg-[#2c381b] border-[#cfa552]/40 text-[#f3dfa6]"
                                }`}
                              >
                                {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                <span>{isCopied ? "បានចម្លង!" : "Copy link"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPreviewGuest(guest.name);
                                  setPhoneSkipGate(false);
                                  if (window.innerWidth < 1280) {
                                    setMobileViewMode("preview");
                                  } else if (!showLivePhone) {
                                    setReviewModalOpen(true);
                                  }
                                  notify(`កំពុងពិនិត្យធៀបការរបស់ ${guest.name}`);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#161d0d] hover:bg-[#202a13] border border-white/[0.1] text-[#d6cca8] text-[11px] font-medium cursor-pointer"
                              >
                                <Eye className="w-3 h-3" /> ពិនិត្យ
                              </button>
                              <a
                                href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(msg)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => !guest.sent && toggleGuestSent(guest.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-200 text-[11px] font-medium"
                              >
                                <Send className="w-3 h-3" /> Telegram
                              </a>
                              <button
                                type="button"
                                onClick={() => deleteGuest(guest)}
                                className="p-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 cursor-pointer"
                                aria-label={`Delete ${guest.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* =========================================================
                  SECTION 9: RSVPS & WISHES (Confirmed Seats Separated from Replies)
                 ========================================================= */}
              {activeSection === "rsvps" && (
                <div className="rounded-3xl border border-white/[0.08] bg-[#14190d] p-5 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-moul text-lg text-[#f3dfa6]">ការឆ្លើយតប RSVP និងពាក្យជូនពរពីភ្ញៀវ</h2>
                    <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.1] text-[#9fa778]">
                      ○ មិនទាន់ឆ្លើយតប៖ <strong className="text-[#faf6ed]">{metrics.guestNoReply}</strong> ភ្ញៀវ
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/30 p-4">
                      <p className="text-[11px] text-emerald-300">កៅអីបញ្ជាក់ (Confirmed Seats)</p>
                      <p className="text-2xl font-bold text-emerald-100 mt-1">{metrics.confirmedSeats}</p>
                    </div>
                    <div className="rounded-2xl bg-[#0c1006] border border-white/[0.1] p-4">
                      <p className="text-[11px] text-[#c7be98]">ការឆ្លើយតបសរុប (Replies)</p>
                      <p className="text-2xl font-bold text-[#faf6ed] mt-1">{metrics.totalRsvps}</p>
                    </div>
                    <div className="rounded-2xl bg-emerald-950/20 border border-emerald-500/20 p-4">
                      <p className="text-[11px] text-emerald-300">✓ ចូលរួម (Attending)</p>
                      <p className="text-2xl font-bold text-emerald-200 mt-1">{metrics.attendingCount}</p>
                    </div>
                    <div className="rounded-2xl bg-rose-950/30 border border-rose-500/30 p-4">
                      <p className="text-[11px] text-rose-300">✕ មិនអាចចូលរួម (Declined)</p>
                      <p className="text-2xl font-bold text-rose-200 mt-1">{metrics.declinedCount}</p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {rsvps.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0c1006]/60 p-8 text-center">
                        <p className="text-sm font-semibold text-[#dfd5b6]">មិនទាន់មានការឆ្លើយតប RSVP នៅឡើយទេ</p>
                        <p className="text-xs text-[#7c845b] mt-1">
                          នៅពេលភ្ញៀវឆ្លើយតបតាមតំណភ្ជាប់ធៀបការ ព័ត៌មាននឹងបង្ហាញនៅទីនេះភ្លាមៗ។
                        </p>
                      </div>
                    ) : (
                      rsvps.map((r) => (
                        <div
                          key={r.id}
                          className="rounded-2xl bg-[#0c1006] border border-white/[0.07] p-4 flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-[#faf6ed] break-words">{r.guestName}</span>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                  r.attending === "yes"
                                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                    : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                                }`}
                              >
                                {r.attending === "yes"
                                  ? `✓ ចូលរួម · ${r.guestsCount} កៅអី`
                                  : "✕ មិនអាចចូលរួម (0 កៅអី)"}
                              </span>
                            </div>
                            {r.wish && <p className="text-xs text-[#d6cca8] leading-relaxed break-words">{r.wish}</p>}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteRsvp(r)}
                            className="p-2 rounded-lg bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 cursor-pointer shrink-0"
                            aria-label={`Delete RSVP from ${r.guestName}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* =========================================================
                  SECTION 10: SECURITY, PASSWORD & AUDIT LOG
                 ========================================================= */}
              {activeSection === "security" && (
                <motion.div
                  key="security"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {/* Active Security Shield Status */}
                  <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/35 via-[#12170a] to-[#0c1006] p-6 sm:p-7 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-300">
                          <ShieldCheck className="w-6 h-6" />
                        </div>
                        <div>
                          <h2 className="font-moul text-lg text-[#f7e4a8]">សុវត្ថិភាពប្រព័ន្ធកម្រិតខ្ពស់</h2>
                          <p className="text-xs text-[#9fa778] mt-0.5">
                            គណនីកំពុងប្រើប្រាស់៖{" "}
                            <strong className="text-emerald-300">{authUser?.username || "admin"}</strong> ({authUser?.role || "superadmin"})
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-xs font-bold text-rose-200 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>ចាកចេញពីប្រព័ន្ធ (Sign Out)</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: "Password Hash", val: "Scrypt + Salt" },
                        { label: "Session Token", val: "HMAC-SHA256" },
                        { label: "Cookie Policy", val: "HttpOnly · Lax" },
                        { label: "Brute-Force Guard", val: "5 Tries / 15m Lock" },
                      ].map((item, i) => (
                        <div key={i} className="rounded-2xl bg-[#0c1006]/85 border border-white/[0.07] p-3.5">
                          <p className="text-[10px] uppercase tracking-wider text-[#7c845b]">{item.label}</p>
                          <p className="text-xs font-bold text-emerald-300 mt-1 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {item.val}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Change Password Form */}
                  <form
                    onSubmit={handleChangePassword}
                    className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-4"
                  >
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-[#d9b15a]" />
                      <h3 className="font-moul text-base text-[#f7e4a8]">ផ្លាស់ប្តូរពាក្យសម្ងាត់អ្នកគ្រប់គ្រង</h3>
                    </div>

                    {pwdFeedback && (
                      <div
                        className={`rounded-xl border px-4 py-3 text-xs font-medium ${
                          pwdFeedback.ok
                            ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-200"
                            : "bg-rose-950/50 border-rose-500/40 text-rose-200"
                        }`}
                      >
                        {pwdFeedback.text}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] text-[#9fa778] mb-1">ឈ្មោះគណនី (Username)</label>
                        <input
                          type="text"
                          value={newUsernameInput}
                          onChange={(e) => setNewUsernameInput(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9fa778] mb-1">ពាក្យសម្ងាត់បច្ចុប្បន្ន *</label>
                        <input
                          type="password"
                          value={currentPwd}
                          onChange={(e) => setCurrentPwd(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9fa778] mb-1">ពាក្យសម្ងាត់ថ្មី * (យ៉ាងតិច ៨ តួ, អក្សរធំ/តូច &amp; លេខ)</label>
                        <input
                          type="password"
                          value={newPwd}
                          onChange={(e) => setNewPwd(e.target.value)}
                          placeholder="ឧ. MyRoyal@2027"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                          required
                        />
                        {newPwd && (
                          <div className="mt-2 flex items-center gap-1.5">
                            {[1, 2, 3, 4].map((lvl) => (
                              <div
                                key={lvl}
                                className={`h-1.5 flex-1 rounded-full ${
                                  passwordStrengthScore >= lvl
                                    ? passwordStrengthScore >= 3
                                      ? "bg-emerald-400"
                                      : "bg-amber-400"
                                    : "bg-white/10"
                                }`}
                              />
                            ))}
                            <span className="text-[10px] text-[#9fa778] ml-1">
                              {passwordStrengthScore >= 4
                                ? "រឹងមាំខ្លាំង"
                                : passwordStrengthScore >= 3
                                ? "រឹងមាំ"
                                : "មធ្យម"}
                            </span>
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#9fa778] mb-1">បញ្ជាក់ពាក្យសម្ងាត់ថ្មី *</label>
                        <input
                          type="password"
                          value={confirmPwd}
                          onChange={(e) => setConfirmPwd(e.target.value)}
                          placeholder="វាយពាក្យសម្ងាត់ថ្មីម្តងទៀត"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1006] border border-white/[0.1] text-sm text-white"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={pwdUpdating}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c4963f] via-[#f4dc96] to-[#c4963f] text-[#12160a] font-bold text-xs cursor-pointer disabled:opacity-60"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{pwdUpdating ? "កំពុងធ្វើបច្ចុប្បន្នភាព..." : "រក្សាទុកពាក្យសម្ងាត់ថ្មី"}</span>
                    </button>
                  </form>

                  {/* Security Audit Log */}
                  <div className="rounded-3xl border border-white/[0.08] bg-[#12170a]/95 p-6 sm:p-7 space-y-4">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[#d9b15a]" />
                      <h3 className="font-moul text-base text-[#f7e4a8]">កំណត់ត្រាសុវត្ថិភាព (Security Audit Log)</h3>
                    </div>
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {auditLog.length === 0 ? (
                        <p className="text-xs text-[#7c845b] py-4 text-center">មិនទាន់មានកំណត់ត្រាទេ</p>
                      ) : (
                        auditLog.map((entry) => (
                          <div
                            key={entry.id}
                            className="rounded-xl bg-[#0c1006] border border-white/[0.06] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                  entry.event === "LOGIN_SUCCESS" || entry.event === "PASSWORD_CHANGED"
                                    ? "bg-emerald-500/15 text-emerald-300"
                                    : entry.event === "LOGOUT"
                                    ? "bg-sky-500/15 text-sky-300"
                                    : "bg-rose-500/20 text-rose-300"
                                }`}
                              >
                                {entry.event}
                              </span>
                              <span className="font-semibold text-[#f7e4a8]">{entry.username}</span>
                              <span className="text-[#9fa778]">{entry.detail}</span>
                            </div>
                            <span className="font-mono text-[10px] text-[#6d7650]">
                              {entry.ip} · {new Date(entry.timestamp).toLocaleString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* =========================================================
                RIGHT DOCKED SIDE-BY-SIDE IPHONE PREVIEW (ZERO OVERLAP AT 1280px+)
               ========================================================= */}
            {showLivePhone && (
              <aside className="hidden xl:flex flex-col items-center sticky top-20 space-y-3 w-full">
                <div className="w-full max-w-[340px] 2xl:max-w-[364px] flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold text-[#faf6ed]">Live Phone Preview</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPhoneSkipGate((v) => !v)}
                      className="px-2.5 py-1 rounded-lg bg-[#161d0d] hover:bg-[#222c14] border border-white/[0.1] text-[10px] font-medium text-[#e8e3d1] cursor-pointer"
                    >
                      {phoneSkipGate ? "មើលគម្រប" : "មើលខាងក្នុង"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewModalOpen(true)}
                      className="p-1.5 rounded-lg bg-[#161d0d] hover:bg-[#222c14] border border-white/[0.1] text-[#cfa552] cursor-pointer"
                      title="Expand Full Review"
                      aria-label="Expand Full Review"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Fitted Titanium-Gold iPhone Frame (fits strictly inside 340px / 364px column) */}
                <div className="relative w-full max-w-[340px] 2xl:max-w-[364px] h-[660px] 2xl:h-[700px] rounded-[44px] p-[9px] bg-gradient-to-b from-[#3b3524] via-[#1c2013] to-[#2b261a] shadow-[0_28px_80px_rgba(0,0,0,0.65)] border border-white/[0.14]">
                  {/* iOS Status Bar + Dynamic Island */}
                  <div className="absolute top-[14px] inset-x-[24px] z-40 flex items-center justify-between text-[10px] font-semibold text-white/85 pointer-events-none">
                    <span>9:41</span>
                    <div className="w-20 h-4.5 rounded-full bg-black shadow-inner" />
                    <div className="flex items-center gap-1">
                      <Signal className="w-3 h-3" />
                      <Wifi className="w-3 h-3" />
                      <BatteryCharging className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div className="relative w-full h-full rounded-[35px] overflow-y-auto overflow-x-hidden bg-[#141a0d]">
                    <WeddingInvitationView
                      key={`${selectedSlug}-${themeSettings.preset}-${phoneSkipGate ? "open" : "gate"}`}
                      initialConfig={config}
                      weddingSlug={selectedSlug}
                      previewGuestName={previewGuest}
                      skipGate={phoneSkipGate}
                      isEmbeddedPreview={true}
                    />
                  </div>
                </div>

                {/* Quick Guest Name Tester Pill */}
                <div className="w-full max-w-[340px] 2xl:max-w-[364px] flex items-center gap-2 px-3 py-2 rounded-xl bg-[#14190d] border border-white/[0.08]">
                  <span className="text-[10px] text-[#8b946c] shrink-0">ភ្ញៀវ៖</span>
                  <input
                    type="text"
                    value={previewGuest}
                    onChange={(e) => setPreviewGuest(e.target.value)}
                    className="flex-1 bg-transparent text-[11px] text-[#faf6ed] focus:outline-none min-w-0 truncate"
                  />
                </div>
              </aside>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================
          FLOATING UNSAVED CHANGES BAR (LINEAR / STRIPE STYLE)
         ========================================================= */}
      <AnimatePresence>
        {isDirty && (
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#161c0c]/95 border border-[#d9b15a]/55 shadow-[0_20px_60px_rgba(0,0,0,0.8)] backdrop-blur-xl flex items-center gap-3"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-semibold text-[#f7e4a8]">អ្នកមានការកែប្រែមិនទាន់រក្សាទុក</span>
            <button
              type="button"
              onClick={handleDiscard}
              className="px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-xs font-medium text-[#d6cca8] cursor-pointer"
            >
              បោះបង់
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#c4963f] via-[#f4dc96] to-[#c4963f] text-[#12160a] text-xs font-bold cursor-pointer"
            >
              {isSaving ? "កំពុងរក្សាទុក..." : "រក្សាទុកឥឡូវ"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl border text-xs font-semibold shadow-2xl backdrop-blur-md flex items-center gap-2 ${
              toast.ok
                ? "bg-[#18210d]/95 border-[#d9b15a]/55 text-[#f7e4a8]"
                : "bg-rose-950/95 border-rose-500/60 text-rose-100"
            }`}
          >
            <CheckCircle2 className={`w-4 h-4 ${toast.ok ? "text-emerald-400" : "text-rose-400"}`} />
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CONFIRMATION MODAL BEFORE DESTRUCTIVE ACTIONS */}
      {confirmDialog && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmDialog(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-rose-500/40 bg-[#151b0c] p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-moul text-base text-[#f7e4a8]">{confirmDialog.title}</h3>
            <p className="text-xs sm:text-sm text-[#d6cca8] leading-relaxed">{confirmDialog.description}</p>
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl bg-[#222a12] hover:bg-[#2c3618] text-xs font-semibold text-[#d6cca8] cursor-pointer"
              >
                បោះបង់ (Cancel)
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  await fn();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white cursor-pointer"
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          COMMAND PALETTE (CTRL+K QUICK JUMP)
         ========================================================= */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-sm flex items-start justify-center pt-24 p-4"
            onClick={() => setCmdOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-[#d9b15a]/40 bg-[#12170a] shadow-2xl overflow-hidden"
            >
              <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-white/[0.08]">
                <Search className="w-4 h-4 text-[#d9b15a]" />
                <input
                  autoFocus
                  type="text"
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="ស្វែងរកផ្នែកគ្រប់គ្រង ឬបញ្ជារហ័ស..."
                  className="flex-1 bg-transparent text-sm text-white placeholder-[#727a54] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="text-[10px] px-2 py-0.5 rounded bg-white/[0.08] text-[#a3ab7c] cursor-pointer"
                >
                  ESC
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                {allNavItems
                  .filter(
                    (i) =>
                      !cmdQuery.trim() ||
                      i.label.toLowerCase().includes(cmdQuery.toLowerCase()) ||
                      i.sub.toLowerCase().includes(cmdQuery.toLowerCase())
                  )
                  .map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveSection(item.id);
                          setCmdOpen(false);
                          setCmdQuery("");
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-[#1c2410] text-left transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 text-xs font-semibold text-[#f7e4a8]">
                          <Icon className="w-4 h-4 text-[#d9b15a]" />
                          {item.label}
                        </span>
                        <span className="text-[10px] text-[#7c845b]">{item.sub}</span>
                      </button>
                    );
                  })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL REVIEW & CHECK MODAL */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/88 backdrop-blur-md flex flex-col">
          <div className="border-b border-[#d9b15a]/25 bg-[#12160a] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#d9b15a]" />
              <span className="text-xs sm:text-sm font-bold text-[#f7e4a8]">
                ពិនិត្យមើលធៀបការផ្ទាល់ (Full Review &amp; Check)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={previewGuest}
                onChange={(e) => setPreviewGuest(e.target.value)}
                placeholder="ឈ្មោះភ្ញៀវសាកល្បង..."
                className="px-3 py-1.5 rounded-lg bg-[#0b0e06] border border-[#d9b15a]/35 text-xs text-white w-48 sm:w-56"
              />
              <button
                type="button"
                onClick={() => setPhoneSkipGate((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-[#1d2410] border border-[#d9b15a]/35 text-xs text-[#f7e4a8] cursor-pointer"
              >
                {phoneSkipGate ? "បង្ហាញគម្រប" : "រំលងទៅខាងក្នុង"}
              </button>
              <div className="flex items-center rounded-lg bg-[#0b0e06] border border-[#d9b15a]/30 p-0.5">
                <button
                  type="button"
                  onClick={() => setReviewDevice("mobile")}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    reviewDevice === "mobile" ? "bg-[#d9b15a] text-[#12160a]" : "text-[#b8bf96]"
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setReviewDevice("desktop")}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    reviewDevice === "desktop" ? "bg-[#d9b15a] text-[#12160a]" : "text-[#b8bf96]"
                  }`}
                >
                  <Monitor className="w-4 h-4" />
                </button>
              </div>
              <a
                href={`/invite/${selectedSlug}${previewGuest ? `?to=${encodeURIComponent(previewGuest)}` : ""}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#d9b15a] text-[#12160a] text-xs font-bold"
              >
                <span>បើកផ្ទាំងពេញ</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4 sm:p-6 flex justify-center items-start">
            <div
              className={`relative bg-[#171c0c] overflow-y-auto overflow-x-hidden shadow-2xl border-2 border-[#d9b15a]/45 transition-all ${
                reviewDevice === "mobile"
                  ? "w-[390px] h-[780px] rounded-[40px]"
                  : "w-full max-w-5xl h-[82vh] rounded-2xl"
              }`}
            >
              <WeddingInvitationView
                key={`modal-${selectedSlug}-${themeSettings.preset}-${phoneSkipGate ? "open" : "gate"}`}
                initialConfig={config}
                weddingSlug={selectedSlug}
                previewGuestName={previewGuest}
                skipGate={phoneSkipGate}
                isEmbeddedPreview={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* CREATE NEW WEDDING MODAL */}
      {newModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateWeddingSubmit}
            className="w-full max-w-md rounded-3xl border border-[#d9b15a]/45 bg-[#151b0c] p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-moul text-base text-[#f7e4a8]">បង្កើតធៀបការថ្មី</h3>
              <button
                type="button"
                onClick={() => {
                  setCreateError(null);
                  setNewModalOpen(false);
                }}
                className="p-1.5 rounded-lg bg-white/10 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {createError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/45 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {createError}
              </div>
            )}
            <div>
              <label className="block text-xs text-[#c7be98] mb-1">ឈ្មោះកូនកំលោះ (ខ្មែរ) *</label>
              <input
                type="text"
                required
                value={newGroomKm}
                onChange={(e) => setNewGroomKm(e.target.value)}
                placeholder="ឧ. ដារ៉ា ពិសិដ្ឋ"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e1207] border border-[#d9b15a]/35 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#c7be98] mb-1">ឈ្មោះកូនក្រមុំ (ខ្មែរ) *</label>
              <input
                type="text"
                required
                value={newBrideKm}
                onChange={(e) => setNewBrideKm(e.target.value)}
                placeholder="ឧ. សុខា ម៉ាលីស"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e1207] border border-[#d9b15a]/35 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#c7be98] mb-1">Groom (EN)</label>
                <input
                  type="text"
                  value={newGroomEn}
                  onChange={(e) => setNewGroomEn(e.target.value)}
                  placeholder="Dara Piseth"
                  className="w-full px-3 py-2 rounded-xl bg-[#0e1207] border border-[#d9b15a]/35 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-[#c7be98] mb-1">Bride (EN)</label>
                <input
                  type="text"
                  value={newBrideEn}
                  onChange={(e) => setNewBrideEn(e.target.value)}
                  placeholder="Sokha Malis"
                  className="w-full px-3 py-2 rounded-xl bg-[#0e1207] border border-[#d9b15a]/35 text-xs text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#c7be98] mb-1">URL Slug (ឧ. piseth-malis)</label>
              <input
                type="text"
                value={newSlugInput}
                onChange={(e) => setNewSlugInput(e.target.value)}
                placeholder="ទុកទំនេរដើម្បីបង្កើតស្វ័យប្រវត្តិ"
                className="w-full px-3.5 py-2 rounded-xl bg-[#0e1207] border border-[#d9b15a]/35 text-xs text-white font-mono"
              />
            </div>
            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#222a12] text-xs font-semibold text-[#d6cca8] cursor-pointer"
              >
                បោះបង់
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#c4963f] via-[#f2d992] to-[#c4963f] text-xs font-bold text-[#12160a] cursor-pointer"
              >
                បង្កើតធៀបការ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
