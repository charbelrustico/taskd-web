"use server";

import { revalidatePath } from "next/cache";
import { apiPost } from "@/lib/api-client";

type ServerError = {
  payload?: { message?: string };
  message?: string;
  fieldErrors?: unknown;
  code?: unknown;
  status?: number;
};

export async function acceptCandidateAction(taskId: string, collaboratorId: string) {
  try {
    await apiPost(`/tasks/${taskId}/applications/${collaboratorId}/accept`, {});
    revalidatePath("/my-offers");
    return { ok: true as const };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false as const, message: err?.payload?.message ?? err?.message ?? "Impossible d'accepter." };
  }
}

export async function rejectCandidateAction(taskId: string, collaboratorId: string, reason = "") {
  try {
    await apiPost(`/tasks/${taskId}/applications/${collaboratorId}/reject`, { rejectionReason: reason || undefined });
    revalidatePath("/my-offers");
    return { ok: true as const };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false as const, message: err?.payload?.message ?? err?.message ?? "Impossible de refuser." };
  }
}

export async function retestCandidateAction(taskId: string, collaboratorId: string) {
  try {
    await apiPost(`/tasks/${taskId}/applications/${collaboratorId}/retest`);
    revalidatePath("/my-offers");
    return { ok: true as const };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false as const, message: err?.payload?.message ?? err?.message ?? "Impossible de créer le retest." };
  }
}
