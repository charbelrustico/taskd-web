import "server-only";
import type { Candidate, Offer, Task } from "@/lib/domain";
import { CANDIDATES, OFFERS } from "@/lib/mock-data";

export type OfferFilters = { q?: string; skill?: string };

export type TaskWithCandidates = Task & { candidates: Candidate[] };

export type OfferWithTasks = Omit<Offer, "tasks"> & { tasks: TaskWithCandidates[] };

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export async function listMyOffers(filters: OfferFilters): Promise<Offer[]> {
  const query = filters.q ? normalize(filters.q) : "";

  return OFFERS.filter((offer) => {
    const matchesQuery = !query || normalize(offer.title).includes(query);
    const matchesSkill = !filters.skill || offer.skills.includes(filters.skill);
    return matchesQuery && matchesSkill;
  });
}

export async function getMyOffer(offerId: string): Promise<OfferWithTasks | null> {
  const offer = OFFERS.find((item) => item.id === offerId);
  if (!offer) return null;

  return {
    ...offer,
    tasks: offer.tasks.map((task) => ({
      ...task,
      candidates: CANDIDATES.filter((candidate) => task.candidateIds.includes(candidate.id)),
    })),
  };
}
