import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { requireAdminSession } from "@/lib/auth";
import { detectImageFormat, isServerlessRuntime } from "@/lib/storage";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ success: false, error: "សូមជ្រើសរើសរូបភាព (No file provided)" }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ success: false, error: "ឯកសារទទេ (Empty file)" }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: "ទំហំរូបភាពធំជាង 5MB (File exceeds 5MB limit)" },
        { status: 400 }
      );
    }

    const declaredExt = MIME_TO_EXT[file.type];
    if (!declaredExt) {
      return NextResponse.json(
        { success: false, error: "អនុញ្ញាតតែ JPG, PNG, WEBP ឬ GIF ប៉ុណ្ណោះ (Unsupported file type)" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Strictly verify actual magic bytes match a valid image signature
    const detectedExt = detectImageFormat(buffer);
    if (!detectedExt) {
      return NextResponse.json(
        { success: false, error: "ឯកសារមិនមែនជារូបភាពត្រឹមត្រូវទេ (Invalid image signature)" },
        { status: 400 }
      );
    }

    // On serverless runtimes (Netlify/Vercel), public/ is read-only — return a safe data URI
    if (isServerlessRuntime()) {
      const mimeByExt: Record<string, string> = {
        jpg: "image/jpeg",
        png: "image/png",
        webp: "image/webp",
        gif: "image/gif",
      };
      const dataUrl = `data:${mimeByExt[detectedExt] || "image/png"};base64,${buffer.toString("base64")}`;
      return NextResponse.json({ success: true, url: dataUrl, format: detectedExt }, { status: 201 });
    }

    // Use the verified magic-byte extension rather than trusting client filename
    const filename = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${detectedExt}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    fs.writeFileSync(path.join(uploadsDir, filename), buffer);
    return NextResponse.json({ success: true, url: `/uploads/${filename}`, format: detectedExt }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Upload failed" },
      { status: 500 }
    );
  }
}
