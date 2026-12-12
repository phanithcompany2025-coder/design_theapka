import { NextResponse } from "next/server";
import defaultRsvps from "@/config/rsvps.json";
import { requireAdminSession } from "@/lib/auth";
import { getWeddingBySlug } from "@/lib/weddings";
import { atomicWriteJson, computeRsvpGuestsCount, getWritableDataPath, readJsonData, sanitizeText } from "@/lib/storage";

const rsvpsFilePath = getWritableDataPath("rsvps.json");

function readRsvps(): any[] {
  const parsed = readJsonData<any[]>("rsvps.json", Array.isArray(defaultRsvps) ? defaultRsvps : []);
  return Array.isArray(parsed) ? parsed : [];
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = sanitizeText(searchParams.get("slug"), 80);

  // Reading ALL RSVPs without a wedding slug is an admin-only operation
  if (!slug) {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(readRsvps(), {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  }

  // Strictly scope RSVPs to the exact wedding slug (never bleed slugless or other weddings' records)
  const list = readRsvps();
  const filtered = list.filter((r) => r.weddingSlug === slug);
  return NextResponse.json(filtered, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const list = readRsvps();

    // Deleting an RSVP is strictly Admin-only
    if (body?.action === "delete") {
      const session = await requireAdminSession();
      if (!session) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }
      const targetId = sanitizeText(body.id, 100);
      if (!targetId) {
        return NextResponse.json({ success: false, error: "Missing RSVP id" }, { status: 400 });
      }
      const exists = list.some((r) => r.id === targetId);
      if (!exists) {
        return NextResponse.json({ success: false, error: "RSVP not found" }, { status: 404 });
      }
      const updated = list.filter((r) => r.id !== targetId);
      atomicWriteJson(rsvpsFilePath, updated);
      return NextResponse.json({ success: true, deletedId: targetId });
    }

    // Public guest RSVP submission: must belong to an existing wedding
    const weddingSlug = sanitizeText(body?.weddingSlug, 80);
    if (!weddingSlug) {
      return NextResponse.json(
        { success: false, error: "សូមបញ្ជាក់លេខសម្គាល់ធៀបការ (Missing weddingSlug)" },
        { status: 400 }
      );
    }

    const wedding = getWeddingBySlug(weddingSlug);
    if (!wedding) {
      return NextResponse.json(
        { success: false, error: "រកមិនឃើញធៀបការនេះទេ (Wedding not found)" },
        { status: 404 }
      );
    }

    const guestName = sanitizeText(body?.guestName, 120);
    if (!guestName) {
      return NextResponse.json(
        { success: false, error: "សូមបញ្ចូលឈ្មោះរបស់លោកអ្នក (Guest name is required)" },
        { status: 400 }
      );
    }

    const attending: "yes" | "no" | "maybe" =
      body?.attending === "no" ? "no" : body?.attending === "maybe" ? "maybe" : "yes";
    const guestsCount = computeRsvpGuestsCount(attending, body?.guestsCount);

    const newEntry = {
      id: "rsvp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      weddingSlug: wedding.slug,
      guestName,
      attending,
      guestsCount,
      wish: sanitizeText(body?.wish, 600),
      createdAt: new Date().toISOString(),
    };

    const updated = [newEntry, ...list];
    atomicWriteJson(rsvpsFilePath, updated);

    // Return only the created record (never expose other weddings' RSVPs)
    return NextResponse.json({ success: true, rsvp: newEntry }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to save RSVP" },
      { status: 500 }
    );
  }
}
