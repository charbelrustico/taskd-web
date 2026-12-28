import "server-only";
import { apiGet, apiPost } from "@/lib/api-client";
import type { Offer } from "@/lib/domain";
import {
  mapTaskToOfferCard,
  mapOfferDetail,
  type ApiOffer,
  type ApiOpenTask,
  type ApiSkill,
  type ApiTask,
} from "@/lib/api/mappers";

export type OfferFilters = {
  q?: string;
  skillId?: string;
  limit: number;
  page?: number;
};

export type PublicQuizQuestion = {
  id: string;
  text: string;
  options: { id: string; label: string }[];
};

type QuizPayload = {
  id: string;
  questions: Array<{
    id: string;
    text?: string;
    statement?: string;
    options: { id: string; label?: string; title?: string }[];
    correctOptionIds?: string[];
  }>;
};

export async function listSkills(): Promise<ApiSkill[]> {
  const { data } = await apiGet<ApiSkill[]>("/skills");
  return Array.isArray(data) ? data : [];
}

export async function searchOffers(
  filters: OfferFilters,
): Promise<{ items: Offer[]; total: number }> {
  const { data } = await apiGet<{ items: ApiOpenTask[]; total: number }>(
    "/offers/open",
    {
      page: filters.page ?? 1,
      limit: filters.limit,
      search: filters.q,
      skillIds: filters.skillId,
    },
  );
  const items = (data?.items ?? []).map(mapTaskToOfferCard);
  return { items, total: data?.total ?? items.length };
}

export async function getOffer(taskOrOfferId: string): Promise<Offer | null> {
  try {
    const { data: task } = await apiGet<ApiOpenTask>(`/tasks/${taskOrOfferId}`);
    try {
      const { data: offer } = await apiGet<ApiOffer>(`/offers/${task.offerId}`);
      const { data: tasks } = await apiGet<ApiTask[]>(`/offers/${task.offerId}/tasks`);
      const mapped = mapOfferDetail(offer, Array.isArray(tasks) ? tasks : [task], task.delegatorName);
      if (!mapped.tasks.some((t) => t.id === task.id)) {
        mapped.tasks = [mapTaskToOfferCard(task).tasks[0], ...mapped.tasks];
      }
      return mapped;
    } catch {
      return mapTaskToOfferCard(task);
    }
  } catch {
    try {
      const { data: offer } = await apiGet<ApiOffer>(`/offers/${taskOrOfferId}`);
      const { data: tasks } = await apiGet<ApiTask[]>(`/offers/${taskOrOfferId}/tasks`);
      return mapOfferDetail(offer, Array.isArray(tasks) ? tasks : [], "");
    } catch {
      return null;
    }
  }
}

export async function getQuiz(taskId: string): Promise<QuizPayload | null> {
  try {
    const { data } = await apiGet<QuizPayload>(`/tasks/${taskId}/quiz`);
    return data ?? null;
  } catch {
    return null;
  }
}

export async function getPublicQuiz(taskId: string): Promise<PublicQuizQuestion[] | null> {
  const quiz = await getQuiz(taskId);
  if (!quiz?.questions) return null;
  return quiz.questions.map((q) => ({
    id: q.id,
    text: q.statement ?? q.text ?? "",
    options: (q.options ?? []).map((o) => ({ id: o.id, label: o.title ?? o.label ?? "" })),
  }));
}

export async function applyToTask(taskId: string): Promise<void> {
  await apiPost(`/tasks/${taskId}/applications`, { motivationMessage: "" });
}
