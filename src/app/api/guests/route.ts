import { NextResponse } from "next/server";
import defaultGuests from "@/config/guests.json";
import { requireAdminSession } from "@/lib/auth";
import { atomicWriteJson, getWritableDataPath, readJsonData, sanitizeText } from "@/lib/storage";

const guestsFilePath = getWritableDataPath("guests.json");
const VALID_CATEGORIES = new Set(["vip", "groom", "bride", "friend", "colleague", "other"]);

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = readJsonData("guests.json", defaultGuests);
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const updated = await req.json();
    if (!Array.isArray(updated)) {
      return NextResponse.json({ success: false, error: "Invalid guest payload" }, { status: 400 });
    }
    if (updated.length > 2000) {
      return NextResponse.json({ success: false, error: "Guest list exceeds maximum of 2,000 entries" }, { status: 400 });
    }

    const sanitized = updated.map((g: any, idx: number) => {
      const name = sanitizeText(g?.name, 120);
      if (!name) {
        throw new Error(`Guest at index ${idx} is missing a name`);
      }
      const cat = String(g?.category || "other");
      return {
        id: sanitizeText(g?.id, 80) || `g-${Date.now()}-${idx}`,
        weddingSlug: sanitizeText(g?.weddingSlug, 80) || undefined,
        name,
        category: VALID_CATEGORIES.has(cat) ? cat : "other",
        sent: Boolean(g?.sent),
        createdAt: sanitizeText(g?.createdAt, 40) || new Date().toISOString(),
        ...(g?.phone ? { phone: sanitizeText(g.phone, 40) } : {}),
        ...(g?.note ? { note: sanitizeText(g.note, 300) } : {}),
      };
    });

    atomicWriteJson(guestsFilePath, sanitized);
    return NextResponse.json({ success: true, count: sanitized.length, message: "Guests saved successfully" });
  } catch (error: any) {
    const status = String(error?.message || "").includes("missing a name") ? 400 : 500;
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to save guests" },
      { status }
    );
  }
}
