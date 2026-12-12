import type { Metadata } from "next";
import "./globals.css";

const siteUrl =
  process.env.URL ||
  process.env.DEPLOY_PRIME_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "សិរីសួស្តីអាពាហ៍ពិពាហ៍ · Khmer Royal Digital E-Invitation",
  description: "ប្រព័ន្ធធៀបការឌីជីថល និងផ្ទាំងគ្រប់គ្រងភ្ញៀវ · Luxury Khmer Digital Wedding E-Invitation & Management Platform",
  openGraph: {
    title: "សិរីសួស្តីអាពាហ៍ពិពាហ៍ · Digital Wedding Invitation",
    description: "សូមគោរពអញ្ជើញចូលរួមពិធីអាពាហ៍ពិពាហ៍ · You are warmly invited to our wedding celebration",
    images: [
      {
        url: "/img/hero-1280.webp",
        width: 1280,
        height: 720,
        alt: "Wedding E-Invitation",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="km" suppressHydrationWarning>
      <body className="bg-[#171c0c] text-[#faf6ed] antialiased selection:bg-[#d9b15a]/30 selection:text-[#f7e4a8]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
