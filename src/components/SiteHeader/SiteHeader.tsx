import { Logo } from "@/components/Logo";
import { NavLink } from "@/components/NavLink";
import { ButtonLink } from "@/ui/ButtonLink";
import { Container } from "@/ui/Container";
import styles from "./SiteHeader.module.css";

const NAV_ITEMS = [
  { label: "Chercher une tâche", href: "/offers", matchPrefix: "/offers" },
  { label: "Déléguer une tâche", href: "/delegate", matchPrefix: "/delegate" },
  { label: "Pourquoi TaskD", href: "/#pourquoi-taskd", matchPrefix: "/#pourquoi-taskd" },
] as const;

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Logo />

        <nav className={styles.nav} aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} href={item.href} matchPrefix={item.matchPrefix}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <ButtonLink href="/register" variant="outline">
            S’inscrire
          </ButtonLink>
          <ButtonLink href="/login">Se connecter</ButtonLink>
        </div>
      </Container>
    </header>
  );
}
