"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  Copy,
  Check,
  Send,
  Plus,
  Trash2,
  Search,
  ExternalLink,
  Download,
  Settings,
  CheckCircle2,
  Clock,
  UserPlus,
  Share2,
  Eye,
  Link2,
  Sparkles,
  LogOut,
} from "lucide-react";
import defaultGuests from "@/config/guests.json";
import defaultWeddingData from "@/config/wedding-data.json";
import type { GuestRecord, WeddingRecord, WeddingData, RsvpRecord } from "@/config/types";

const CATEGORY_MAP: Record<string, { labelKm: string; badge: string }> = {
  vip: { labelKm: "ភ្ញៀវ VIP", badge: "bg-amber-500/20 text-amber-300 border-amber-500/40" },
  groom: { labelKm: "ខាងកូនកំលោះ", badge: "bg-sky-500/20 text-sky-300 border-sky-500/40" },
  bride: { labelKm: "ខាងកូនក្រមុំ", badge: "bg-pink-500/20 text-pink-300 border-pink-500/40" },
  friend: { labelKm: "មិត្តភក្តិ", badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" },
  colleague: { labelKm: "សហការី", badge: "bg-purple-500/20 text-purple-300 border-purple-500/40" },
  other: { labelKm: "ទូទៅ", badge: "bg-neutral-500/20 text-neutral-300 border-neutral-500/40" },
};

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
  "លោកគ្រូ",
  "អ្នកគ្រូ",
  "មិត្តភក្តិ",
];

