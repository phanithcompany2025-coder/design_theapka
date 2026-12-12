import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import { getWritableDataPath, isServerlessRuntime } from "@/lib/storage";

export const SESSION_COOKIE_NAME = "royal_studio_session";

const secretFilePath = getWritableDataPath("security-secret.json");
const usersFilePath = getWritableDataPath("auth-users.json");
const auditFilePath = getWritableDataPath("audit-log.json");
const configDir = path.dirname(secretFilePath);

export interface AdminUserRecord {
  id: string;
  username: string;
  displayName: string;
  role: "superadmin" | "admin";
  passwordHash: string; // format: scrypt:<saltHex>:<hashHex>
  updatedAt: string;
}

export interface SessionPayload {
  sub: string;
  username: string;
  displayName: string;
  role: string;
  iat: number;
  exp: number;
  jti: string;
}

export interface AuditEntry {
  id: string;
  event: "LOGIN_SUCCESS" | "LOGIN_FAILED" | "LOGIN_LOCKED" | "LOGOUT" | "PASSWORD_CHANGED";
  username: string;
  ip: string;
  detail: string;
  timestamp: string;
}

// =========================================================================
// 1. PERSISTENT 256-BIT SIGNING SECRET (Env or local gitignored file)
// =========================================================================
export function getSigningSecret(): string {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32) {
    return process.env.AUTH_SECRET;
  }
  try {
    if (fs.existsSync(secretFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(secretFilePath, "utf8"));
      if (parsed?.secret && typeof parsed.secret === "string" && parsed.secret.length >= 32) {
        return parsed.secret;
      }
    }
  } catch {}

  const generated = isServerlessRuntime()
    ? crypto.createHash("sha256").update(`theapka-fallback-${process.env.SITE_ID || process.env.URL || "local"}`).digest("hex")
    : crypto.randomBytes(48).toString("hex");
  try {
    fs.mkdirSync(configDir, { recursive: true });
    fs.writeFileSync(
      secretFilePath,
      JSON.stringify({ secret: generated, createdAt: new Date().toISOString() }, null, 2),
      "utf8"
    );
  } catch {}
  return generated;
}

// =========================================================================
// 2. SCRYPT PASSWORD HASHING (Constant-time verification)
// =========================================================================
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const parts = storedHash.split(":");
    if (parts.length !== 3 || parts[0] !== "scrypt") return false;
    const [, salt, originalHex] = parts;
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, "hex");
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

export function validatePasswordStrength(password: string): { valid: boolean; reason?: string } {
  if (password.length < 8) {
    return { valid: false, reason: "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួអក្សរ (Minimum 8 characters)" };
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return {
      valid: false,
      reason: "ត្រូវមានអក្សរធំ អក្សរតូច និងលេខ (Must include uppercase, lowercase & number)",
    };
  }
  return { valid: true };
}

// =========================================================================
// 3. ADMIN USERS STORE (Auto-seeded on first run)
// =========================================================================
export function getAdminUsers(): AdminUserRecord[] {
  try {
    if (fs.existsSync(usersFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(usersFilePath, "utf8"));
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as AdminUserRecord[];
      }
    }
  } catch {}

  const defaultUsername = process.env.ADMIN_USERNAME || "admin";
  const defaultPassword = process.env.ADMIN_PASSWORD || "Admin@2026!";

  const seeded: AdminUserRecord[] = [
    {
      id: "usr-superadmin-1",
      username: defaultUsername,
      displayName: "Royal Studio Administrator",
      role: "superadmin",
      passwordHash: hashPassword(defaultPassword),
      updatedAt: new Date().toISOString(),
    },
  ];

  try {
    fs.mkdirSync(configDir, { recursive: true });
    fs.writeFileSync(usersFilePath, JSON.stringify(seeded, null, 2), "utf8");
  } catch {}
  return seeded;
}

export function saveAdminUsers(users: AdminUserRecord[]): void {
  fs.mkdirSync(configDir, { recursive: true });
  fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2), "utf8");
}

