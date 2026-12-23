import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { listMyApplications } from "@/features/my-applications/api";
import { WithdrawButton } from "@/features/my-applications/components/WithdrawButton";
import { ButtonLink } from "@/ui/ButtonLink";
import { Card } from "@/ui/Card";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Mes candidatures" };

const STATUS_LABELS: Record<string, string> = {
  sent: "Envoyée",
  selected: "Retenue",
  rejected: "Refusée",
  declined: "Déclinée",
  withdrawn: "Retirée",
  expired: "Expirée",
};

export default async function MyApplicationsPage() {
  const applications = await listMyApplications().catch(() => []);

  return (
    <PageShell title="Mes candidatures">
      <div className={styles.content}>
        <p className={styles.intro}>
          Suivez l&apos;avancement de vos candidatures et retrouvez les tâches associées.
        </p>

        {applications.length === 0 ? (
          <Card padding="lg" as="section" className={styles.empty}>
            <h2 className={styles.emptyTitle}>Aucune candidature pour le moment</h2>
            <p className={styles.emptyText}>
              Parcourez les tâches ouvertes et proposez votre aide sur celles qui vous correspondent.
            </p>
            <ButtonLink href="/offers" size="md">
              Trouver une tâche
            </ButtonLink>
          </Card>
        ) : (
          <ul className={styles.list}>
            {applications.map((app) => (
              <li key={`${app.taskId}-${app.appliedAt}`}>
                <Card padding="lg" as="article" className={styles.item}>
                  <div className={styles.itemHeader}>
                    <div>
                      <p className={styles.offerName}>{app.offerName}</p>
                      <h2 className={styles.taskName}>{app.taskName}</h2>
                    </div>
                    <span className={`${styles.badge} ${styles[app.status] ?? ""}`}>
                      {STATUS_LABELS[app.status] ?? app.status}
                    </span>
                  </div>

                  <dl className={styles.meta}>
                    <div>
                      <dt>Envoyée le</dt>
                      <dd>{app.appliedAt}</dd>
                    </div>
                    {app.decidedAt && (
                      <div>
                        <dt>Décision le</dt>
                        <dd>{app.decidedAt}</dd>
                      </div>
                    )}
                    {app.respondedAt && (
                      <div>
                        <dt>Réponse le</dt>
                        <dd>{app.respondedAt}</dd>
                      </div>
                    )}
                    {app.agreedAmount != null && (
                      <div>
                        <dt>Montant convenu</dt>
                        <dd>{app.agreedAmount.toLocaleString("fr-FR")} XOF</dd>
                      </div>
                    )}
                    {app.quizScore != null && (
                      <div>
                        <dt>Score du test</dt>
                        <dd>{app.quizScore}</dd>
                      </div>
                    )}
                  </dl>

                  {app.motivationMessage && (
                    <p className={styles.motivation}>{app.motivationMessage}</p>
                  )}

                  <div className={styles.actions}>
                    <ButtonLink href={`/offers/${app.taskId}`} variant="secondary" size="md">
                      Voir la tâche
                    </ButtonLink>
                    {app.status === "sent" && <WithdrawButton taskId={app.taskId} />}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  );
}
