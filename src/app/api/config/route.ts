import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import defaultData from "@/config/wedding-data.json";
import { requireAdminSession } from "@/lib/auth";

const configPath = path.join(process.cwd(), "src", "config", "wedding-data.json");

export async function GET() {
  try {
    if (fs.existsSync(configPath)) {
      const data = fs.readFileSync(configPath, "utf8");
      return NextResponse.json(JSON.parse(data), {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      });
    }
    return NextResponse.json(defaultData);
  } catch (error) {
    return NextResponse.json(defaultData);
  }
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const updated = await req.json();
    fs.writeFileSync(configPath, JSON.stringify(updated, null, 2), "utf8");
    return NextResponse.json({ success: true, message: "Configuration saved successfully" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to save configuration" },
      { status: 500 }
    );
  }
}
