import React from "react";

export const metadata = {
  title: "ផ្ទាំងគ្រប់គ្រងធៀបការឌីជីថល · E-Invitation Management Dashboard",
  description: "គ្រប់គ្រងព័ត៌មានធៀបការ ពិនិត្យមើលផ្ទាល់ បង្កើត Link ផ្ញើភ្ញៀវ និងតាមដានការឆ្លើយតប RSVP",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-[#12160a] text-[#faf6ed]">{children}</div>;
}
