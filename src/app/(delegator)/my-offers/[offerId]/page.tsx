import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { MyOfferCard, TaskCandidates, TaskTabs, getMyOffer } from "@/features/my-offers";
import { ButtonLink } from "@/ui/ButtonLink";
import styles from "./page.module.css";

type MyOfferPageProps = {
  params: Promise<{ offerId: string }>;
  searchParams: Promise<{ task?: string }>;
};

export async function generateMetadata({ params }: MyOfferPageProps): Promise<Metadata> {
  const { offerId } = await params;
  const offer = await getMyOffer(offerId);
  return { title: offer?.title ?? "Offre introuvable" };
}

export default async function MyOfferPage({ params, searchParams }: MyOfferPageProps) {
  const { offerId } = await params;
  const { task: requestedTaskId } = await searchParams;
  const offer = await getMyOffer(offerId);
  if (!offer) notFound();

  const activeTask = offer.tasks.find((task) => task.id === requestedTaskId) ?? offer.tasks[0];

  return (
    <PageShell>
            <div className={styles.toolbar}>
        <h1 className={styles.heading}>{offer.title}</h1>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <ButtonLink href={`/delegate/offer?offerId=${encodeURIComponent(offer.id)}`} size="md" variant="secondary">
            Modifier l&apos;offre
          </ButtonLink>
          <ButtonLink href={`/delegate/task?offerId=${encodeURIComponent(offer.id)}`} size="md">
            Ajouter une tâche
          </ButtonLink>
        </div>
      </div>

      <MyOfferCard offer={offer} />

      {activeTask ? (
        <>
          <TaskTabs offerId={offer.id} tasks={offer.tasks} activeTaskId={activeTask.id} />
          <TaskCandidates task={activeTask} />
        </>
      ) : (
        <p className={styles.empty}>Aucune tâche n’a encore été ajoutée à cette offre.</p>
      )}
    </PageShell>
  );
}
