"use server";

import { revalidatePath } from "next/cache";
import {
  createJobProfile as createJobProfileApi,
  deleteJobProfile as deleteJobProfileApi,
  upsertCv as upsertCvApi,
  createExperience as createExperienceApi,
  updateExperience as updateExperienceApi,
  deleteExperience as deleteExperienceApi,
  replaceCvSkills as replaceCvSkillsApi,
} from "./api";

type ServerError = {
  payload?: { message?: string };
  message?: string;
  fieldErrors?: unknown;
  code?: unknown;
  status?: number;
};

export async function addJobProfileAction(title: string) {
  const trimmed = title.trim();
  if (!trimmed) return { ok: false as const, message: "Saisissez l'intitulé du profil." };
  try {
    await createJobProfileApi(trimmed);
    revalidatePath("/profile/complete");
    return { ok: true as const };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false as const, message: err?.payload?.message ?? err?.message ?? "Impossible d'ajouter ce profil." };
  }
}

export async function removeJobProfileAction(id: string) {
  try {
    await deleteJobProfileApi(id);
    revalidatePath("/profile/complete");
    return { ok: true as const };
  } catch (e: unknown) {
    const err = e as ServerError;
    return { ok: false as const, message: err?.payload?.message ?? "Impossible de supprimer ce profil." };
  }
}

export type CvSaveInput = {
  function: string;
  biography?: string | null;
  experiences: Array<{ id?: string; name: string; startDate: string; endDate?: string | null; activity?: string | null }>;
  skills: Array<{ skillId: string; function?: string | null }>;
  deletedExperienceIds?: string[];
};

export async function saveCvAction(input: CvSaveInput) {
  try {
    await upsertCvApi({ function: input.function, biography: input.biography ?? null });
    for (const id of input.deletedExperienceIds ?? []) {
      await deleteExperienceApi(id).catch(() => undefined);
    }
    for (const exp of input.experiences) {
      if (exp.id) {
        await updateExperienceApi(exp.id, {
          name: exp.name,
          startDate: exp.startDate,
          endDate: exp.endDate ?? null,
          activity: exp.activity ?? null,
        });
      } else {
        await createExperienceApi({
          name: exp.name,
          startDate: exp.startDate,
          endDate: exp.endDate ?? null,
          activity: exp.activity ?? null,
        });
      }
    }
    if (input.skills.length > 0) {
      await replaceCvSkillsApi(input.skills);
    }
    revalidatePath("/profile/cv");
    return { ok: true as const };
  } catch (e: unknown) {
    const err = e as ServerError;
    const fieldErrors = err?.fieldErrors;
    return { ok: false as const, message: err?.payload?.message ?? err?.message ?? "Impossible d'enregistrer le CV.", fieldErrors };
  }
}
