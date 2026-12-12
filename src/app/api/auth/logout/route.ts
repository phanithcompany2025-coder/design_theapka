import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  appendAuditLog,
  extractClientIp,
  getServerSession,
} from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getServerSession();
  const ip = extractClientIp(req);

  if (session) {
    appendAuditLog({
      event: "LOGOUT",
      username: session.username,
      ip,
      detail: "Signed out cleanly",
    });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
