import type { Offer, Task } from "@/lib/domain";

export type ApiSkill = { id: string; name: string };

export type ApiOffer = {
  id: string;
  name: string;
  minBudget: number;
  maxBudget: number;
  currency: string;
  description: string | null;
  status: string;
  taskCount: number;
  applicationCount: number;
  createdAt: string | Date;
};

export type ApiTask = {
  id: string;
  name: string;
  description: string;
  deadline: string | Date;
  status: string;
  minBudget: number | null;
  maxBudget: number | null;
  requiredLevel: string | null;
  placesCount: number;
  offerId: string;
  skills: ApiSkill[];
};

export type ApiOpenTask = ApiTask & {
  offerName: string;
  delegatorId: string;
  delegatorName: string;
  remainingPlaces: number;
  hasQuiz: boolean;
  questionCount: number;
  alreadyApplied: boolean;
};

// Miniature par défaut tant que le stockage ne gère pas de miniatures par tâche.
const DEFAULT_THUMBNAIL = "/images/offers/thumbnail.jpg";

function toIsoDate(value: string | Date): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export function mapTaskToOfferCard(task: ApiOpenTask): Offer {
  return {
    id: task.id, // route uses task id for browse/detail
    title: task.name,
    description: task.description,
    skills: task.skills.map((s) => s.name),
    budgetMin: task.minBudget ?? 0,
    budgetMax: task.maxBudget ?? 0,
    currency: (task.offerName ? "XOF" : "XOF") as "XOF",
    deadline: toIsoDate(task.deadline),
    delegatorName: task.delegatorName,
    thumbnail: DEFAULT_THUMBNAIL,
    availableTasks: task.remainingPlaces,
    rating: 0,
    reviewCount: 0,
    attachments: [],
    reviews: [],
    tasks: [mapApiTask(task)],
  };
}

export function mapApiTask(task: ApiTask): Task {
  return {
    id: task.id,
    title: task.name,
    description: task.description,
    skills: task.skills.map((s) => s.name),
    budgetMin: task.minBudget ?? 0,
    budgetMax: task.maxBudget ?? 0,
    currency: "XOF",
    deadline: toIsoDate(task.deadline),
    thumbnail: DEFAULT_THUMBNAIL,
    candidateIds: [],
  };
}

export function mapOfferDetail(offer: ApiOffer, tasks: ApiTask[], delegatorName = ""): Offer {
  const first = tasks[0];
  const skills = Array.from(new Set(tasks.flatMap((t) => t.skills.map((s) => s.name))));
  return {
    id: offer.id,
    title: offer.name,
    description: offer.description ?? "",
    skills,
    budgetMin: offer.minBudget,
    budgetMax: offer.maxBudget,
    currency: (offer.currency as "XOF") || "XOF",
    deadline: first ? toIsoDate(first.deadline) : toIsoDate(offer.createdAt),
    delegatorName,
    thumbnail: DEFAULT_THUMBNAIL,
    availableTasks: tasks.filter((t) => t.status === "published" || t.status === "selecting").length,
    rating: 0,
    reviewCount: 0,
    attachments: [],
    reviews: [],
    tasks: tasks.map(mapApiTask),
  };
}
