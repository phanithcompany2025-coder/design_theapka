import React from "react";
import { redirect } from "next/navigation";
import AdminStudioDashboard from "@/components/AdminStudioDashboard";
import { getServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?next=/admin");
  }
  return <AdminStudioDashboard />;
}
