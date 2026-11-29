import { ButtonLink } from "@/ui/ButtonLink";
import { Container } from "@/ui/Container";
import styles from "./ActionBanner.module.css";

export function ActionBanner() {
  return (
    <Container>
      <section className={styles.banner} aria-labelledby="banner-title">
        <h2 id="banner-title" className={styles.title}>
          Donnez des tâches et gagnez en temps et en productivité
        </h2>
        <div className={styles.cta}>
          <ButtonLink href="/tasks/new" size="lg" fullWidth>
            Déléguer une tâche
          </ButtonLink>
        </div>
      </section>
    </Container>
  );
}
