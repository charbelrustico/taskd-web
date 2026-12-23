import "server-only";
import { apiGet } from "@/lib/api-client";
import type { Offer, Candidate } from "@/lib/domain";
import {
  mapOfferDetail,
  type ApiOffer,
  type ApiTask,
} from "@/lib/api/mappers";

export type OfferFilters = { q?: string; skillId?: string };

export type TaskWithCandidates = {
  id: string;
  title: string;
  description: string;
  skills: string[];
  budgetMin: number;
  budgetMax: number;
  currency: "XOF";
  deadline: string;
  thumbnail: string;
  candidateIds: string[];
  candidates: Candidate[];
};

export type OfferWithTasks = Omit<Offer, "tasks"> & { tasks: TaskWithCandidates[] };

type Application = {
  collaboratorFirstName?: string;
  firstName?: string;
  collaboratorLastName?: string;
  lastName?: string;
  collaboratorId?: string;
  id?: string;
  profession?: string;
  email?: string;
  phoneNumber?: string;
  quizScore?: number;
  motivationMessage?: string;
};

function mapApplicationToCandidate(app: Application): Candidate {
  const first = app.collaboratorFirstName ?? app.firstName ?? "";
  const last = app.collaboratorLastName ?? app.lastName ?? "";
  const fullName = [first, last].filter(Boolean).join(" ") || "Candidat";
  return {
    id: app.collaboratorId ?? app.id ?? "",
    fullName,
    profession: app.profession ?? "",
    email: app.email ?? "",
    phone: app.phoneNumber ?? "",
    rating: 0,
    reviewCount: 0,
    quizScore: typeof app.quizScore === "number" ? app.quizScore : 0,
    bio: app.motivationMessage ?? "",
    photo: "/images/people/candidate-1.jpg",
    tasksDone: 0,
    recommendations: 0,
    hoursWorked: 0,
    reviews: [],
    experiences: [],
    education: [],
  };
}

export async function listMyOffers(filters: OfferFilters): Promise<Offer[]> {
  const { data } = await apiGet<{ items: ApiOffer[]; total: number }>("/offers/me", {
    page: 1,
    limit: 50,
    search: filters.q,
  });
  const items = data?.items ?? [];

  // Enrich with tasks so cards show real counts/skills/deadlines.
  const offers = await Promise.all(
    items.map(async (o) => {
      try {
        const { data: tasks } = await apiGet<ApiTask[]>(`/offers/${o.id}/tasks`);
        return mapOfferDetail(o, Array.isArray(tasks) ? tasks : [], "");
      } catch {
        return mapOfferDetail(o, [], "");
      }
    }),
  );

  return offers;
}

export async function getMyOffer(offerId: string): Promise<OfferWithTasks | null> {
  try {
    const { data: offer } = await apiGet<ApiOffer>(`/offers/${offerId}`);
    const { data: tasks } = await apiGet<ApiTask[]>(`/offers/${offerId}/tasks`);
    const mapped = mapOfferDetail(offer, Array.isArray(tasks) ? tasks : [], "");
    const tasksWithCandidates: TaskWithCandidates[] = await Promise.all(
      (mapped.tasks ?? []).map(async (t) => {
        try {
          const { data: candidates } = await apiGet<Application[]>(`/tasks/${t.id}/applications`);
          const list = Array.isArray(candidates) ? candidates.map(mapApplicationToCandidate) : [];
          return { ...t, candidates: list, candidateIds: list.map((c) => c.id) };
        } catch {
          return { ...t, candidates: [], candidateIds: [] };
        }
      }),
    );
    return { ...mapped, tasks: tasksWithCandidates };
  } catch {
    return null;
  }
}
