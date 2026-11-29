import Link from "next/link";
import { FactItem } from "@/components/FactItem";
import type { Offer } from "@/lib/domain";
import { formatBudget, formatDate } from "@/lib/format";
import { Card } from "@/ui/Card";
import { Chip } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { Picture } from "@/ui/Picture";
import { ApplyButton } from "./ApplyButton";
import styles from "./OfferCard.module.css";

type OfferCardProps = { offer: Offer };

export function OfferCard({ offer }: OfferCardProps) {
  return (
    <Card as="article" padding="lg" className={styles.card}>
      <Picture src={offer.thumbnail} className={styles.thumbnail} />

      <div className={styles.main}>
        <h3 className={styles.title}>{offer.title}</h3>
        <p className={styles.description}>{offer.description}</p>
        <ul className={styles.skills} aria-label="Compétences">
          {offer.skills.map((skill) => (
            <li key={skill}>
              <Chip>{skill}</Chip>
            </li>
          ))}
        </ul>
        <div className={styles.actions}>
          <Link href={`/offers/${offer.id}`} className={styles.moreLink}>
            Voir plus
          </Link>
          <ApplyButton offerId={offer.id} />
        </div>
      </div>

      <aside className={styles.facts} aria-label="Informations de l’offre">
        <p className={styles.budget}>
          <Icon name="bookmark" size={18} />
          {formatBudget(offer.budgetMin, offer.budgetMax, offer.currency)}
        </p>
        <FactItem icon="clock" label="Deadline de tâche" value={formatDate(offer.deadline)} />
        <FactItem icon="user" label="Délégueur de tâche" value={offer.delegatorName} />
      </aside>
    </Card>
  );
}
