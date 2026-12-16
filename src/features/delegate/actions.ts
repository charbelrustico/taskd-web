"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api-client";
import { createOffer, createTask, replaceTaskSkills, saveTaskQuiz, publishTask } from "./api";

export async function createOfferAction(input: { name: string; budgetMin: number; budgetMax: number }) {
  try {
    const offer = await createOffer({
      name: input.name,
      minBudget: input.budgetMin,
      maxBudget: input.budgetMax,
      currency: "XOF",
    });
    revalidatePath("/my-offers");
    return { ok: true as const, offerId: offer.id as string };
  } catch (e: any) {
    return { ok: false as const, message: e?.payload?.message ?? e?.message ?? "Impossible de créer l'offre." , fieldErrors: e?.fieldErrors ?? {} };
  }
}

export type CreateTaskBundleInput = {
  offerId: string;
  name: string;
  description: string;
  deadline: string; // YYYY-MM-DD
  minBudget: number;
  maxBudget: number;
  requiredLevel: string;
  skillIds: string[];
  questions: Array<{ text: string; options: Array<{ title: string; isCorrect: boolean }> }>;
};

export async function createTaskBundleAction(input: CreateTaskBundleInput) {
  try {
    // Backend expects ISO datetime; set to end of selected day UTC to satisfy ">= tomorrow".
    const deadlineIso = new Date(`${input.deadline}T23:59:59.000Z`).toISOString();
    const task = await createTask(input.offerId, {
      name: input.name,
      description: input.description,
      deadline: deadlineIso,
      minBudget: input.minBudget,
      maxBudget: input.maxBudget,
      requiredLevel: input.requiredLevel,
    });
    const taskId = task.id as string;

    if (input.skillIds.length > 0) {
      await replaceTaskSkills(taskId, input.skillIds);
    }

    if (input.questions.length > 0) {
      await saveTaskQuiz(taskId, input.questions);
    }

    await publishTask(taskId);
    revalidatePath("/my-offers");
    revalidatePath(`/my-offers/${input.offerId}`);
    revalidatePath("/offers");
    return { ok: true as const, taskId };
  } catch (e: any) {
    return {
      ok: false as const,
      message: e?.payload?.message ?? e?.message ?? "Impossible de créer la tâche.",
      fieldErrors: e?.fieldErrors ?? {},
      code: e?.code,
    };
  }
}

export async function uploadTaskFileAction(taskId: string, formData: FormData): Promise<{ ok: boolean; message?: string }> {
  try {
    await apiFetch(`/tasks/${taskId}/files`, { method: "POST", body: formData });
    return { ok: true };
  } catch (e: any) {
    return { ok: false, message: e?.payload?.message ?? e?.message ?? "Impossible d'uploader le fichier." };
  }
}
