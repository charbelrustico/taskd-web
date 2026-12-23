import "server-only";
import { apiDelete, apiGet } from "@/lib/api-client";

export type ApiMyApplication = {
  taskId: string;
  taskName: string;
  offerId: string;
  offerName: string;
  status: string;
  appliedAt: string | Date;
  motivationMessage: string | null;
  decidedAt: string | Date | null;
  agreedAmount: number | null;
  respondedAt: string | Date | null;
  quizScore: number | null;
};

export type MyApplication = ApiMyApplication & {
  appliedAt: string;
  decidedAt: string | null;
  respondedAt: string | null;
};

function toIsoDate(value: string | Date | null | undefined): string | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export async function listMyApplications(): Promise<MyApplication[]> {
  const { data } = await apiGet<ApiMyApplication[]>("/me/applications");
  return (Array.isArray(data) ? data : []).map((app) => ({
    ...app,
    appliedAt: toIsoDate(app.appliedAt) ?? "",
    decidedAt: toIsoDate(app.decidedAt),
    respondedAt: toIsoDate(app.respondedAt),
  }));
}

export async function withdrawApplication(taskId: string): Promise<void> {
  await apiDelete<void>(`/tasks/${taskId}/applications/me`);
}
