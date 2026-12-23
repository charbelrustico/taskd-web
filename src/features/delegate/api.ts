import "server-only";
import { apiPost, apiFetch, apiGet } from "@/lib/api-client";

export type CreateOfferInput = { name: string; minBudget: number; maxBudget: number; currency?: string; description?: string };
export type CreateTaskInput = { name: string; description: string; deadline: string; minBudget: number; maxBudget: number; requiredLevel: string; placesCount?: number };

export async function createOffer(input: CreateOfferInput) {
  const { data } = await apiPost<any>("/offers", input);
  return data;
}

export async function updateOffer(offerId: string, input: Partial<CreateOfferInput>) {
  const { data } = await apiFetch<any>(`/offers/${offerId}`, { method: "PATCH", body: input });
  return data;
}

export async function createTask(offerId: string, input: CreateTaskInput) {
  const { data } = await apiPost<any>(`/offers/${offerId}/tasks`, input);
  return data;
}

export async function replaceTaskSkills(taskId: string, skillIds: string[]) {
  const { data } = await apiFetch<any>(`/tasks/${taskId}/skills`, { method: "PUT", body: { skillIds } });
  return data;
}

export async function publishTask(taskId: string) {
  const { data } = await apiPost<any>(`/tasks/${taskId}/publish`);
  return data;
}

export async function saveTaskQuiz(
  taskId: string,
  input: {
    title: string;
    questions: Array<{
      statement: string;
      options: Array<{ title: string; isCorrect: boolean }>;
      durationSeconds?: number;
    }>;
  },
) {
  const { data } = await apiFetch<any>(`/tasks/${taskId}/quiz`, { method: "PUT", body: input });
  return data;
}

export async function getOffer(offerId: string) {
  const { data } = await apiGet<any>(`/offers/${offerId}`);
  return data;
}

export async function getOfferTasks(offerId: string) {
  const { data } = await apiGet<any[]>(`/offers/${offerId}/tasks`);
  return Array.isArray(data) ? data : [];
}

export async function getTaskQuiz(taskId: string) {
  const { data } = await apiGet<any>(`/tasks/${taskId}/quiz`);
  return data ?? null;
}
