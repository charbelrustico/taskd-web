import { z } from "zod";

export const LEVELS = [
  { value: "beginner", label: "Débutant" },
  { value: "intermediate", label: "Intermédiaire" },
  { value: "confirmed", label: "Confirmé" },
  { value: "expert", label: "Expert" },
] as const;

export const SKILL_OPTIONS = [
  "Web Design",
  "Java",
  "Marketing",
  "DevOps",
  "Arduino",
  "IA",
  "Développement mobile",
  "UX/UI Design",
] as const;

export const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "pdf", "docx", "ppt", "pptx"] as const;
export const MAX_FILE_SIZE_BYTES = 30 * 1024 * 1024;

export type DraftOption = { id: string; label: string; correct: boolean };
export type DraftQuestion = { id: string; text: string; options: DraftOption[] };
export type DraftFile = { id: string; name: string; size: number; file?: File };

export type TaskDraft = {
  name: string;
  description: string;
  deadline: string;
  files: DraftFile[];
  skills: string[];
  level: string;
  budgetMin: string;
  budgetMax: string;
  questions: DraftQuestion[];
};

export type StepErrors = Record<string, string>;

export const taskStepSchema = z.object({
  name: z.string().trim().min(5, "Donnez un nom à la tâche (5 caractères minimum)."),
  description: z.string().trim().min(30, "Décrivez la tâche en quelques mots (30 caractères minimum)."),
  deadline: z.string().min(1, "Choisissez une deadline."),
});

const budgetField = (message: string) =>
  z
    .string()
    .trim()
    .refine((value) => value !== "" && Number.isFinite(Number(value)) && Number(value) > 0, message);

export const skillsStepSchema = z
  .object({
    skills: z.array(z.string()).min(1, "Choisissez au moins une compétence."),
    level: z.string().min(1, "Choisissez un niveau."),
    budgetMin: budgetField("Indiquez un budget minimum valide."),
    budgetMax: budgetField("Indiquez un budget maximum valide."),
  })
  .refine((data) => Number(data.budgetMax) >= Number(data.budgetMin), {
    path: ["budgetMax"],
    message: "Le budget maximum doit être supérieur ou égal au minimum.",
  });

export const offerSchema = z
  .object({
    name: z.string().trim().min(1, "Donnez un nom à l’offre."),
    budgetMin: budgetField("Indiquez un budget minimum valide."),
    budgetMax: budgetField("Indiquez un budget maximum valide."),
  })
  .refine((data) => Number(data.budgetMax) >= Number(data.budgetMin), {
    path: ["budgetMax"],
    message: "Le budget maximum doit être supérieur ou égal au minimum.",
  });

export function toStepErrors(error: z.ZodError): StepErrors {
  const errors: StepErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export function validateQuestions(questions: readonly DraftQuestion[]): string | null {
  if (questions.length === 0) return "Ajoutez au moins une question.";

  for (const [index, question] of questions.entries()) {
    const label = `Question ${index + 1}`;
    const text = question.text.trim();
    if (!text) return `${label} : saisissez l'intitulé de la question.`;
    if (text.length < 10) return `${label} : l'intitulé doit contenir au moins 10 caractères.`;
    const filled = question.options.filter((option) => option.label.trim());
    if (filled.length < 2) return `${label} : ajoutez au moins deux réponses.`;
    if (filled.length > 6) return `${label} : 6 réponses maximum.`;
    const correctCount = filled.filter((option) => option.correct).length;
    if (correctCount !== 1) return `${label} : cochez une seule bonne réponse.`;
  }
  return null;
}

export function validateFiles(files: readonly File[]): { accepted: DraftFile[]; errors: string[] } {
  const accepted: DraftFile[] = [];
  const errors: string[] = [];

  for (const file of files) {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(extension)) {
      errors.push(`${file.name} : format non accepté (jpg, png, pdf, docx, ppt).`);
    } else if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.push(`${file.name} : dépasse 30 Mo.`);
    } else {
      accepted.push({ id: `${file.name}-${file.size}-${file.lastModified}`, name: file.name, size: file.size, file });
    }
  }
  return { accepted, errors };
}

export const EMPTY_DRAFT: TaskDraft = {
  name: "",
  description: "",
  deadline: "",
  files: [],
  skills: [],
  level: "expert",
  budgetMin: "",
  budgetMax: "",
  questions: [],
};