// =========================================================================
// 4. HMAC-SHA256 SIGNED SESSION TOKENS
// =========================================================================
function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlDecode(input: string): string {
  let str = input.replace(/-/g, "+").replace(/_/g, "/");
  while (str.length % 4) str += "=";
  return Buffer.from(str, "base64").toString("utf8");
}

export function signSessionToken(user: AdminUserRecord, ttlSeconds = 60 * 60 * 12): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    iat: now,
    exp: now + ttlSeconds,
    jti: crypto.randomBytes(12).toString("hex"),
  };

  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest();
  const encodedSig = base64UrlEncode(sig);

  return `${encodedPayload}.${encodedSig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, encodedSig] = parts;
  try {
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(encodedPayload)
      .digest();
    const expectedEncoded = base64UrlEncode(expectedSig);

    const a = Buffer.from(encodedSig);
    const b = Buffer.from(expectedEncoded);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp < now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<SessionPayload | null> {
  const session = await getServerSession();
  if (!session) return null;
  return session;
}

// =========================================================================
// 5. BRUTE-FORCE RATE LIMITER (5 failures -> 15 min lockout)
// =========================================================================
interface RateBucket {
  failures: number;
  firstFailureAt: number;
  lockedUntil: number;
}

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

const globalBuckets = (globalThis as any).__royalRateBuckets || new Map<string, RateBucket>();
(globalThis as any).__royalRateBuckets = globalBuckets;

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
} {
  const now = Date.now();
  const bucket: RateBucket | undefined = globalBuckets.get(key);
  if (!bucket) {
    return { allowed: true, retryAfterSeconds: 0, remainingAttempts: MAX_ATTEMPTS };
  }

  if (bucket.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((bucket.lockedUntil - now) / 1000),
      remainingAttempts: 0,
    };
  }

  if (now - bucket.firstFailureAt > WINDOW_MS) {
    globalBuckets.delete(key);
    return { allowed: true, retryAfterSeconds: 0, remainingAttempts: MAX_ATTEMPTS };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remainingAttempts: Math.max(0, MAX_ATTEMPTS - bucket.failures),
  };
}

export function recordLoginFailure(key: string): { locked: boolean; remainingAttempts: number } {
  const now = Date.now();
  const existing: RateBucket | undefined = globalBuckets.get(key);
  let bucket: RateBucket;

  if (!existing || now - existing.firstFailureAt > WINDOW_MS) {
    bucket = { failures: 1, firstFailureAt: now, lockedUntil: 0 };
  } else {
    bucket = { ...existing, failures: existing.failures + 1 };
  }

  if (bucket.failures >= MAX_ATTEMPTS) {
    bucket.lockedUntil = now + LOCKOUT_MS;
  }

  globalBuckets.set(key, bucket);
  return {
    locked: bucket.lockedUntil > now,
    remainingAttempts: Math.max(0, MAX_ATTEMPTS - bucket.failures),
  };
}

export function clearLoginFailures(key: string): void {
  globalBuckets.delete(key);
}

// =========================================================================
// 6. SECURITY AUDIT LOG
// =========================================================================
export function getAuditLog(limit = 30): AuditEntry[] {
  try {
    if (fs.existsSync(auditFilePath)) {
      const list = JSON.parse(fs.readFileSync(auditFilePath, "utf8"));
      if (Array.isArray(list)) return list.slice(0, limit);
    }
  } catch {}
  return [];
}

export function appendAuditLog(entry: Omit<AuditEntry, "id" | "timestamp">): void {
  try {
    const list = getAuditLog(100);
    const full: AuditEntry = {
      id: "aud-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      timestamp: new Date().toISOString(),
      ...entry,
    };
    const next = [full, ...list].slice(0, 100);
    fs.mkdirSync(configDir, { recursive: true });
    fs.writeFileSync(auditFilePath, JSON.stringify(next, null, 2), "utf8");
  } catch {}
}

export function extractClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}
