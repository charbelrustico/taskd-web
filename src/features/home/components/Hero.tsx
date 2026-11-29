import { ButtonLink } from "@/ui/ButtonLink";
import { Container } from "@/ui/Container";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <Container>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.content}>
          <h1 id="hero-title" className={styles.title}>
            Déléguez facilement les tâches n’importe quand et n’importe où
          </h1>
          <p className={styles.subtitle}>Soyez moins acculés par vos tâches !</p>
          <div className={styles.actions}>
            <ButtonLink href="/tasks/new">Déléguer une tâche</ButtonLink>
            <ButtonLink href="/offers" variant="outlineLight">
              Trouver une tâche
            </ButtonLink>
          </div>
        </div>
      </section>
    </Container>
  );
}
