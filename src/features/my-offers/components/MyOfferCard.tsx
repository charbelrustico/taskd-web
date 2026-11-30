import Link from "next/link";
import type { Offer } from "@/lib/domain";
import { formatBudget, formatDate } from "@/lib/format";
import { Card } from "@/ui/Card";
import { Chip } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { Picture } from "@/ui/Picture";
import styles from "./MyOfferCard.module.css";

type MyOfferCardProps = {
  offer: Pick<Offer, "id" | "title" | "description" | "skills" | "budgetMin" | "budgetMax" | "currency" | "deadline" | "thumbnail" | "availableTasks">;
  asLink?: boolean;
};

export function MyOfferCard({ offer, asLink = false }: MyOfferCardProps) {
  const title = asLink ? (
    <Link href={`/my-offers/${offer.id}`} className={styles.titleLink}>
      {offer.title}
    </Link>
  ) : (
    offer.title
  );

  return (
    <Card as="article" padding="lg" className={styles.card}>
      <Picture src={offer.thumbnail} className={styles.thumbnail} />

      <div className={styles.main}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{offer.description}</p>
        <dl className={styles.meta}>
          <div>
            <dt>
              <Icon name="clock" size={14} /> Deadline de la tâche
            </dt>
            <dd>{formatDate(offer.deadline)}</dd>
          </div>
          <div>
            <dt className={styles.available}>
              <Icon name="briefcase" size={14} /> Tâches disponibles :
            </dt>
            <dd>{String(offer.availableTasks).padStart(2, "0")}</dd>
          </div>
        </dl>
      </div>

      <aside className={styles.side}>
        <p className={styles.budget}>
          <Icon name="bookmark" size={18} />
          {formatBudget(offer.budgetMin, offer.budgetMax, offer.currency)}
        </p>
        <ul className={styles.skills} aria-label="Compétences">
          {offer.skills.map((skill) => (
            <li key={skill}>
              <Chip>{skill}</Chip>
            </li>
          ))}
        </ul>
      </aside>
    </Card>
  );
}
