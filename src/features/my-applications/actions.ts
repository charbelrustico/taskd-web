"use server";

import { revalidatePath } from "next/cache";
import { withdrawApplication } from "./api";

export async function withdrawApplicationAction(formData: FormData): Promise<{ ok: boolean; message?: string }> {
  const taskId = String(formData.get("taskId") ?? "");
  if (!taskId) return { ok: false, message: "Tâche introuvable." };
  try {
    await withdrawApplication(taskId);
    revalidatePath("/my-applications");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error: any) {
    return { ok: false, message: error?.payload?.message ?? error?.message ?? "Impossible de retirer la candidature." };
  }
}
