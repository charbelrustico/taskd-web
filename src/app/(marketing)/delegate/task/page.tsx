import type { Metadata } from "next";
import { TaskWizard } from "@/features/delegate";
import { requireRole } from "@/features/auth/session";
import { listSkills } from "@/features/offers/api";

export const metadata: Metadata = { title: "Nouvelle tâche" };

type Props = { searchParams: Promise<{ offerId?: string }> };

export default async function NewTaskPage({ searchParams }: Props) {
  await requireRole("delegator");
  const { offerId } = await searchParams;
  const skills = await listSkills().catch(() => []);
  return <TaskWizard offerId={offerId} catalogSkills={skills} />;
}
