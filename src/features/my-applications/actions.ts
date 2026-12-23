"use server";

import { revalidatePath } from "next/cache";
import { withdrawApplication } from "./api";

type ServerError = {
  payload?: { message?: string };
  message?: string;
  fieldErrors?: unknown;
  code?: unknown;
  status?: number;
};

export async function withdrawApplicationAction(formData: FormData): Promise<{ ok: boolean; message?: string }> {
  const taskId = String(formData.get("taskId") ?? "");
  if (!taskId) return { ok: false, message: "Tâche introuvable." };
  try {
    await withdrawApplication(taskId);
    revalidatePath("/my-applications");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error: unknown) {
    const err = error as ServerError;
    return { ok: false, message: err?.payload?.message ?? err?.message ?? "Impossible de retirer la candidature." };
  }
}
