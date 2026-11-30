import type { Metadata } from "next";
import { OfferComposer } from "@/features/delegate";

export const metadata: Metadata = { title: "Créer une offre" };

export default function NewOfferPage() {
  return <OfferComposer />;
}
