import type { Metadata } from "next";
import { OfferComposer } from "@/features/delegate";
import { requireRole } from "@/features/auth/session";
import { getOffer } from "@/features/delegate/api";

export const metadata: Metadata = { title: "Créer une offre" };

type Props = { searchParams: Promise<{ offerId?: string }> };

export default async function NewOfferPage({ searchParams }: Props) {
  await requireRole("delegator");
  const { offerId } = await searchParams;
  const offer = offerId ? await getOffer(offerId).catch(() => null) : null;

  const initialOffer = offer
    ? {
        name: String(offer.name ?? offer.title ?? ""),
        budgetMin: (offer.minBudget ?? offer.budgetMin) != null ? String(offer.minBudget ?? offer.budgetMin) : "",
        budgetMax: (offer.maxBudget ?? offer.budgetMax) != null ? String(offer.maxBudget ?? offer.budgetMax) : "",
        description: String(offer.description ?? ""),
      }
    : undefined;

  return <OfferComposer key={offerId ?? "new"} offerId={offerId} initialOffer={initialOffer} />;
}
