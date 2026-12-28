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
  const o = offer as Record<string, unknown> | null;

  const initialOffer = o
    ? {
        name: String(o.name ?? o.title ?? ""),
        budgetMin: o.minBudget != null || o.budgetMin != null ? String(o.minBudget ?? o.budgetMin ?? "") : "",
        budgetMax: o.maxBudget != null || o.budgetMax != null ? String(o.maxBudget ?? o.budgetMax ?? "") : "",
        description: String(o.description ?? ""),
      }
    : undefined;

  return <OfferComposer key={offerId ?? "new"} offerId={offerId} initialOffer={initialOffer} />;
}
