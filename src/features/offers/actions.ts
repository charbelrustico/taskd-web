"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getQuiz } from "./api";

const answersSchema = z.record(z.string(), z.array(z.string()));

function sameSelection(selected: readonly string[], expected: readonly string[]): boolean {
  if (selected.length !== expected.length) return false;
  return expected.every((id) => selected.includes(id));
}

export async function submitQuizAction(offerId: string, answers: Record<string, string[]>): Promise<void> {
  const parsed = answersSchema.safeParse(answers);
  const questions = await getQuiz(offerId);
  if (!questions) notFound();

  const safeAnswers = parsed.success ? parsed.data : {};
  const correctCount = questions.filter((question) =>
    sameSelection(safeAnswers[question.id] ?? [], question.correctOptionIds),
  ).length;
  const score = Math.round((correctCount / questions.length) * 100);

  redirect(`/offers/${encodeURIComponent(offerId)}/quiz/result?score=${score}`);
}
