"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api-client";
import { createOffer, updateOffer, createTask, replaceTaskSkills, saveTaskQuiz, publishTask } from "./api";

type ServerError = {
  payload?: { message?: string };
  message?: string;
  fieldErrors?: unknown;
  code?: unknown;
  status?: number;
};

export async function createOfferAction(input: { offerId?: string; name: string; budgetMin: number; budgetMax: number }) {
  try {
    if (input.offerId) {
      await updateOffer(input.offerId, {
        name: input.name,
        minBudget: input.budgetMin,
        maxBudget: input.budgetMax,
      });
      revalidatePath("/my-offers");
      revalidatePath(`/my-offers/${input.offerId}`);
      return { ok: true as const, offerId: input.offerId };
    }
    const offer = await createOffer({
      name: input.name,
      minBudget: input.budgetMin,
      maxBudget: input.budgetMax,
      currency: "XOF",
    });
    revalidatePath("/my-offers");
    return { ok: true as const, offerId: offer.id as string };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false as const, message: err?.payload?.message ?? err?.message ?? "Impossible d'enregistrer l'offre." , fieldErrors: err?.fieldErrors ?? {} };
  }
}

export type CreateTaskBundleInput = {
  offerId: string;
  taskId?: string; // when editing an existing draft
  name: string;
  description: string;
  deadline: string; // YYYY-MM-DD
  minBudget: number;
  maxBudget: number;
  requiredLevel: string;
  skillIds: string[];
  questions: Array<{ statement: string; options: Array<{ title: string; isCorrect: boolean }>; durationSeconds?: number }>;
};

export async function createTaskBundleAction(input: CreateTaskBundleInput) {
  try {
    // Backend expects ISO datetime; set to end of selected day UTC to satisfy ">= tomorrow".
    const deadlineIso = new Date(`${input.deadline}T23:59:59.000Z`).toISOString();
    const taskPayload = {
      name: input.name,
      description: input.description,
      deadline: deadlineIso,
      minBudget: input.minBudget,
      maxBudget: input.maxBudget,
      requiredLevel: input.requiredLevel,
    };

    let taskId = input.taskId;
    if (taskId) {
      await apiFetch(`/tasks/${taskId}`, { method: "PATCH", body: taskPayload });
    } else {
      const task = await createTask(input.offerId, taskPayload);
      taskId = task.id as string;
    }

    if (input.skillIds.length > 0) {
      await replaceTaskSkills(taskId, input.skillIds);
    }

    if (input.questions.length > 0) {
      await saveTaskQuiz(taskId, {
        title: `Quiz - ${input.name}`.slice(0, 160),
        questions: input.questions,
      });
    }

    await publishTask(taskId);
    revalidatePath("/my-offers");
    revalidatePath(`/my-offers/${input.offerId}`);
    revalidatePath("/offers");
    return { ok: true as const, taskId };
  } catch (e: unknown) {
    const err = e as ServerError;
    return {
      ok: false as const,
      message: err?.payload?.message ?? err?.message ?? "Impossible de créer la tâche.",
      fieldErrors: err?.fieldErrors ?? {},
      code: err?.code,
    };
  }
}

export async function uploadTaskFileAction(taskId: string, formData: FormData): Promise<{ ok: boolean; message?: string }> {
  try {
    await apiFetch(`/tasks/${taskId}/files`, { method: "POST", body: formData });
    return { ok: true };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false, message: err?.payload?.message ?? err?.message ?? "Impossible d'uploader le fichier." };
  }
}


export async function saveOfferSectionAction(input: { offerId: string; name: string; budgetMin: number; budgetMax: number }) {
  try {
    await updateOffer(input.offerId, {
      name: input.name,
      minBudget: input.budgetMin,
      maxBudget: input.budgetMax,
    });
    revalidatePath("/my-offers");
    revalidatePath(`/my-offers/${input.offerId}`);
    revalidatePath(`/my-offers/${input.offerId}/edit`);
    return { ok: true as const };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false as const, message: err?.payload?.message ?? err?.message ?? "Impossible d'enregistrer l'offre." };
  }
}

export async function saveTaskSectionAction(input: {
  offerId: string;
  taskId: string;
  name: string;
  description: string;
  deadline: string;
  minBudget: number;
  maxBudget: number;
  requiredLevel: string;
  skillIds: string[];
}) {
  try {
    const deadlineIso = new Date(`${input.deadline}T23:59:59.000Z`).toISOString();
    await apiFetch(`/tasks/${input.taskId}`, {
      method: "PATCH",
      body: {
        name: input.name,
        description: input.description,
        deadline: deadlineIso,
        minBudget: input.minBudget,
        maxBudget: input.maxBudget,
        requiredLevel: input.requiredLevel,
      },
    });
    await replaceTaskSkills(input.taskId, input.skillIds);
    revalidatePath(`/my-offers/${input.offerId}`);
    revalidatePath(`/my-offers/${input.offerId}/edit`);
    return { ok: true as const };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false as const, message: err?.payload?.message ?? err?.message ?? "Impossible d'enregistrer la tâche." };
  }
}

export async function saveTaskQuizAction(input: {
  offerId: string;
  taskId: string;
  taskName: string;
  questions: Array<{ statement: string; options: Array<{ title: string; isCorrect: boolean }>; durationSeconds?: number }>;
}) {
  try {
    await saveTaskQuiz(input.taskId, {
      title: `Quiz - ${input.taskName}`.slice(0, 160),
      questions: input.questions,
    });
    revalidatePath(`/my-offers/${input.offerId}/edit`);
    return { ok: true as const };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false as const, message: err?.payload?.message ?? err?.message ?? "Impossible d'enregistrer le quiz." };
  }
}

export async function deleteTaskFileAction(input: { offerId: string; fileId: string }) {
  try {
    await apiFetch(`/files/${input.fileId}`, { method: "DELETE" });
    revalidatePath(`/my-offers/${input.offerId}/edit`);
    return { ok: true as const };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false as const, message: err?.payload?.message ?? err?.message ?? "Impossible de supprimer le fichier." };
  }
}
