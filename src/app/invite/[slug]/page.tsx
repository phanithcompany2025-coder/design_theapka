import React from "react";
import { notFound } from "next/navigation";
import WeddingInvitationView from "@/components/WeddingInvitationView";
import { getWeddingBySlug } from "@/lib/weddings";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const wedding = getWeddingBySlug(slug);

  if (!wedding) {
    return {
      title: "រកមិនឃើញធៀបការ · Invitation Not Found",
      description: "តំណភ្ជាប់ធៀបការនេះមិនត្រឹមត្រូវ ឬមិនមានក្នុងប្រព័ន្ធទេ។",
      robots: { index: false, follow: false },
    };
  }

  const groomKm = wedding.data.couple.groom.km;
  const brideKm = wedding.data.couple.bride.km;
  const groomEn = wedding.data.couple.groom.en;
  const brideEn = wedding.data.couple.bride.en;
  const venueKm = wedding.data.venue.name.km;
  const ogImage = wedding.data.coupleImage || wedding.data.heroImage || "/img/hero-1280.webp";

  const title = `សិរីសួស្តីអាពាហ៍ពិពាហ៍ · ${groomKm} & ${brideKm}`;
  const description = `សូមគោរពអញ្ជើញចូលរួមពិធីអាពាហ៍ពិពាហ៍ ${groomKm} & ${brideKm} (${groomEn} & ${brideEn}) · ${venueKm}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1280,
          height: 720,
          alt: `${groomKm} & ${brideKm}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function SlugInvitePage({ params }: Props) {
  const { slug } = await params;
  const wedding = getWeddingBySlug(slug);

  // Never fall back to another couple's wedding on an invalid slug
  if (!wedding) {
    notFound();
  }

  return <WeddingInvitationView initialConfig={wedding.data} weddingSlug={wedding.slug} />;
}
