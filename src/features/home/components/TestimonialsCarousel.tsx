"use client";

import { useRef } from "react";
import { ChevronIcon } from "./HomeIcons";
import styles from "./TestimonialsCarousel.module.css";

type TestimonialsCarouselProps = {
  title: string;
  children: React.ReactNode;
};

const CARD_GAP = 40;

export function TestimonialsCarousel({ title, children }: TestimonialsCarouselProps) {
  const scrollerRef = useRef<HTMLUListElement>(null);

  function scrollByCard(direction: 1 | -1) {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const firstCard = scroller.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + CARD_GAP : scroller.clientWidth;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    scroller.scrollBy({ left: direction * step, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }

  return (
    <section className={styles.section} aria-labelledby="testimonials-title">
      <div className={styles.header}>
        <h2 id="testimonials-title" className={styles.title}>
          {title}
        </h2>
        <div className={styles.arrows}>
          <button type="button" className={styles.arrow} onClick={() => scrollByCard(-1)} aria-label="Témoignage précédent">
            <ChevronIcon direction="left" />
          </button>
          <button type="button" className={styles.arrow} onClick={() => scrollByCard(1)} aria-label="Témoignage suivant">
            <ChevronIcon direction="right" />
          </button>
        </div>
      </div>
      <ul ref={scrollerRef} className={styles.scroller}>
        {children}
      </ul>
    </section>
  );
}
