import React from "react";
import WeddingInvitationView from "@/components/WeddingInvitationView";
import { getActiveWedding } from "@/lib/weddings";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const wedding = getActiveWedding();
  const groom = wedding?.data?.couple?.groom?.km || "កូនកំលោះ";
  const bride = wedding?.data?.couple?.bride?.km || "កូនក្រមុំ";

  return {
    title: `សិរីសួស្តីអាពាហ៍ពិពាហ៍ · ${groom} & ${bride}`,
    description: `សូមគោរពអញ្ជើញចូលរួមពិធីអាពាហ៍ពិពាហ៍ ${groom} & ${bride}`,
  };
}

export default function InviteIndexPage() {
  const wedding = getActiveWedding();
  return <WeddingInvitationView initialConfig={wedding.data} weddingSlug={wedding.slug} />;
}
