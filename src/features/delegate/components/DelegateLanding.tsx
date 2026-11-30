import { ButtonLink } from "@/ui/ButtonLink";
import { Container } from "@/ui/Container";
import { Picture } from "@/ui/Picture";
import styles from "./DelegateLanding.module.css";

export function DelegateLanding() {
  return (
    <Container>
      <section className={styles.section} aria-labelledby="delegate-title">
        <div className={styles.content}>
          <h1 id="delegate-title" className={styles.title}>
            Déléguez vos tâches, restez productif
          </h1>
          <p className={styles.text}>
            Publiez une offre, associez-y vos tâches et choisissez les collaborateurs qui vous conviennent, sans quitter
            votre bureau.
          </p>
          <ButtonLink href="/delegate/offer" size="lg">
            Créer une offre
          </ButtonLink>
        </div>
        <Picture src="/images/delegate/landing.png" fit="contain" className={styles.illustration} />
      </section>
    </Container>
  );
}
