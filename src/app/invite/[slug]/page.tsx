import React from "react";
import WeddingInvitationView from "@/components/WeddingInvitationView";
import { getActiveWedding, getWeddingBySlug } from "@/lib/weddings";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const wedding = getWeddingBySlug(slug) || getActiveWedding();
  const groom = wedding?.data?.couple?.groom?.km || "កូនកំលោះ";
  const bride = wedding?.data?.couple?.bride?.km || "កូនក្រមុំ";

  return {
    title: `សិរីសួស្តីអាពាហ៍ពិពាហ៍ · ${groom} & ${bride}`,
    description: `សូមគោរពអញ្ជើញចូលរួមពិធីអាពាហ៍ពិពាហ៍ ${groom} & ${bride}`,
  };
}

export default async function SlugInvitePage({ params }: Props) {
  const { slug } = await params;
  const wedding = getWeddingBySlug(slug) || getActiveWedding();
  return <WeddingInvitationView initialConfig={wedding.data} weddingSlug={wedding.slug} />;
}
