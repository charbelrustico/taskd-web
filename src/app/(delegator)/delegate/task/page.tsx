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
  const m = value.match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : "";
}

type OfferTask = {
  id: string;
  status?: string;
  name?: string;
  description?: string;
  deadline?: string;
  minBudget?: number;
  maxBudget?: number;
  requiredLevel?: string;
  skillIds?: string[];
  skills?: Array<string | { id?: string }>;
  questions?: Array<{
    id?: string | number;
    statement?: string;
    text?: string;
    options?: Array<{
      id?: string | number;
      title?: string;
      label?: string;
      isCorrect?: boolean;
      correct?: boolean;
    }>;
  }>;
};

type OfferQuestion = NonNullable<OfferTask["questions"]>[number];
type OfferOption = NonNullable<OfferQuestion["options"]>[number];

export default async function NewTaskPage({ searchParams }: Props) {
  await requireRole("delegator");
  const { offerId } = await searchParams;
  const [skills, offer, tasks] = await Promise.all([
    listSkills().catch(() => []),
    offerId ? getOffer(offerId).catch(() => null) : Promise.resolve(null),
    offerId ? getOfferTasks(offerId).catch(() => []) : Promise.resolve([]),
  ]);

  const taskList: OfferTask[] = Array.isArray(tasks) ? (tasks as OfferTask[]) : [];

  // Only a draft task can be resumed/edited. Published tasks cannot be reused
  // as-is (backend rejects duplicate names within the same offer), so for them
  // we only prefill offer-level defaults (budget).
  const draftTaskId = taskList.find((t) => t?.status === "draft")?.id ?? null;
  const draftTask = draftTaskId ? taskList.find((t) => t?.id === draftTaskId) ?? null : null;
  const existingTaskNames = taskList
    .filter((t) => t?.id !== draftTaskId)
    .map((t) => String(t?.name ?? ""))
    .filter(Boolean);
  let initialDraft: Partial<TaskDraft> | undefined;

  if (draftTask) {
    const quiz = await getTaskQuiz(draftTask.id).catch(() => null);
    const questions = Array.isArray(quiz?.questions)
      ? quiz.questions.map((q: OfferQuestion, qi: number) => ({
          id: `q-${qi}-${q?.id ?? qi}`,
          text: String(q?.statement ?? q?.text ?? ""),
          options: Array.isArray(q?.options)
            ? q.options.map((o: OfferOption, oi: number) => ({
                id: `o-${qi}-${oi}-${o?.id ?? oi}`,
                label: String(o?.title ?? o?.label ?? ""),
                correct: Boolean(o?.isCorrect ?? o?.correct ?? false),
              }))
            : [],
        }))
      : [];

    const taskSkillIds: string[] = Array.isArray(draftTask.skillIds)
      ? draftTask.skillIds
      : Array.isArray(draftTask.skills)
        ? draftTask.skills.map((s) => (typeof s === "string" ? s : s?.id)).filter((s): s is string => Boolean(s))
        : [];

    initialDraft = {
      name: String(draftTask.name ?? ""),
      description: String(draftTask.description ?? ""),
      deadline: toDateInput(draftTask.deadline),
      budgetMin: draftTask.minBudget != null ? String(draftTask.minBudget) : (offer?.minBudget != null ? String(offer.minBudget) : ""),
      budgetMax: draftTask.maxBudget != null ? String(draftTask.maxBudget) : (offer?.maxBudget != null ? String(offer.maxBudget) : ""),
      level: String(draftTask.requiredLevel ?? "expert"),
      skills: taskSkillIds,
      questions,
    };
  } else if (offer) {
    const minBudget = offer.minBudget;
    const maxBudget = offer.maxBudget;
    if (minBudget != null || maxBudget != null) {
      initialDraft = {
        budgetMin: minBudget != null ? String(minBudget) : "",
        budgetMax: maxBudget != null ? String(maxBudget) : "",
      };
    }
  }

  return (
    <TaskWizard
      offerId={offerId}
      taskId={draftTask?.id}
      catalogSkills={skills}
      initialDraft={initialDraft}
      existingTaskNames={existingTaskNames}
    />
  );
}
