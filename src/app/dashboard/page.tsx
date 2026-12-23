import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { logoutAction, switchRoleAction } from "@/features/auth";
import { getActiveRole, requireUser } from "@/features/auth/session";
import { PageShell } from "@/components/PageShell";
import { ButtonLink } from "@/ui/ButtonLink";
import { Card } from "@/ui/Card";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Tableau de bord" };

type DashboardPageProps = {
  searchParams: Promise<{ welcome?: string }>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const [user, params] = await Promise.all([requireUser(), searchParams]);
  const activeRole = await getActiveRole(user);
  const isWelcome = params.welcome === "1";

  const primaryHref = activeRole === "delegator" ? "/delegate/offer" : "/offers";
  const primaryLabel = activeRole === "delegator" ? "Créer une offre" : "Trouver une tâche";

  return (
    <>
      <AppHeader
        user={user}
        activeRole={activeRole}
        onLogout={logoutAction}
        onSwitchRole={switchRoleAction}
      />
      <main>
        <PageShell>
          <div className={styles.content}>
            <div className={styles.intro}>
              {isWelcome && (
                <p className={styles.welcome} role="status">
                  Bienvenue sur TaskD, {user.firstName} ! Voici par où commencer.
                </p>
              )}
              <h1 className={styles.heading}>
                Bonjour {user.firstName} — espace {activeRole === "delegator" ? "délégueur" : "collaborateur"}
              </h1>
              <p className={styles.subtitle}>
                {activeRole === "delegator"
                  ? "Publiez une offre, associez vos tâches et suivez les candidatures reçues."
                  : "Complétez votre profil, découvrez les tâches ouvertes et posez votre candidature."}
              </p>
              <ButtonLink href={primaryHref} size="lg">
                {primaryLabel}
              </ButtonLink>
            </div>

            {activeRole === "delegator" ? (
              <div className={styles.cards}>
                <Card padding="lg" as="section">
                  <h2 className={styles.cardTitle}>Mes offres</h2>
                  <p className={styles.cardText}>
                    Retrouvez vos offres en brouillon, publiées et en cours, et ajoutez des tâches.
                  </p>
                  <ButtonLink href="/my-offers" variant="secondary" size="md">
                    Voir mes offres
                  </ButtonLink>
                </Card>
                <Card padding="lg" as="section">
                  <h2 className={styles.cardTitle}>Nouvelle tâche</h2>
                  <p className={styles.cardText}>
                    Décrivez le besoin, les compétences et les pièces jointes utiles.
                  </p>
                  <ButtonLink href="/delegate/offer" variant="secondary" size="md">
                    Déléguer une tâche
                  </ButtonLink>
                </Card>
              </div>
            ) : (
              <div className={styles.cards}>
                <Card padding="lg" as="section">
                  <h2 className={styles.cardTitle}>Offres disponibles</h2>
                  <p className={styles.cardText}>
                    Parcourez les tâches ouvertes et candidatez en quelques clics.
                  </p>
                  <ButtonLink href="/offers" variant="secondary" size="md">
                    Explorer les tâches
                  </ButtonLink>
                </Card>
                <Card padding="lg" as="section">
                  <h2 className={styles.cardTitle}>Mes candidatures</h2>
                  <p className={styles.cardText}>
                    Suivez les candidatures envoyées, retenues ou refusées.
                  </p>
                  <ButtonLink href="/my-applications" variant="secondary" size="md">
                    Voir mes candidatures
                  </ButtonLink>
                </Card>
                <Card padding="lg" as="section">
                  <h2 className={styles.cardTitle}>Mon profil / CV</h2>
                  <p className={styles.cardText}>
                    Mettez à jour vos profils métier, expériences et compétences pour les délégueurs.
                  </p>
                  <ButtonLink href="/profile/cv" variant="secondary" size="md">
                    Compléter mon CV
                  </ButtonLink>
                </Card>
              </div>
            )}
          </div>
        </PageShell>
      </main>
      <SiteFooter />
    </>
  );
}
