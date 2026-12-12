import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  appendAuditLog,
  extractClientIp,
  getAdminUsers,
  hashPassword,
  requireAdminSession,
  saveAdminUsers,
  signSessionToken,
  validatePasswordStrength,
  verifyPassword,
} from "@/lib/auth";

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    const newUsername = String(body.newUsername || "").trim();

    const users = getAdminUsers();
    const idx = users.findIndex((u) => u.id === session.sub || u.username === session.username);
    if (idx === -1) {
      return NextResponse.json({ success: false, error: "Account not found" }, { status: 404 });
    }

    const user = users[idx];
    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return NextResponse.json(
        { success: false, error: "ពាក្យសម្ងាត់បច្ចុប្បន្នមិនត្រឹមត្រូវទេ (Current password incorrect)" },
        { status: 400 }
      );
    }

    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      return NextResponse.json({ success: false, error: strength.reason }, { status: 400 });
    }

    const updatedUser = {
      ...user,
      username: newUsername || user.username,
      passwordHash: hashPassword(newPassword),
      updatedAt: new Date().toISOString(),
    };
    users[idx] = updatedUser;
    saveAdminUsers(users);

    appendAuditLog({
      event: "PASSWORD_CHANGED",
      username: updatedUser.username,
      ip: extractClientIp(req),
      detail: "Admin password updated and session rotated",
    });

    const newToken = signSessionToken(updatedUser, 60 * 60 * 12);
    const response = NextResponse.json({
      success: true,
      message: "បានផ្លាស់ប្តូរពាក្យសម្ងាត់ដោយជោគជ័យ!",
      user: {
        id: updatedUser.id,
        username: updatedUser.username,
        displayName: updatedUser.displayName,
        role: updatedUser.role,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, newToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to update password" },
      { status: 500 }
    );
  }
}
