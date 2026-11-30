import type { Metadata } from "next";
import { Suspense } from "react";
import { OfferFilters } from "@/components/OfferFilters";
import { PageShell } from "@/components/PageShell";
import { OfferList, searchOffers } from "@/features/offers";
import { SKILL_FILTERS } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Offres" };

const PAGE_SIZE = 3;
const MAX_LIMIT = 30;

type OffersPageProps = {
  searchParams: Promise<{ q?: string; skill?: string; limit?: string }>;
};

export default async function OffersPage({ searchParams }: OffersPageProps) {
  const filters = await searchParams;
  const requestedLimit = Number.parseInt(filters.limit ?? "", 10);
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, PAGE_SIZE), MAX_LIMIT) : PAGE_SIZE;

  const { items, total } = await searchOffers({ q: filters.q, skill: filters.skill, limit });

  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.skill) params.set("skill", filters.skill);
  params.set("limit", String(limit + PAGE_SIZE));
  const moreHref = total > items.length ? `/offers?${params.toString()}` : undefined;

  return (
    <PageShell title="Faites vous remarquer dès le premier instant et prenez le devant">
      <Suspense fallback={null}>
        <OfferFilters skills={SKILL_FILTERS} />
      </Suspense>
      <OfferList offers={items} moreHref={moreHref} />
    </PageShell>
  );
}
