import "server-only";
import { apiGet, apiPost, apiPatch, apiDelete, apiFetch } from "@/lib/api-client";

type ServerError = {
  payload?: { message?: string };
  message?: string;
  fieldErrors?: unknown;
  code?: unknown;
  status?: number;
};

export type JobProfile = { id: string; title: string; rank: number };
export type CvExperience = { id: string; name: string; startDate: string; endDate: string | null; activity: string | null };
export type CvSkill = { id: string; name: string; function: string | null };
export type CvRecord = { id: string; function: string; biography: string | null; experiences: CvExperience[]; skills: CvSkill[] } | null;

export async function listJobProfiles(): Promise<JobProfile[]> {
  const { data } = await apiGet<JobProfile[]>("/me/job-profiles");
  return Array.isArray(data) ? data : [];
}

export async function createJobProfile(title: string) {
  return apiPost<JobProfile>("/me/job-profiles", { title });
}

export async function updateJobProfile(id: string, title: string) {
  return apiPatch<JobProfile>(`/me/job-profiles/${id}`, { title });
}

export async function deleteJobProfile(id: string) {
  return apiDelete(`/me/job-profiles/${id}`);
}

export async function getMyCv(): Promise<CvRecord> {
  try {
    const { data } = await apiGet<CvRecord>("/me/cv");
    return data ?? null;
  } catch (e: unknown) {
    const err = e as ServerError;
    if (err?.status === 404) return null;
    throw err;
  }
}

export async function upsertCv(input: { function: string; biography?: string | null }) {
  return apiFetch<CvRecord>("/me/cv", { method: "PUT", body: input });
}

export async function createExperience(input: { name: string; startDate: string; endDate?: string | null; activity?: string | null }) {
  return apiPost<CvExperience>("/me/cv/experiences", input);
}

export async function updateExperience(id: string, input: { name?: string; startDate?: string; endDate?: string | null; activity?: string | null }) {
  return apiPatch<CvExperience>(`/me/cv/experiences/${id}`, input);
}

export async function deleteExperience(id: string) {
  return apiDelete(`/me/cv/experiences/${id}`);
}

export async function replaceCvSkills(skills: Array<{ skillId: string; function?: string | null }>) {
  return apiFetch<{ saved: true }>("/me/cv/skills", { method: "PUT", body: { skills } });
}
