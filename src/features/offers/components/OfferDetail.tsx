import { FactItem } from "@/components/FactItem";
import { ReviewsCard } from "@/components/ReviewsCard";
import type { Offer } from "@/lib/domain";
import { formatBudget, formatDate } from "@/lib/format";
import { BackLink } from "@/ui/BackLink";
import { Card } from "@/ui/Card";
import { Chip } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { Picture } from "@/ui/Picture";
import { ApplyButton } from "./ApplyButton";
import styles from "./OfferDetail.module.css";

type OfferDetailProps = { offer: Offer };

export function OfferDetail({ offer }: OfferDetailProps) {
  return (
    <div className={styles.page}>
      <BackLink />

      <Card padding="lg" as="article" className={styles.summary}>
        <Picture src={offer.thumbnail} className={styles.thumbnail} />
        <div className={styles.content}>
          <h1 className={styles.title}>{offer.title}</h1>
          <p className={styles.description}>{offer.description}</p>

          <h2 className={styles.subtitle}>Compétences voulues</h2>
          <ul className={styles.skills}>
            {offer.skills.map((skill) => (
              <li key={skill}>
                <Chip>{skill}</Chip>
              </li>
            ))}
          </ul>

          <div className={styles.facts}>
            <FactItem icon="user" label="Délégueur de tâche" value={offer.delegatorName} />
            <FactItem icon="bookmark" label="Budget" value={formatBudget(offer.budgetMin, offer.budgetMax, offer.currency)} />
            <FactItem icon="clock" label="Deadline de tâche" value={formatDate(offer.deadline)} />
          </div>

          <ApplyButton offerId={offer.id} />
        </div>
      </Card>

      <div className={styles.columns}>
        <ReviewsCard
          title="Notes et avis de collaboration"
          reviews={offer.reviews}
          rating={offer.rating}
          reviewCount={offer.reviewCount}
        />

        <Card padding="lg" as="section" aria-label="Pièces jointes">
          <h2 className={styles.attachmentsTitle}>Pièces jointes</h2>
          <ul className={styles.attachments}>
            {offer.attachments.map((attachment) => (
              <li key={attachment.id} className={styles.attachment}>
                <Icon name="paperclip" size={16} />
                <span>{attachment.name}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
