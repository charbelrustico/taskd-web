import { ButtonLink } from "@/ui/ButtonLink";
import { Container } from "@/ui/Container";
import styles from "./ChallengeStrip.module.css";

export function ChallengeStrip() {
  return (
    <Container>
      <section className={styles.strip} aria-labelledby="challenge-title">
        <h2 id="challenge-title" className={styles.title}>
          Relevez les défis et surpassez-vous en compétences
        </h2>
        <div className={styles.cta}>
          <ButtonLink href="/offers" size="lg" fullWidth>
            Trouver une tâche
          </ButtonLink>
        </div>
      </section>
    </Container>
  );
}
