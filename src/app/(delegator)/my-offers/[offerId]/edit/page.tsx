import type { ComponentProps } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { requireRole } from "@/features/auth/session";
import { getOffer, getOfferTasks, getTaskQuiz, listTaskFiles } from "@/features/delegate/api";
import { listSkills } from "@/features/offers/api";
import { OfferWorkspace } from "@/features/delegate/components/OfferWorkspace";

type Props = { params: Promise<{ offerId: string }>; searchParams: Promise<{ task?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { offerId } = await params;
  const offer = await getOffer(offerId).catch(() => null);
  const o = offer as Record<string, unknown> | null;
  return { title: o ? `Modifier - ${String(o.name ?? o.title ?? "Offre")}` : "Modifier l'offre" };
}

export default async function EditOfferPage({ params, searchParams }: Props) {
  await requireRole("delegator");
  const { offerId } = await params;
  const { task: selectedTaskId } = await searchParams;
  const [offer, tasks, skills] = await Promise.all([
    getOffer(offerId).catch(() => null),
    getOfferTasks(offerId).catch(() => []),
    listSkills().catch(() => []),
  ]);
  if (!offer) notFound();

  const taskList = Array.isArray(tasks) ? tasks : [];
  const tasksWithDetails = await Promise.all(
    taskList.map(async (t: { id: string }) => {
      const [quiz, files] = await Promise.all([
        getTaskQuiz(t.id).catch(() => null),
        listTaskFiles(t.id).catch(() => []),
      ]);
      return { ...t, quiz, files };
    }),
  );

  return (
    <PageShell>
      <OfferWorkspace
        offer={offer as unknown as ComponentProps<typeof OfferWorkspace>["offer"]}
        tasks={tasksWithDetails as unknown as ComponentProps<typeof OfferWorkspace>["tasks"]}
        catalogSkills={skills}
        selectedTaskId={selectedTaskId}
      />
    </PageShell>
  );
}
