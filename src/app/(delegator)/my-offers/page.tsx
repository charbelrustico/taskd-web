import type { Metadata } from "next";
import { Suspense } from "react";
import { OfferFilters } from "@/components/OfferFilters";
import { PageShell } from "@/components/PageShell";
import { MyOfferCard, listMyOffers } from "@/features/my-offers";
import { SKILL_FILTERS } from "@/lib/mock-data";
import { ButtonLink } from "@/ui/ButtonLink";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Mes offres" };

type MyOffersPageProps = { searchParams: Promise<{ q?: string; skill?: string }> };

export default async function MyOffersPage({ searchParams }: MyOffersPageProps) {
  const filters = await searchParams;
  const offers = await listMyOffers(filters);

  return (
    <PageShell>
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <Suspense fallback={null}>
            <OfferFilters skills={SKILL_FILTERS} />
          </Suspense>
        </div>
        <ButtonLink href="/delegate" size="md">
          Poster une offre
        </ButtonLink>
      </div>

      {offers.length === 0 ? (
        <p className={styles.empty}>Aucune offre ne correspond à vos critères.</p>
      ) : (
        <ul className={styles.list}>
          {offers.map((offer) => (
            <li key={offer.id}>
              <MyOfferCard offer={offer} asLink />
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
