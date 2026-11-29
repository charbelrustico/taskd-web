import type { Review } from "@/lib/domain";
import { Avatar } from "@/ui/Avatar";
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import { StarRating } from "@/ui/StarRating";
import styles from "./ReviewsCard.module.css";

type ReviewsCardProps = {
  title: string;
  reviews: readonly Review[];
  rating: number;
  reviewCount: number;
};

export function ReviewsCard({ title, reviews, rating, reviewCount }: ReviewsCardProps) {
  return (
    <Card padding="lg" as="section" aria-label={title}>
      <header className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.count}>({reviewCount} avis)</span>
        <span className={styles.rating}>
          <Icon name="star" size={14} className={styles.star} />
          {rating.toFixed(1)}
        </span>
      </header>

      <ul className={styles.list} tabIndex={0} aria-label="Liste des avis">
        {reviews.map((review) => (
          <li key={review.id} className={styles.item}>
            <Avatar name={review.author} src={review.photo} size={46} />
            <div className={styles.body}>
              <p className={styles.author}>
                <strong>{review.author}</strong>
                <span className={styles.role}>{review.role}</span>
              </p>
              <p className={styles.meta}>
                <StarRating value={review.rating} />
                <span>{review.postedAt}</span>
              </p>
              <p className={styles.text}>{review.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
