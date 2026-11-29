import { Container } from "@/ui/Container";
import { WHY_BENEFITS } from "../content";
import { BenefitIcon } from "./HomeIcons";
import styles from "./WhyTaskD.module.css";

export function WhyTaskD() {
  return (
    <Container>
      <section id="pourquoi-taskd" className={styles.section} aria-labelledby="why-title">
        <div className={styles.card}>
          <h2 id="why-title" className={styles.title}>
            Pourquoi TaskD vous sera-t-il bénéfique ?
          </h2>
          <ul className={styles.list}>
            {WHY_BENEFITS.map((benefit) => (
              <li key={benefit.kind} className={styles.item}>
                <h3 className={styles.itemTitle}>
                  <BenefitIcon kind={benefit.kind} />
                  {benefit.title}
                </h3>
                <p className={styles.itemText}>{benefit.description}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.illustration} aria-hidden="true" />
      </section>
    </Container>
  );
}
