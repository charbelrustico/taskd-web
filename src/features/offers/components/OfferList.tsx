import Link from "next/link";
import type { Offer } from "@/lib/domain";
import { Card } from "@/ui/Card";
import { OfferCard } from "./OfferCard";
import styles from "./OfferList.module.css";

type OfferListProps = {
  offers: readonly Offer[];
  moreHref?: string;
};

export function OfferList({ offers, moreHref }: OfferListProps) {
  if (offers.length === 0) {
    return (
      <Card padding="lg" className={styles.empty}>
        <p className={styles.emptyTitle}>Aucune offre ne correspond à vos critères.</p>
        <Link href="/offers" className={styles.more}>
          Effacer les filtres
        </Link>
      </Card>
    );
  }

  return (
    <div className={styles.wrapper}>
      <ul className={styles.list}>
        {offers.map((offer) => (
          <li key={offer.id}>
            <OfferCard offer={offer} />
          </li>
        ))}
      </ul>
      {moreHref && (
        <Link href={moreHref} className={styles.more} scroll={false}>
          Voir plus …
        </Link>
      )}
    </div>
  );
}
