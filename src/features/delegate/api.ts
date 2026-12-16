import "server-only";
import { apiPost, apiFetch, apiGet } from "@/lib/api-client";

export type CreateOfferInput = { name: string; minBudget: number; maxBudget: number; currency?: string; description?: string };
export type CreateTaskInput = { name: string; description: string; deadline: string; minBudget: number; maxBudget: number; requiredLevel: string; placesCount?: number };

export async function createOffer(input: CreateOfferInput) {
  const { data } = await apiPost<any>("/offers", input);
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

export async function saveTaskQuiz(taskId: string, questions: Array<{ text: string; options: Array<{ title: string; isCorrect: boolean }> }>) {
  const { data } = await apiFetch<any>(`/tasks/${taskId}/quiz`, { method: "PUT", body: { questions } });
  return data;
}

export async function getOffer(offerId: string) {
  const { data } = await apiGet<any>(`/offers/${offerId}`);
  return data;
}
