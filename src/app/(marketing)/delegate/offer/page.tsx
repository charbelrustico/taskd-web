import type { Metadata } from "next";
import { OfferComposer } from "@/features/delegate";
import { requireRole } from "@/features/auth/session";

export const metadata: Metadata = { title: "Créer une offre" };

export default async function NewOfferPage() {
  await requireRole("delegator");
  return <OfferComposer />;
}
