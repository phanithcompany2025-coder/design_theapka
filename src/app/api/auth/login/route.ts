import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  appendAuditLog,
  checkLoginRateLimit,
  clearLoginFailures,
  extractClientIp,
  getAdminUsers,
  recordLoginFailure,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";

export async function POST(req: Request) {
  const ip = extractClientIp(req);
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const rememberMe = Boolean(body.rememberMe);

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: "សូមបញ្ចូលឈ្មោះគណនី និងពាក្យសម្ងាត់ (Username & password required)" },
        { status: 400 }
      );
    }

    const rateKey = `${ip}:${username.toLowerCase()}`;
    const rate = checkLoginRateLimit(rateKey);
    if (!rate.allowed) {
      const mins = Math.ceil(rate.retryAfterSeconds / 60);
      appendAuditLog({
        event: "LOGIN_LOCKED",
        username,
        ip,
        detail: `Blocked by brute-force protection (${mins}m remaining)`,
      });
      return NextResponse.json(
        {
          success: false,
          locked: true,
          retryAfterSeconds: rate.retryAfterSeconds,
          error: `គណនីត្រូវបានផ្អាកបណ្តោះអាសន្នដោយសារព្យាយាមខុសច្រើនដង។ សូមរង់ចាំ ${mins} នាទីទៀត។`,
        },
        { status: 429 }
      );
    }

    const users = getAdminUsers();
    const user = users.find((u) => u.username.toLowerCase() === username.toLowerCase());

    if (!user || !verifyPassword(password, user.passwordHash)) {
      const failure = recordLoginFailure(rateKey);
      appendAuditLog({
        event: "LOGIN_FAILED",
        username,
        ip,
        detail: failure.locked
          ? "Invalid credentials — account temporarily locked (5/5)"
          : `Invalid credentials (${failure.remainingAttempts} attempts left)`,
      });

      return NextResponse.json(
        {
          success: false,
          locked: failure.locked,
          remainingAttempts: failure.remainingAttempts,
          error: failure.locked
            ? "ព្យាយាមចូលខុស ៥ ដង! គណនីត្រូវបានចាក់សោ ១៥ នាទីដើម្បីសុវត្ថិភាព។"
            : `ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ (នៅសល់ ${failure.remainingAttempts} ដងទៀត)`,
        },
        { status: failure.locked ? 429 : 401 }
      );
    }

    // Valid login!
    clearLoginFailures(rateKey);
    const ttlSeconds = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 12;
    const token = signSessionToken(user, ttlSeconds);

    appendAuditLog({
      event: "LOGIN_SUCCESS",
      username: user.username,
      ip,
      detail: rememberMe ? "Authenticated (7-day session)" : "Authenticated (12-hour session)",
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: ttlSeconds,
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Authentication error" },
      { status: 500 }
    );
  }
}
