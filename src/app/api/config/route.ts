import { NextResponse } from "next/server";
import defaultData from "@/config/wedding-data.json";
import { requireAdminSession } from "@/lib/auth";
import { atomicWriteJson, getWritableDataPath, readJsonData } from "@/lib/storage";

const configPath = getWritableDataPath("wedding-data.json");

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = readJsonData("wedding-data.json", defaultData);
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
    if (!updated || typeof updated !== "object" || !updated.couple) {
      return NextResponse.json({ success: false, error: "Invalid configuration payload" }, { status: 400 });
    }
    atomicWriteJson(configPath, updated);
    return NextResponse.json({ success: true, message: "Configuration saved successfully" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to save configuration" },
      { status: 500 }
    );
  }
}
