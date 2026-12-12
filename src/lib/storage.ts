import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";

export function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.NETLIFY === "true" ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.VERCEL === "1"
  );
}

/**
 * Returns the writable path for a JSON data file.
 * On local/VPS hosts this uses `src/config/<filename>`.
 * On read-only serverless runtimes (Netlify/Vercel/Lambda) this uses `<tmpdir>/theapka-data/<filename>`.
 */
export function getWritableDataPath(filename: string): string {
  if (isServerlessRuntime()) {
    return path.join(os.tmpdir(), "theapka-data", filename);
  }
  return path.join(process.cwd(), "src", "config", filename);
}

/**
 * Reads a JSON data file, preferring the serverless runtime copy if written,
 * falling back to the bundled `src/config/<filename>`, and finally `fallback`.
 */
export function readJsonData<T>(filename: string, fallback: T): T {
  const candidates = isServerlessRuntime()
    ? [
        path.join(os.tmpdir(), "theapka-data", filename),
        path.join(process.cwd(), "src", "config", filename),
      ]
    : [path.join(process.cwd(), "src", "config", filename)];

  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
      }
    } catch {}
  }
  return fallback;
}

/**
 * Writes JSON atomically via temp file + rename to prevent corrupted files
 * if the process restarts mid-write.
 */
export function atomicWriteJson(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${filePath}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);
}

/**
 * Normalizes a wedding URL slug to URL-safe lowercase alphanumeric + hyphens.
 */
export function normalizeSlug(raw: string): string {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

/**
 * Trims and bounds a text field safely.
 */
export function sanitizeText(value: unknown, maxLength: number): string {
  return String(value ?? "")
    .trim()
    .slice(0, maxLength);
}

export type VerifiedImageExt = "jpg" | "png" | "webp" | "gif";

/**
 * Inspects actual file magic bytes to verify the true image format.
 */
export function detectImageFormat(buffer: Buffer): VerifiedImageExt | null {
  if (!buffer || buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }
  // GIF: GIF87a / GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return "gif";
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

/**
 * Computes sanitized attendee count: strictly 0 when declining, 1..20 when attending.
 */
export function computeRsvpGuestsCount(attending: "yes" | "no" | "maybe", rawCount: unknown): number {
  if (attending === "no") return 0;
  const parsed = Math.floor(Number(rawCount));
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(20, parsed);
}
