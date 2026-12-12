import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import defaultRsvps from "@/config/rsvps.json";

const rsvpsFilePath = path.join(process.cwd(), "src", "config", "rsvps.json");

function readRsvps(): any[] {
  try {
    if (fs.existsSync(rsvpsFilePath)) {
      return JSON.parse(fs.readFileSync(rsvpsFilePath, "utf8"));
    }
  } catch {}
  return Array.isArray(defaultRsvps) ? defaultRsvps : [];
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const list = readRsvps();
  const filtered = slug ? list.filter((r) => !r.weddingSlug || r.weddingSlug === slug) : list;
  return NextResponse.json(filtered, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const list = readRsvps();

    if (body.action === "delete" && body.id) {
      const updated = list.filter((r) => r.id !== body.id);
      fs.writeFileSync(rsvpsFilePath, JSON.stringify(updated, null, 2), "utf8");
      return NextResponse.json({ success: true, rsvps: updated });
    }

    const guestName = String(body.guestName || "").trim();
    if (!guestName) {
      return NextResponse.json({ success: false, error: "សូមបញ្ចូលឈ្មោះរបស់លោកអ្នក" }, { status: 400 });
    }

    const newEntry = {
      id: "rsvp-" + Date.now(),
      weddingSlug: body.weddingSlug || "vibol-thida",
      guestName,
      attending: body.attending === "no" ? "no" : body.attending === "maybe" ? "maybe" : "yes",
      guestsCount: Math.max(1, Math.min(20, Number(body.guestsCount) || 1)),
      wish: String(body.wish || "").trim(),
      createdAt: new Date().toISOString(),
    };

    const updated = [newEntry, ...list];
    fs.writeFileSync(rsvpsFilePath, JSON.stringify(updated, null, 2), "utf8");
    return NextResponse.json({ success: true, rsvp: newEntry, rsvps: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to save RSVP" },
      { status: 500 }
    );
  }
}
