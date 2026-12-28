import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { QuizRunner, getPublicQuiz } from "@/features/offers";
import { startQuizAttemptAction } from "@/features/offers/actions";

export const metadata: Metadata = { title: "Quiz" };

type QuizPageProps = { params: Promise<{ offerId: string }> };

export default async function QuizPage({ params }: QuizPageProps) {
  const { offerId } = await params;
  const [questions, attempt] = await Promise.all([
    getPublicQuiz(offerId),
    startQuizAttemptAction(offerId),
  ]);
  if (!questions) notFound();

  return (
    <PageShell>
      <QuizRunner
        offerId={offerId}
        questions={questions}
        attemptId={attempt.attemptId ?? undefined}
        startError={attempt.error}
      />
    </PageShell>
  );
}
