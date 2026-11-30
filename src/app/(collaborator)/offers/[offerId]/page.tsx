import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { OfferDetail, getOffer } from "@/features/offers";

type OfferPageProps = { params: Promise<{ offerId: string }> };

export async function generateMetadata({ params }: OfferPageProps): Promise<Metadata> {
  const { offerId } = await params;
  const offer = await getOffer(offerId);
  return { title: offer?.title ?? "Offre introuvable" };
}

export default async function OfferPage({ params }: OfferPageProps) {
  const { offerId } = await params;
  const offer = await getOffer(offerId);
  if (!offer) notFound();

  return (
    <PageShell>
      <OfferDetail offer={offer} />
    </PageShell>
  );
}
