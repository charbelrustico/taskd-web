import "server-only";
import { apiPost, apiFetch, apiGet } from "@/lib/api-client";
import type { ApiOffer, ApiTask } from "@/lib/api/mappers";

export type CreateOfferInput = { name: string; minBudget: number; maxBudget: number; currency?: string; description?: string };
export type CreateTaskInput = { name: string; description: string; deadline: string; minBudget: number; maxBudget: number; requiredLevel: string; placesCount?: number };

type TaskQuizOption = { id: string; title?: string; label?: string; isCorrect?: boolean; correct?: boolean };
type TaskQuizQuestion = { id?: string; statement?: string; text?: string; options?: TaskQuizOption[] };
type TaskQuiz = { questions?: TaskQuizQuestion[] };

export async function createOffer(input: CreateOfferInput) {
  const { data } = await apiPost<{ id: string } & CreateOfferInput>("/offers", input);
  return data;
}

export async function updateOffer(offerId: string, input: Partial<CreateOfferInput>) {
  const { data } = await apiFetch<unknown>(`/offers/${offerId}`, { method: "PATCH", body: input });
  return data;
}

export async function createTask(offerId: string, input: CreateTaskInput) {
  const { data } = await apiPost<{ id: string } & CreateTaskInput>(`/offers/${offerId}/tasks`, input);
  return data;
}

export async function replaceTaskSkills(taskId: string, skillIds: string[]) {
  const { data } = await apiFetch<unknown>(`/tasks/${taskId}/skills`, { method: "PUT", body: { skillIds } });
  return data;
}

export async function publishTask(taskId: string) {
  const { data } = await apiPost<unknown>(`/tasks/${taskId}/publish`);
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
  const { data } = await apiFetch<unknown>(`/tasks/${taskId}/quiz`, { method: "PUT", body: input });
  return data;
}

export async function getOffer(offerId: string) {
  const { data } = await apiGet<ApiOffer>(`/offers/${offerId}`);
  return data;
}

export async function getOfferTasks(offerId: string) {
  const { data } = await apiGet<ApiTask[]>(`/offers/${offerId}/tasks`);
  return Array.isArray(data) ? data : [];
}

export async function getTaskQuiz(taskId: string) {
  const { data } = await apiGet<TaskQuiz>(`/tasks/${taskId}/quiz`);
  return data ?? null;
}


export type TaskFile = { id: string; name: string; sizeBytes?: number; createdAt?: string };

export async function listTaskFiles(taskId: string): Promise<TaskFile[]> {
  const { data } = await apiGet<TaskFile[]>(`/tasks/${taskId}/files`);
  return Array.isArray(data) ? data : [];
}

export async function deleteTaskFile(fileId: string) {
  const { data } = await apiFetch<unknown>(`/files/${fileId}`, { method: "DELETE" });
  return data;
}

export async function updateTask(taskId: string, input: Partial<CreateTaskInput>) {
  const { data } = await apiFetch<unknown>(`/tasks/${taskId}`, { method: "PATCH", body: input });
  return data;
}
