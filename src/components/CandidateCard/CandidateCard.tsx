import Link from "next/link";
import type { Candidate } from "@/lib/domain";
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import { Picture } from "@/ui/Picture";
import { ProgressRing } from "@/ui/ProgressRing";
import styles from "./CandidateCard.module.css";

type CandidateCardProps = { candidate: Candidate };

export function CandidateCard({ candidate }: CandidateCardProps) {
  return (
    <Card as="article" className={styles.card}>
      <header className={styles.header}>
        <Picture src={candidate.photo} className={styles.photo} alt={`Photo de ${candidate.fullName}`} />
        <div className={styles.identity}>
          <h3 className={styles.name}>{candidate.fullName}</h3>
          <p className={styles.line}>
            <Icon name="user" size={14} />
            {candidate.profession}
          </p>
          <p className={styles.line}>
            <span className={styles.rating}>
              <Icon name="star" size={12} className={styles.star} />
              {candidate.rating.toFixed(1)}
            </span>
            ({candidate.reviewCount} avis)
          </p>
        </div>
        <ProgressRing value={candidate.quizScore} size={30} thickness={3} label={`Score au quiz : ${candidate.quizScore} %`}>
          <span className={styles.score}>{candidate.quizScore}</span>
        </ProgressRing>
      </header>

      <p className={styles.bio}>{candidate.bio}</p>

      <Link href={`/candidates/${candidate.id}`} className={styles.link}>
        Voir plus
      </Link>
    </Card>
  );
}
