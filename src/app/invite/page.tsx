import React from "react";
import WeddingInvitationView from "@/components/WeddingInvitationView";
import { getActiveWedding } from "@/lib/weddings";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const wedding = getActiveWedding();
  const groomKm = wedding?.data?.couple?.groom?.km || "កូនកំលោះ";
  const brideKm = wedding?.data?.couple?.bride?.km || "កូនក្រមុំ";
  const groomEn = wedding?.data?.couple?.groom?.en || "Groom";
  const brideEn = wedding?.data?.couple?.bride?.en || "Bride";
  const venueKm = wedding?.data?.venue?.name?.km || "";
  const ogImage = wedding?.data?.coupleImage || wedding?.data?.heroImage || "/img/hero-1280.webp";

  const title = `សិរីសួស្តីអាពាហ៍ពិពាហ៍ · ${groomKm} & ${brideKm}`;
  const description = `សូមគោរពអញ្ជើញចូលរួមពិធីអាពាហ៍ពិពាហ៍ ${groomKm} & ${brideKm} (${groomEn} & ${brideEn})${venueKm ? ` · ${venueKm}` : ""}`;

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

export default function InviteIndexPage() {
  const wedding = getActiveWedding();
  return <WeddingInvitationView initialConfig={wedding.data} weddingSlug={wedding.slug} />;
}
