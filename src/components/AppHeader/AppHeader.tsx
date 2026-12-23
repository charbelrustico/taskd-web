import { Logo } from "@/components/Logo";
import { NavLink } from "@/components/NavLink";
import type { PublicUser } from "@/lib/api/contracts";
import type { AppRole } from "@/features/auth/session";
import { Container } from "@/ui/Container";
import { Icon } from "@/ui/Icon";
import { UserMenu } from "./UserMenu";
import styles from "./AppHeader.module.css";

type AppHeaderProps = {
  user: PublicUser;
  activeRole: AppRole;
  onLogout: () => Promise<void>;
  onSwitchRole: (formData: FormData) => Promise<void>;
};

const NAV_ITEMS: Record<AppRole, readonly { label: string; href: string; matchPrefix?: string }[]> = {
  delegator: [
    { label: "Tableau de bord", href: "/dashboard" },
    { label: "Mes offres", href: "/my-offers", matchPrefix: "/my-offers" },
    { label: "Créer une offre", href: "/delegate/offer", matchPrefix: "/delegate" },
  ],
  collaborator: [
    { label: "Tableau de bord", href: "/dashboard" },
    { label: "Trouver des tâches", href: "/offers", matchPrefix: "/offers" },
    { label: "Mes candidatures", href: "/my-applications", matchPrefix: "/my-applications" },
    { label: "Mon profil / CV", href: "/profile/cv", matchPrefix: "/profile" },
  ],
};

const ROLE_LABELS: Record<AppRole, string> = {
  delegator: "Délégueur",
  collaborator: "Collaborateur",
};

export function AppHeader({ user, activeRole, onLogout, onSwitchRole }: AppHeaderProps) {
  const canSwitch = user.role === "both";

  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <a href="/dashboard" aria-label="TaskD — Tableau de bord" className={styles.logoLink}>
          <Logo />
        </a>

        <nav className={styles.nav} aria-label="Navigation principale">
          {NAV_ITEMS[activeRole].map((item) => (
            <NavLink key={item.href} href={item.href} matchPrefix={item.matchPrefix}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          {canSwitch ? (
            <div className={styles.roleSwitch} role="group" aria-label="Choisir mon espace">
              {(["delegator", "collaborator"] as const).map((role) => (
                <form key={role} action={onSwitchRole}>
                  <input type="hidden" name="role" value={role} />
                  <button
                    type="submit"
                    className={`${styles.roleButton} ${activeRole === role ? styles.roleButtonActive : ""}`}
                    aria-pressed={activeRole === role}
                  >
                    {ROLE_LABELS[role]}
                  </button>
                </form>
              ))}
            </div>
          ) : (
            <span className={styles.roleBadge}>{ROLE_LABELS[activeRole]}</span>
          )}
          <button type="button" className={styles.iconButton} aria-label="Messages">
            <Icon name="message" size={20} />
          </button>
          <button type="button" className={styles.iconButton} aria-label="Notifications">
            <Icon name="bell" size={20} />
          </button>
          <UserMenu user={user} onLogout={onLogout} />
        </div>
      </Container>
    </header>
  );
}
