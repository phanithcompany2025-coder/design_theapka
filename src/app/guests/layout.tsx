import React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "មជ្ឈមណ្ឌលគ្រប់គ្រងភ្ញៀវ & Link អញ្ជើញ · Guest Link Hub",
  description: "បង្កើត ពិនិត្យ និងគ្រប់គ្រងតំណភ្ជាប់អញ្ជើញភ្ញៀវផ្ទាល់ខ្លួនតាម Telegram និង WhatsApp",
};

export default async function GuestsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?next=/guests");
  }
  return <div className="min-h-screen bg-[#0c0f07] text-[#faf6ed]">{children}</div>;
}
