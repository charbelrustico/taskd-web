import { ReviewsCard } from "@/components/ReviewsCard";
import { StatTile } from "@/components/StatTile";
import type { Candidate, Experience } from "@/lib/domain";
import { Avatar } from "@/ui/Avatar";
import { BackLink } from "@/ui/BackLink";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import { ProgressRing } from "@/ui/ProgressRing";
import { CandidateActions } from "./CandidateActions";
import styles from "./CandidateProfile.module.css";

type CandidateProfileProps = { candidate: Candidate };

function splitName(fullName: string): { last: string; first: string } {
  const [last, ...rest] = fullName.split(" ");
  return { last, first: rest.join(" ") };
}

function Timeline({ title, items }: { title: string; items: readonly Experience[] }) {
  return (
    <section>
      <h3 className={styles.timelineTitle}>{title}</h3>
      <ul className={styles.timeline}>
        {items.map((item) => (
          <li key={item.id} className={styles.timelineItem}>
            <p className={styles.organization}>{item.organization}</p>
            <p className={styles.position}>{item.title}</p>
            <p className={styles.period}>{item.period}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CandidateProfile({ candidate }: CandidateProfileProps) {
  const { last, first } = splitName(candidate.fullName);

  return (
    <div className={styles.page}>
      <BackLink />

      <Card padding="lg" as="section" aria-label="Profil du candidat">
        <div className={styles.top}>
          <Avatar name={candidate.fullName} src={candidate.photo} size={144} />

          <div className={styles.identity}>
            <h1 className={styles.name}>
              <strong>{last}</strong> {first}
            </h1>
            <p className={styles.contact}>
              <Icon name="briefcase" size={16} />
              {candidate.profession}
            </p>
            <p className={styles.contact}>
              <Icon name="mail" size={16} />
              {candidate.email}
            </p>
            <p className={styles.contact}>
              <Icon name="phone" size={16} />
              {candidate.phone}
            </p>
          </div>

          <ProgressRing value={candidate.quizScore} size={120} thickness={12} label={`Score au quiz : ${candidate.quizScore} %`}>
            <span className={styles.ringValue}>{candidate.quizScore}%</span>
            <span className={styles.ringLabel}>quiz</span>
          </ProgressRing>
        </div>

        <CandidateActions />

        <div className={styles.stats}>
          <StatTile value={candidate.tasksDone} label="Tâches réalisées" icon="check" tone="green" />
          <StatTile value={candidate.recommendations} label="Recommandations" icon="trophy" tone="yellow" />
          <StatTile value={candidate.hoursWorked} label="Heures de travail" icon="clock" tone="orange" />
        </div>
      </Card>

      <div className={styles.columns}>
        <ReviewsCard
          title="Notes et avis"
          reviews={candidate.reviews}
          rating={candidate.rating}
          reviewCount={candidate.reviewCount}
        />

        <Card padding="lg" as="section" aria-label="Portfolio">
          <header className={styles.portfolioHeader}>
            <h2 className={styles.portfolioTitle}>Portfolio</h2>
            <Button size="md" variant="secondary" disabled title="Disponible lorsque l’API fournira le CV">
              Télécharger CV
            </Button>
          </header>
          <div className={styles.portfolioBody}>
            <Timeline title="Expériences professionnelles" items={candidate.experiences} />
            <Timeline title="Formation académique" items={candidate.education} />
          </div>
        </Card>
      </div>
    </div>
  );
}
