import { NextResponse } from "next/server";
import { getAuditLog, getServerSession } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        id: session.sub,
        username: session.username,
        displayName: session.displayName,
        role: session.role,
        expiresAt: new Date(session.exp * 1000).toISOString(),
      },
      auditLog: getAuditLog(20),
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
