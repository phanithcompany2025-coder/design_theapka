import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import defaultGuests from "@/config/guests.json";
import { requireAdminSession } from "@/lib/auth";

const guestsFilePath = path.join(process.cwd(), "src", "config", "guests.json");

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    if (fs.existsSync(guestsFilePath)) {
      const data = fs.readFileSync(guestsFilePath, "utf8");
      return NextResponse.json(JSON.parse(data), {
        headers: { "Cache-Control": "no-store, max-age=0" },
      });
    }
    return NextResponse.json(defaultGuests);
  } catch {
    return NextResponse.json(defaultGuests);
  }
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
    fs.writeFileSync(guestsFilePath, JSON.stringify(updated, null, 2), "utf8");
    return NextResponse.json({ success: true, message: "Guests saved successfully" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to save guests" },
      { status: 500 }
    );
  }
}
