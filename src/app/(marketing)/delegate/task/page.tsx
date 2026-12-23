import type { Metadata } from "next";
import { TaskWizard } from "@/features/delegate";
import { requireRole } from "@/features/auth/session";
import { listSkills } from "@/features/offers/api";
import { getOffer, getOfferTasks, getTaskQuiz } from "@/features/delegate/api";
import type { TaskDraft } from "@/features/delegate/schemas";

export const metadata: Metadata = { title: "Nouvelle tâche" };

type Props = { searchParams: Promise<{ offerId?: string }> };

function toDateInput(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  // Accept ISO datetime or YYYY-MM-DD
  const m = value.match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : "";
}

export default async function NewTaskPage({ searchParams }: Props) {
  await requireRole("delegator");
  const { offerId } = await searchParams;
  const [skills, offer, tasks] = await Promise.all([
    listSkills().catch(() => []),
    offerId ? getOffer(offerId).catch(() => null) : Promise.resolve(null),
    offerId ? getOfferTasks(offerId).catch(() => []) : Promise.resolve([]),
  ]);

  const taskList = Array.isArray(tasks) ? tasks : [];
  // Draft task = editable (continue). Otherwise prefill from latest task as starting point.
  const draftTask = taskList.find((t: any) => t?.status === "draft") ?? null;
  const sourceTask = draftTask ?? taskList[taskList.length - 1] ?? null;

  let initialDraft: Partial<TaskDraft> | undefined;

  if (sourceTask) {
    const quiz = sourceTask.status === "draft" ? await getTaskQuiz(sourceTask.id).catch(() => null) : null;
    const questions = Array.isArray(quiz?.questions)
      ? quiz.questions.map((q: any, qi: number) => ({
          id: `q-${qi}-${q?.id ?? qi}`,
          text: String(q?.statement ?? q?.text ?? ""),
          options: Array.isArray(q?.options)
            ? q.options.map((o: any, oi: number) => ({
                id: `o-${qi}-${oi}-${o?.id ?? oi}`,
                label: String(o?.title ?? o?.label ?? ""),
                correct: Boolean(o?.isCorrect ?? o?.correct ?? false),
              }))
            : [],
        }))
      : [];

    const taskSkillIds = Array.isArray(sourceTask.skillIds)
      ? sourceTask.skillIds
      : Array.isArray(sourceTask.skills)
        ? sourceTask.skills.map((s: any) => (typeof s === "string" ? s : s?.id)).filter(Boolean)
        : [];

    initialDraft = {
      name: String(sourceTask.name ?? ""),
      description: String(sourceTask.description ?? ""),
      deadline: toDateInput(sourceTask.deadline),
      budgetMin: sourceTask.minBudget != null ? String(sourceTask.minBudget) : (offer?.minBudget != null ? String(offer.minBudget) : ""),
      budgetMax: sourceTask.maxBudget != null ? String(sourceTask.maxBudget) : (offer?.maxBudget != null ? String(offer.maxBudget) : ""),
      level: String(sourceTask.requiredLevel ?? "expert"),
      skills: taskSkillIds,
      questions,
    };
  } else if (offer) {
    const minBudget = offer.minBudget ?? offer.budgetMin;
    const maxBudget = offer.maxBudget ?? offer.budgetMax;
    if (minBudget != null || maxBudget != null) {
      initialDraft = {
        budgetMin: minBudget != null ? String(minBudget) : "",
        budgetMax: maxBudget != null ? String(maxBudget) : "",
      };
    }
  }

  return <TaskWizard offerId={offerId} taskId={draftTask?.id} catalogSkills={skills} initialDraft={initialDraft} />;
}
