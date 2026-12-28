"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { apiPost } from "@/lib/api-client";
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

export async function startQuizAttemptAction(taskId: string): Promise<{ attemptId: string | null; error?: string }> {
  try {
    const { data } = await apiPost<{ id: string }>(`/tasks/${taskId}/quiz-attempts`);
    return { attemptId: data?.id ?? null };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { attemptId: null, error: err?.payload?.message ?? err?.message ?? "Impossible de démarrer le quiz." };
  }
}

export async function submitQuizAttemptAction(
  attemptId: string,
  answers: Array<{ questionId: string; optionId: string }>,
): Promise<{ ok: boolean; score?: number; message?: string }> {
  try {
    // Submit each answered question in order (backend enforces question order).
    for (const a of answers) {
      if (!a.questionId || !a.optionId) continue;
      try {
        await apiPost(`/quiz-attempts/${attemptId}/answers`, { questionId: a.questionId, optionId: a.optionId });
      } catch (e: unknown) {
        const err = e as ServerError;
        // Ignore if already saved/submitted; surface other errors.
        const code = String(err?.code ?? "");
        if (err?.status === 409 && (code === "QUIZ_ALREADY_SUBMITTED" || code === "INVALID_STATUS" || code === "CONFLICT")) {
          // continue
        } else if (err?.status === 409) {
          // unknown 409 (e.g. order) - continue, submit will reflect saved state
        } else {
          throw e;
        }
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
