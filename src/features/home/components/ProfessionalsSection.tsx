import { Container } from "@/ui/Container";
import { PROFESSIONAL_BENEFITS } from "../content";
import { CheckIcon } from "./HomeIcons";
import styles from "./ProfessionalsSection.module.css";

export function ProfessionalsSection() {
  return (
    <Container>
      <section className={styles.section} aria-labelledby="professionals-title">
        <div className={styles.photo} aria-hidden="true" />
        <div className={styles.content}>
          <h2 id="professionals-title" className={styles.title}>
            Faites partie des professionnels les plus sollicités
          </h2>
          <p className={styles.lead}>
            Recevez des tâches rapides à réaliser et gagnez en ressources financières autant que vous voulez
          </p>
          <ul className={styles.list}>
            {PROFESSIONAL_BENEFITS.map((benefit) => (
              <li key={benefit} className={styles.item}>
                <CheckIcon />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Container>
  );
}
