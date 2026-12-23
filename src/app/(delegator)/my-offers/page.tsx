import type { Metadata } from "next";
import { Suspense } from "react";
import { OfferFilters } from "@/components/OfferFilters";
import { PageShell } from "@/components/PageShell";
import { MyOfferCard, listMyOffers } from "@/features/my-offers";
import { listSkills } from "@/features/offers/api";
import { ButtonLink } from "@/ui/ButtonLink";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Mes offres" };

type MyOffersPageProps = { searchParams: Promise<{ q?: string; skillId?: string; skill?: string }> };

export default async function MyOffersPage({ searchParams }: MyOffersPageProps) {
  const filters = await searchParams;
  const skillId = filters.skillId || filters.skill;
  const [offers, skills] = await Promise.all([
    listMyOffers({ q: filters.q, skillId }),
    listSkills().catch(() => []),
  ]);

  return (
    <PageShell>
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <Suspense fallback={null}>
            <OfferFilters skills={skills} />
          </Suspense>
        </div>
        <ButtonLink href="/delegate/offer" size="md">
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
