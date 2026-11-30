import { Container } from "@/ui/Container";
import { TESTIMONIALS } from "../content";
import { TestimonialsCarousel } from "./TestimonialsCarousel";
import styles from "./Testimonials.module.css";

export function Testimonials() {
  return (
    <Container>
      <TestimonialsCarousel title="Nos utilisateurs disent">
        {TESTIMONIALS.map((testimonial) => (
          <li key={testimonial.id} className={styles.card}>
            <div className={styles.photo}>
              <span className={styles.initials} aria-hidden="true">
                {testimonial.initials}
              </span>
              <span
                className={styles.photoLayer}
                style={{ backgroundImage: `url(${testimonial.photo})` }}
                role="img"
                aria-label={`Photo de ${testimonial.name}`}
              />
            </div>
            <figure className={styles.body}>
              <figcaption>
                <p className={styles.name}>{testimonial.name}</p>
                <p className={styles.role}>{testimonial.role}</p>
              </figcaption>
              <blockquote className={styles.quote}>{testimonial.quote}</blockquote>
            </figure>
          </li>
        ))}
      </TestimonialsCarousel>
    </Container>
  );
}
