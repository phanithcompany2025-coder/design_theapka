import React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ផ្ទាំងគ្រប់គ្រងធៀបការឌីជីថល · E-Invitation Management Dashboard",
  description: "គ្រប់គ្រងព័ត៌មានធៀបការ ពិនិត្យមើលផ្ទាល់ បង្កើត Link ផ្ញើភ្ញៀវ និងតាមដានការឆ្លើយតប RSVP",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?next=/admin");
  }
  return <div className="min-h-screen bg-[#0c0f07] text-[#faf6ed]">{children}</div>;
}
