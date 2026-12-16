import "server-only";
import { apiGet } from "@/lib/api-client";

export type TaskFile = { id: string; name: string; type: string; size: number; path: string; taskId: string | null; createdAt?: string };

export async function listTaskFiles(taskId: string): Promise<TaskFile[]> {
  try {
    const { data } = await apiGet<TaskFile[]>(`/tasks/${taskId}/files`);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
