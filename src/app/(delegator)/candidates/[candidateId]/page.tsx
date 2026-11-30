import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { CandidateProfile, getCandidate } from "@/features/candidates";

type CandidatePageProps = { params: Promise<{ candidateId: string }> };

export async function generateMetadata({ params }: CandidatePageProps): Promise<Metadata> {
  const { candidateId } = await params;
  const candidate = await getCandidate(candidateId);
  return { title: candidate?.fullName ?? "Candidat introuvable" };
}

export default async function CandidatePage({ params }: CandidatePageProps) {
  const { candidateId } = await params;
  const candidate = await getCandidate(candidateId);
  if (!candidate) notFound();

  return (
    <PageShell>
      <CandidateProfile candidate={candidate} />
    </PageShell>
  );
}