export default function GuestsHubPage() {
  const router = useRouter();
  const [weddings, setWeddings] = useState<WeddingRecord[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("vibol-thida");
  const [guests, setGuests] = useState<GuestRecord[]>(defaultGuests as GuestRecord[]);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);

  const [singleName, setSingleName] = useState("");
  const [singleCategory, setSingleCategory] = useState<GuestRecord["category"]>("vip");
  const [bulkText, setBulkText] = useState("");
  const [bulkCategory, setBulkCategory] = useState<GuestRecord["category"]>("friend");
  const [mode, setMode] = useState<"single" | "bulk">("single");

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "sent" | "pending">("all");
  const [filterRsvp, setFilterRsvp] = useState<"all" | "attending" | "declined" | "no_reply">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<GuestRecord | null>(null);

  useEffect(() => {
    const urlSlug =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("slug") : null;

    fetch("/api/weddings")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setWeddings(data);
          if (urlSlug && data.some((w: WeddingRecord) => w.slug === urlSlug)) {
            setSelectedSlug(urlSlug);
          } else {
            const active = data.find((w: WeddingRecord) => w.active) || data[0];
            setSelectedSlug(active.slug);
          }
        }
      })
      .catch(() => {});

    fetch("/api/guests")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setGuests(data);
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

  const currentWeddingData: WeddingData = useMemo(() => {
    const found = weddings.find((w) => w.slug === selectedSlug);
    return found?.data || (defaultWeddingData as WeddingData);
  }, [weddings, selectedSlug]);

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  const getGuestUrl = (guestName: string) =>
    `${origin}/invite/${selectedSlug}?to=${encodeURIComponent(guestName.trim())}`;

  const getShareMessage = (guestName: string) => {
    const url = getGuestUrl(guestName);
    return `🌸 សិរីសួស្តីអាពាហ៍ពិពាហ៍ 🌸\n\nសូមគោរពអញ្ជើញ៖ ${guestName}\nចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយសក្នុងពិធីមង្គលការរវាង៖\n💍 ${currentWeddingData.couple.groom.km} & ${currentWeddingData.couple.bride.km}\n📍 ${currentWeddingData.venue.name.km}\n\nសូមចុចតំណភ្ជាប់ខាងក្រោមដើម្បីបើកធៀបការឌីជីថល៖\n👉 ${url}`;
  };

  const showToast = (text: string, ok = true) => {
    setToast({ ok, text });
    setTimeout(() => setToast(null), 2800);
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
        showToast(result?.error || "មិនអាចរក្សាទុកបញ្ជីភ្ញៀវបានទេ", false);
        return false;
      }
      return true;
    } catch {
      setGuests(previous);
      showToast("មានបញ្ហាការតភ្ជាប់ — មិនអាចរក្សាទុកបញ្ជីភ្ញៀវបានទេ", false);
      return false;
    }
  };

  const copyText = async (text: string, id: string, msg: string) => {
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
    setCopiedId(id);
    showToast(msg);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!singleName.trim()) {
      setFormError("សូមបញ្ចូលឈ្មោះភ្ញៀវ (Guest name is required)");
      return;
    }
    const newGuest: GuestRecord = {
      id: "g-" + Date.now(),
      weddingSlug: selectedSlug,
      name: singleName.trim(),
      category: singleCategory,
      sent: false,
      createdAt: new Date().toISOString(),
    };
    const ok = await persistGuests([newGuest, ...guests]);
    if (ok) {
      setSingleName("");
      showToast("បានបន្ថែមឈ្មោះភ្ញៀវ និងបង្កើត Link ជោគជ័យ!");
    }
  };

  const handleAddBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      setFormError("សូមបញ្ចូលឈ្មោះភ្ញៀវយ៉ាងតិចម្នាក់ (Enter at least one guest name)");
      return;
    }

    const created: GuestRecord[] = lines.map((name, idx) => ({
      id: `g-${Date.now()}-${idx}`,
      weddingSlug: selectedSlug,
      name,
      category: bulkCategory,
      sent: false,
      createdAt: new Date().toISOString(),
    }));

    const ok = await persistGuests([...created, ...guests]);
    if (ok) {
      setBulkText("");
      showToast(`បានបន្ថែមភ្ញៀវចំនួន ${created.length} នាក់ដោយជោគជ័យ!`);
    }
  };

  const toggleSent = (id: string) => {
    persistGuests(guests.map((g) => (g.id === id ? { ...g, sent: !g.sent } : g)));
  };

  const confirmAndDeleteGuest = async () => {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setConfirmDelete(null);
    const ok = await persistGuests(guests.filter((g) => g.id !== target.id));
    if (ok) showToast("បានលុបឈ្មោះភ្ញៀវ");
  };

  const eventGuests = useMemo(() => {
    return guests.filter((g) => g.weddingSlug === selectedSlug);
  }, [guests, selectedSlug]);

  const rsvpByGuestName = useMemo(() => {
    const map = new Map<string, RsvpRecord>();
    for (const r of rsvps) {
      const key = r.guestName.trim().toLowerCase();
      if (!map.has(key)) map.set(key, r);
    }
    return map;
  }, [rsvps]);

  const getGuestRsvp = (name: string): { status: "attending" | "declined" | "no_reply"; record?: RsvpRecord } => {
    const rec = rsvpByGuestName.get(name.trim().toLowerCase());
    if (!rec) return { status: "no_reply" };
    return { status: rec.attending === "no" ? "declined" : "attending", record: rec };
  };

  const filteredGuests = useMemo(() => {
    return eventGuests.filter((g) => {
      if (filterCategory !== "all" && g.category !== filterCategory) return false;
      if (filterStatus === "sent" && !g.sent) return false;
      if (filterStatus === "pending" && g.sent) return false;
      if (filterRsvp !== "all" && getGuestRsvp(g.name).status !== filterRsvp) return false;
      if (search.trim() && !g.name.toLowerCase().includes(search.trim().toLowerCase())) return false;
      return true;
    });
  }, [eventGuests, filterCategory, filterStatus, filterRsvp, search, rsvpByGuestName]);

  const stats = useMemo(() => {
    const total = eventGuests.length;
    const sent = eventGuests.filter((g) => g.sent).length;
    const attendingRsvps = rsvps.filter((r) => r.attending === "yes");
    const declinedRsvps = rsvps.filter((r) => r.attending === "no");
    const confirmedSeats = attendingRsvps.reduce((sum, r) => sum + (r.guestsCount || 0), 0);

    let noReply = 0;
    let guestAttending = 0;
    let guestDeclined = 0;
    for (const g of eventGuests) {
      const st = getGuestRsvp(g.name).status;
      if (st === "attending") guestAttending++;
      else if (st === "declined") guestDeclined++;
      else noReply++;
    }

    return {
      total,
      sent,
      pending: total - sent,
      confirmedSeats,
      totalReplies: rsvps.length,
      attendingCount: attendingRsvps.length,
      declinedCount: declinedRsvps.length,
      guestAttending,
      guestDeclined,
      noReply,
    };
  }, [eventGuests, rsvps, rsvpByGuestName]);

  const handleExportCsv = () => {
    const rows = [
      ["Name", "Category", "Status", "Personalized Link"],
      ...eventGuests.map((g) => [
        `"${g.name.replace(/"/g, '""')}"`,
        CATEGORY_MAP[g.category]?.labelKm || g.category,
        g.sent ? "Sent" : "Pending",
        `"${getGuestUrl(g.name)}"`,
      ]),
    ];
    const csv = "\uFEFF" + rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `guests-${selectedSlug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0c0f07] text-[#faf6ed] pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#d9b15a]/25 bg-[#171c0c]/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#d9b15a] to-[#8f6722] flex items-center justify-center text-[#12160a] shadow-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-moul text-sm sm:text-base text-[#f7e4a8]">
                មជ្ឈមណ្ឌលគ្រប់គ្រងភ្ញៀវ &amp; Link អញ្ជើញ
              </h1>
              <p className="text-[11px] text-[#a3ab7c]">
                Guest Link Dispatcher · បង្កើត ពិនិត្យ និងផ្ញើ Link ជូនភ្ញៀវម្នាក់ៗ
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#111509] border border-[#d9b15a]/40 text-xs text-[#f7e4a8]"
            >
              {weddings.map((w) => (
                <option key={w.slug} value={w.slug}>
                  {w.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#252e13] hover:bg-[#313d19] border border-[#d9b15a]/40 text-xs font-semibold text-[#f7e4a8] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#d9b15a]" />
              <span>Export CSV</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#c4963f] via-[#f2d992] to-[#c4963f] text-[#12160a] font-bold text-xs shadow-md hover:brightness-105"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>ត្រឡប់ទៅផ្ទាំងគ្រប់គ្រង (Admin Studio)</span>
            </Link>

            <button
              type="button"
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
                router.push("/login");
                router.refresh();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/35 text-xs font-semibold text-rose-200 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ចាកចេញ</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl border text-xs sm:text-sm font-medium shadow-2xl flex items-center gap-2 ${
            toast.ok
              ? "bg-emerald-950/95 border-emerald-400/50 text-emerald-100"
              : "bg-rose-950/95 border-rose-500/60 text-rose-100"
          }`}
        >
          <Sparkles className={`w-4 h-4 ${toast.ok ? "text-[#d9b15a]" : "text-rose-300"}`} />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-rose-500/40 bg-[#151b0c] p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-moul text-base text-[#f7e4a8]">បញ្ជាក់ការលុបឈ្មោះភ្ញៀវ</h3>
            <p className="text-xs sm:text-sm text-[#d6cca8]">
              តើលោកអ្នកពិតជាចង់លុប &ldquo;{confirmDelete.name}&rdquo; ចេញពីបញ្ជីភ្ញៀវមែនទេ?
            </p>
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl bg-[#222a12] text-xs font-semibold text-[#d6cca8] cursor-pointer"
              >
                បោះបង់ (Cancel)
              </button>
              <button
                type="button"
                onClick={confirmAndDeleteGuest}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white cursor-pointer"
              >
                លុបភ្ញៀវ (Delete)
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Stats Row — Confirmed Seats Separated from Number of Replies + No Reply */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          <div className="rounded-2xl bg-[#14190d] border border-white/[0.08] p-4 sm:p-5">
            <p className="text-[11px] text-[#959e74]">កៅអីបញ្ជាក់ (Confirmed Seats)</p>
            <p className="font-serif-en text-3xl font-bold text-emerald-300 mt-1">{stats.confirmedSeats}</p>
            <p className="text-[11px] text-[#7c845b] mt-0.5">ភ្ញៀវចូលរួមសរុប</p>
          </div>
          <div className="rounded-2xl bg-[#14190d] border border-white/[0.08] p-4 sm:p-5">
            <p className="text-[11px] text-[#959e74]">ការឆ្លើយតប (Replies)</p>
            <p className="font-serif-en text-3xl font-bold text-[#faf6ed] mt-1">{stats.totalReplies}</p>
            <p className="text-[11px] mt-0.5 flex flex-wrap gap-2">
              <span className="text-emerald-300">✓ {stats.attendingCount} ចូលរួម</span>
              <span className="text-rose-300">✕ {stats.declinedCount} មិនចូលរួម</span>
            </p>
          </div>
          <div className="rounded-2xl bg-[#14190d] border border-white/[0.08] p-4 sm:p-5">
            <p className="text-[11px] text-[#959e74]">មិនទាន់ឆ្លើយតប (No reply)</p>
            <p className="font-serif-en text-3xl font-bold text-[#faf6ed] mt-1">{stats.noReply}</p>
            <p className="text-[11px] text-[#7c845b] mt-0.5">ក្នុងចំណោម {stats.total} ភ្ញៀវ</p>
          </div>
          <div className="rounded-2xl bg-[#14190d] border border-white/[0.08] p-4 sm:p-5">
            <p className="text-[11px] text-[#959e74]">បានផ្ញើ Link (Sent)</p>
            <p className="font-serif-en text-3xl font-bold text-[#f3dfa6] mt-1">
              {stats.sent}/{stats.total}
            </p>
            <p className="text-[11px] text-[#7c845b] mt-0.5">នៅសល់ {stats.pending} មិនទាន់ផ្ញើ</p>
          </div>
        </div>

        {/* Add Guest Card (Single / Bulk) */}
        <div className="rounded-3xl border border-[#d9b15a]/35 bg-[#1a200e] p-6 shadow-xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#d9b15a]" />
              <h2 className="font-moul text-base text-[#f7e4a8]">បន្ថែមឈ្មោះភ្ញៀវ ដើម្បីបង្កើត Link ផ្ទាល់ខ្លួន</h2>
            </div>

            <div className="flex items-center rounded-xl bg-[#12160a] border border-[#d9b15a]/30 p-1">
              <button
                type="button"
                onClick={() => setMode("single")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  mode === "single" ? "bg-[#d9b15a] text-[#12160a]" : "text-[#c7be98]"
                }`}
              >
                បន្ថែមម្តងមួយ
              </button>
              <button
                type="button"
                onClick={() => setMode("bulk")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  mode === "bulk" ? "bg-[#d9b15a] text-[#12160a]" : "text-[#c7be98]"
                }`}
              >
                បន្ថែមច្រើននាក់ (Bulk)
              </button>
            </div>
          </div>

          {formError && (
            <div role="alert" className="rounded-xl border border-rose-500/45 bg-rose-950/55 px-4 py-2.5 text-xs text-rose-200">
              {formError}
            </div>
          )}

          {mode === "single" ? (
            <form onSubmit={handleAddSingle} noValidate className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {SALUTATIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() =>
                      setSingleName((prev) =>
                        `${s} ${prev.replace(
                          /^(ឯកឧត្តម|លោកជំទាវ|អ្នកឧកញ៉ា|លោកស្រី|លោកគ្រូ|អ្នកគ្រូ|លោក|អ្នកនាង|កញ្ញា|បងប្រុស|បងស្រី|មិត្តភក្តិ)\s*/,
                          ""
                        )}`
                      )
                    }
                    className="px-2.5 py-1 rounded-full bg-[#12160a] hover:bg-[#273014] border border-[#d9b15a]/30 text-xs text-[#e8d9a8] cursor-pointer"
                  >
                    + {s}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={singleName}
                  onChange={(e) => setSingleName(e.target.value)}
                  placeholder="បញ្ចូលឈ្មោះភ្ញៀវ (ឧ. លោក សុខ ដារ៉ា និងភរិយា)"
                  className="flex-1 px-4 py-3 rounded-xl bg-[#12160a] border border-[#d9b15a]/35 text-sm text-white placeholder-[#7c845b] focus:outline-none focus:border-[#d9b15a]"
                  required
                />
                <select
                  value={singleCategory}
                  onChange={(e) => setSingleCategory(e.target.value as GuestRecord["category"])}
                  className="px-4 py-3 rounded-xl bg-[#12160a] border border-[#d9b15a]/35 text-xs sm:text-sm text-white"
                >
                  {Object.entries(CATEGORY_MAP).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.labelKm}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#c4963f] via-[#f2d992] to-[#c4963f] text-[#12160a] font-bold text-sm cursor-pointer hover:brightness-105"
                >
                  <Plus className="w-4 h-4" />
                  <span>បង្កើត Link</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAddBulk} className="space-y-3">
              <textarea
                rows={4}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={"វាយឈ្មោះភ្ញៀវមួយបន្ទាត់ម្នាក់ ឧទាហរណ៍៖\nលោក សុខ ដារ៉ា និងភរិយា\nកញ្ញា ចាន់ ស្រីនាង\nបងប្រុស រតនៈ"}
                className="w-full px-4 py-3 rounded-xl bg-[#12160a] border border-[#d9b15a]/35 text-sm text-white placeholder-[#7c845b] focus:outline-none focus:border-[#d9b15a]"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <select
                  value={bulkCategory}
                  onChange={(e) => setBulkCategory(e.target.value as GuestRecord["category"])}
                  className="px-4 py-2.5 rounded-xl bg-[#12160a] border border-[#d9b15a]/35 text-xs text-white"
                >
                  {Object.entries(CATEGORY_MAP).map(([k, v]) => (
                    <option key={k} value={k}>
                      ក្រុម៖ {v.labelKm}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#c4963f] via-[#f2d992] to-[#c4963f] text-[#12160a] font-bold text-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>បន្ថែមឈ្មោះទាំងអស់</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Guest Directory & Links Table */}
        <div className="rounded-3xl border border-[#d9b15a]/30 bg-[#1a200e] p-6 space-y-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#9fa778] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ស្វែងរកឈ្មោះភ្ញៀវ..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#12160a] border border-[#d9b15a]/30 text-xs sm:text-sm text-white placeholder-[#7c845b]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-[#12160a] border border-[#d9b15a]/30 text-xs text-white"
              >
                <option value="all">គ្រប់ក្រុមភ្ញៀវ</option>
                {Object.entries(CATEGORY_MAP).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.labelKm}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as "all" | "sent" | "pending")}
                className="px-3 py-2.5 rounded-xl bg-[#12160a] border border-[#d9b15a]/30 text-xs text-white"
              >
                <option value="all">គ្រប់ស្ថានភាព</option>
                <option value="pending">មិនទាន់ផ្ញើ</option>
                <option value="sent">បានផ្ញើរួច</option>
              </select>
            </div>
          </div>

          {/* RSVP Status Filter Strip */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all" as const, label: `ទាំងអស់ (${stats.total})` },
              { id: "attending" as const, label: `✓ ចូលរួម (${stats.guestAttending})` },
              { id: "declined" as const, label: `✕ មិនអាចចូលរួម (${stats.guestDeclined})` },
              { id: "no_reply" as const, label: `○ មិនទាន់ឆ្លើយតប (${stats.noReply})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilterRsvp(item.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                  filterRsvp === item.id
                    ? "bg-[#242e16] border-[#cfa552]/55 text-[#f3dfa6]"
                    : "bg-[#0c1006] border-white/[0.08] text-[#959e74] hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Guest List Rows */}
          <div className="space-y-3">
            {filteredGuests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0c1006]/60 p-8 text-center">
                <p className="text-sm font-semibold text-[#dfd5b6]">
                  {eventGuests.length === 0
                    ? "មិនទាន់មានឈ្មោះភ្ញៀវក្នុងធៀបការនេះទេ"
                    : "មិនមានឈ្មោះភ្ញៀវត្រូវនឹងការស្វែងរកទេ"}
                </p>
              </div>
            ) : (
              filteredGuests.map((guest) => {
                const url = getGuestUrl(guest.name);
                const msg = getShareMessage(guest.name);
                const cat = CATEGORY_MAP[guest.category] || CATEGORY_MAP.other;
                const rsvpInfo = getGuestRsvp(guest.name);
                const isCopied = copiedId === `url-${guest.id}`;
                return (
                  <div
                    key={guest.id}
                    className="rounded-2xl bg-[#11160a] border border-white/[0.08] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-white/[0.18] transition-all"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-khmer-serif font-bold text-sm sm:text-base text-[#faf6ed] break-words">
                          {guest.name}
                        </span>
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full border ${cat.badge}`}>
                          {cat.labelKm}
                        </span>
                        {rsvpInfo.status === "attending" ? (
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full border bg-emerald-500/15 text-emerald-300 border-emerald-500/35 font-semibold">
                            ✓ ចូលរួម · {rsvpInfo.record?.guestsCount ?? 1} កៅអី
                          </span>
                        ) : rsvpInfo.status === "declined" ? (
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full border bg-rose-500/15 text-rose-300 border-rose-500/35 font-semibold">
                            ✕ មិនអាចចូលរួម (0 កៅអី)
                          </span>
                        ) : (
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full border bg-white/[0.04] text-[#9fa778] border-white/[0.12] font-medium">
                            ○ មិនទាន់ឆ្លើយតប (No reply)
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleSent(guest.id)}
                          className={`text-[10px] px-2.5 py-0.5 rounded-full border cursor-pointer transition-colors ${
                            guest.sent
                              ? "bg-sky-500/15 text-sky-300 border-sky-500/35"
                              : "bg-amber-500/12 text-amber-300 border-amber-500/35"
                          }`}
                        >
                          {guest.sent ? "✓ បានផ្ញើ Link" : "○ មិនទាន់ផ្ញើ"}
                        </button>
                      </div>
                      <p className="font-mono text-[11px] text-[#8f986c] truncate flex items-center gap-1.5">
                        <Link2 className="w-3 h-3 text-[#cfa552] shrink-0" />
                        <span className="truncate">{url}</span>
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => copyText(url, `url-${guest.id}`, `បានចម្លង Link របស់ ${guest.name}`)}
                        className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                          isCopied
                            ? "bg-emerald-500/20 border-emerald-400/45 text-emerald-200"
                            : "bg-[#222b15] hover:bg-[#2c381b] border-[#cfa552]/40 text-[#f3dfa6]"
                        }`}
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? "បានចម្លង!" : "Copy link"}</span>
                      </button>

                      <a
                        href={`/invite/${selectedSlug}?to=${encodeURIComponent(guest.name)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#18200f] hover:bg-[#222d15] border border-white/[0.1] text-[#d6cca8] text-xs font-medium"
                        title="ពិនិត្យមើលធៀបការភ្ញៀវនេះ"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>ពិនិត្យ</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => copyText(msg, `msg-${guest.id}`, `បានចម្លងសារអញ្ជើញរបស់ ${guest.name}`)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#18200f] hover:bg-[#222d15] border border-white/[0.1] text-[#d6cca8] text-xs font-medium cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5 text-[#cfa552]" />
                        <span>សារ+Link</span>
                      </button>

                      <a
                        href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(msg)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => !guest.sent && toggleSent(guest.id)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-sky-200 text-xs font-medium"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Telegram</span>
                      </a>

                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(msg)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => !guest.sent && toggleSent(guest.id)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-green-500/15 hover:bg-green-500/25 border border-green-400/35 text-green-200 text-xs font-medium"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setConfirmDelete(guest)}
                        className="p-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 cursor-pointer"
                        title="Delete guest"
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
      </main>
    </div>
  );
}
