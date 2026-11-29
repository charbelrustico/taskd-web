import { Logo } from "@/components/Logo";
import { NavLink } from "@/components/NavLink";
import { Container } from "@/ui/Container";
import { Icon } from "@/ui/Icon";
import { UserMenu } from "./UserMenu";
import styles from "./AppHeader.module.css";

type AppHeaderVariant = "delegator" | "collaborator";

type AppHeaderProps = {
  variant: AppHeaderVariant;
  onLogout: () => Promise<void>;
};

const NAV_ITEMS: Record<AppHeaderVariant, readonly { label: string; href: string }[]> = {
  delegator: [
    { label: "Mes offres", href: "/my-offers" },
    { label: "Trouver un postulant", href: "/candidates" },
    { label: "Suivi de tâches", href: "/tasks" },
    { label: "Historiques", href: "/history" },
  ],
  collaborator: [
    { label: "Mes offres", href: "/offers" },
    { label: "Mes tests", href: "/tests" },
    { label: "Suivi de tâches", href: "/tasks" },
    { label: "Historiques", href: "/history" },
  ],
};

export function AppHeader({ variant, onLogout }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Logo />

        <nav className={styles.nav} aria-label="Navigation principale">
          {NAV_ITEMS[variant].map((item) => (
            <NavLink key={item.href} href={item.href}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <button type="button" className={styles.iconButton} aria-label="Messages">
            <Icon name="message" size={20} />
          </button>
          <button type="button" className={styles.iconButton} aria-label="Notifications">
            <Icon name="bell" size={20} />
          </button>
          <UserMenu onLogout={onLogout} />
        </div>
      </Container>
    </header>
  );
}
