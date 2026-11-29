import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { QuizResult } from "@/features/offers";

export const metadata: Metadata = { title: "Résultat du quiz" };

type QuizResultPageProps = { searchParams: Promise<{ score?: string }> };

export default async function QuizResultPage({ searchParams }: QuizResultPageProps) {
  const { score } = await searchParams;
  const parsed = Number.parseInt(score ?? "0", 10);
  const safeScore = Number.isFinite(parsed) ? Math.min(100, Math.max(0, parsed)) : 0;

  return (
    <PageShell>
      <QuizResult score={safeScore} />
    </PageShell>
  );
}
