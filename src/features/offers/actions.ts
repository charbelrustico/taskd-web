"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { apiGet, apiPost } from "@/lib/api-client";
import { applyToTask, getQuiz } from "./api";

type ServerError = {
  payload?: { message?: string };
  message?: string;
  fieldErrors?: unknown;
  code?: unknown;
  status?: number;
};

const answersSchema = z.record(z.string(), z.array(z.string()));

export async function applyToTaskAction(taskId: string): Promise<{ ok: boolean; message?: string }> {
  try {
    await applyToTask(taskId);
    return { ok: true };
  } catch (e: unknown) {
    const err = e as ServerError;
    // 409 = already applied -> let user continue to quiz
    if (err?.status === 409) return { ok: true };
    return { ok: false, message: err?.payload?.message ?? err?.message ?? "Impossible de postuler." };
  }
}

export async function startQuizAttemptAction(taskId: string): Promise<string | null> {
  try {
    const { data } = await apiPost<{ id: string }>(`/tasks/${taskId}/quiz-attempts`);
    return data?.id ?? null;
  } catch {
    // if already started, try to get? backend returns attempt on startOrResume
    return null;
  }
}

export async function submitQuizAttemptAction(
  attemptId: string,
  answers: Record<string, string[]>,
): Promise<{ ok: boolean; score?: number; message?: string }> {
  const parsed = answersSchema.safeParse(answers);
  const safe = parsed.success ? parsed.data : {};
  try {
    // submit each answered question (single choice expected by backend answer endpoint)
    for (const [questionId, optionIds] of Object.entries(safe)) {
      const optionId = optionIds[0];
      if (!optionId) continue;
      try {
        await apiPost(`/quiz-attempts/${attemptId}/answers`, { questionId, optionId });
      } catch {
        // ignore individual answer errors (may already be saved / order issues)
      }
    }
    const { data } = await apiPost<{ score?: number }>(`/quiz-attempts/${attemptId}/submit`);
    return { ok: true, score: typeof data?.score === "number" ? data.score : 0 };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false, message: err?.payload?.message ?? err?.message ?? "Impossible de soumettre le quiz." };
  }
}

// Legacy fallback kept for compatibility with old runner signature.
export async function submitQuizAction(offerId: string, answers: Record<string, string[]>): Promise<void> {
  const parsed = answersSchema.safeParse(answers);
  const quiz = await getQuiz(offerId);
  if (!quiz || !Array.isArray(quiz.questions)) notFound();
  const questions = quiz.questions;
  const safeAnswers = parsed.success ? parsed.data : {};
  const hasCorrect = questions.every((q) => Array.isArray(q.correctOptionIds));
  const score = hasCorrect
    ? Math.round((questions.filter((question) => {
        const selected = safeAnswers[question.id] ?? [];
        const expected = question.correctOptionIds ?? [];
        return selected.length === expected.length && expected.every((id) => selected.includes(id));
      }).length / Math.max(questions.length, 1)) * 100)
    : 0;
  redirect(`/offers/${encodeURIComponent(offerId)}/quiz/result?score=${score}`);
}
