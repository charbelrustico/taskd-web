import "server-only";
import type { Candidate } from "@/lib/domain";
import { CANDIDATES } from "@/lib/mock-data";

export async function listCandidates(): Promise<Candidate[]> {
  return CANDIDATES;
}

export async function getCandidate(candidateId: string): Promise<Candidate | null> {
  return CANDIDATES.find((candidate) => candidate.id === candidateId) ?? null;
}
