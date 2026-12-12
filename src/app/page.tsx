import React from "react";
import { redirect } from "next/navigation";
import AdminStudioDashboard from "@/components/AdminStudioDashboard";
import { getServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ផ្ទាំងគ្រប់គ្រងធៀបការឌីជីថល · Royal E-Invitation Studio",
  description: "ប្រព័ន្ធគ្រប់គ្រងធៀបការឌីជីថល បង្កើត Link ផ្ញើភ្ញៀវ ពិនិត្យផ្ទាល់ និងតាមដាន RSVP",
};

export default async function HomePage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  return <AdminStudioDashboard />;
}
