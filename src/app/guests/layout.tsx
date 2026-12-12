import React from "react";

export const metadata = {
  title: "មជ្ឈមណ្ឌលគ្រប់គ្រងភ្ញៀវ & Link អញ្ជើញ · Guest Link Hub",
  description: "បង្កើត ពិនិត្យ និងគ្រប់គ្រងតំណភ្ជាប់អញ្ជើញភ្ញៀវផ្ទាល់ខ្លួនតាម Telegram និង WhatsApp",
};

export default function GuestsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-[#12160a] text-[#faf6ed]">{children}</div>;
}
