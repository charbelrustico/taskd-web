import "server-only";
import { apiGet } from "@/lib/api-client";
import type { Candidate } from "@/lib/domain";

type CollaboratorProfile = {
  firstName?: string;
  lastName?: string;
  cv?: {
    experiences?: Array<{
      id: string;
      name: string;
      activity: string;
      startDate: string;
      endDate: string;
    }>;
    biography?: string;
    function?: string;
  };
  collaboratorId?: string;
  id?: string;
  email?: string;
  phoneNumber?: string;
  profession?: string;
};

function mapProfileToCandidate(profile: CollaboratorProfile): Candidate {
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ") || "Candidat";
  const cv = profile.cv;
  const experiences = (cv?.experiences ?? []).map((e) => ({
    id: e.id,
    organization: e.name ?? "",
    title: e.activity ?? "",
    period: [e.startDate, e.endDate].filter(Boolean).join(" - "),
  }));
  const bio = cv?.biography ?? "";
  const profession = profile.profession ?? cv?.function ?? "";
  return {
    id: profile.collaboratorId ?? profile.id ?? "",
    fullName,
    profession,
    email: profile.email ?? "",
    phone: profile.phoneNumber ?? "",
    rating: 0,
    reviewCount: 0,
    quizScore: 0,
    bio,
    photo: "/images/people/candidate-1.jpg",
    tasksDone: 0,
    recommendations: 0,
    hoursWorked: 0,
    reviews: [],
    experiences,
    education: [],
  };
}

export async function listCandidates(): Promise<Candidate[]> {
  // No global "list all candidates" backend endpoint; return empty list.
  // Candidates are shown per task in /my-offers/[offerId].
  return [];
}

export async function getCandidate(candidateId: string): Promise<Candidate | null> {
  try {
    const { data } = await apiGet<CollaboratorProfile>(`/collaborators/${candidateId}/profile`);
    return mapProfileToCandidate(data);
  } catch {
    return null;
  }
}
