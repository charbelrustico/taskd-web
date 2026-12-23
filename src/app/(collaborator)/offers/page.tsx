import type { Metadata } from "next";
import { Suspense } from "react";
import { OfferFilters } from "@/components/OfferFilters";
import { PageShell } from "@/components/PageShell";
import { OfferList, searchOffers } from "@/features/offers";
import { listSkills } from "@/features/offers/api";

export const metadata: Metadata = { title: "Offres" };

const PAGE_SIZE = 3;
const MAX_LIMIT = 30;

type OffersPageProps = {
  searchParams: Promise<{ q?: string; skillId?: string; skill?: string; limit?: string }>;
};

export default async function OffersPage({ searchParams }: OffersPageProps) {
  const filters = await searchParams;
  const requestedLimit = Number.parseInt(filters.limit ?? "", 10);
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, PAGE_SIZE), MAX_LIMIT) : PAGE_SIZE;
  const skillId = filters.skillId || filters.skill;

  const [{ items, total }, skills] = await Promise.all([
    searchOffers({ q: filters.q, skillId, limit }),
    listSkills().catch(() => []),
  ]);

  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (skillId) params.set("skillId", skillId);
  params.set("limit", String(limit + PAGE_SIZE));
  const moreHref = total > items.length ? `/offers?${params.toString()}` : undefined;

  return (
    <PageShell title="Faites vous remarquer dès le premier instant et prenez le devant">
      <Suspense fallback={null}>
        <OfferFilters skills={skills} />
      </Suspense>
      <OfferList offers={items} moreHref={moreHref} />
    </PageShell>
  );
}
