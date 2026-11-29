import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { QuizRunner, getPublicQuiz } from "@/features/offers";

export const metadata: Metadata = { title: "Quiz" };

type QuizPageProps = { params: Promise<{ offerId: string }> };

export default async function QuizPage({ params }: QuizPageProps) {
  const { offerId } = await params;
  const questions = await getPublicQuiz(offerId);
  if (!questions) notFound();

  return (
    <PageShell>
      <QuizRunner offerId={offerId} questions={questions} />
    </PageShell>
  );
}
