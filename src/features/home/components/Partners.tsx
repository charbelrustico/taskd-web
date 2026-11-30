import Image from "next/image";
import { Container } from "@/ui/Container";
import { PARTNERS } from "../content";
import styles from "./Partners.module.css";

export function Partners() {
  return (
    <Container>
      <section className={styles.partners} aria-label="Nos partenaires">
        <p className={styles.label}>Accompagné par</p>
        <ul className={styles.list}>
          {PARTNERS.map((partner) => (
            <li key={partner.name} className={styles.item}>
              <Image
                src={partner.src}
                alt={partner.name}
                width={partner.width}
                height={partner.height}
                className={styles.logo}
                style={{ height: partner.logoHeight }}
              />
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
