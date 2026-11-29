import "server-only";
import type { Offer, QuizQuestion } from "@/lib/domain";
import { OFFERS, QUIZ_QUESTIONS } from "@/lib/mock-data";

export type OfferFilters = {
  q?: string;
  skill?: string;
  limit: number;
};

export type PublicQuizQuestion = Omit<QuizQuestion, "correctOptionIds">;

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export async function searchOffers(filters: OfferFilters): Promise<{ items: Offer[]; total: number }> {
  const query = filters.q ? normalize(filters.q) : "";

  const matches = OFFERS.filter((offer) => {
    const matchesQuery =
      !query || normalize(offer.title).includes(query) || normalize(offer.description).includes(query);
    const matchesSkill = !filters.skill || offer.skills.includes(filters.skill);
    return matchesQuery && matchesSkill;
  });

  return { items: matches.slice(0, filters.limit), total: matches.length };
}

export async function getOffer(offerId: string): Promise<Offer | null> {
  return OFFERS.find((offer) => offer.id === offerId) ?? null;
}

export async function getQuiz(offerId: string): Promise<QuizQuestion[] | null> {
  const offer = await getOffer(offerId);
  return offer ? QUIZ_QUESTIONS : null;
}

export async function getPublicQuiz(offerId: string): Promise<PublicQuizQuestion[] | null> {
  const questions = await getQuiz(offerId);
  if (!questions) return null;
  return questions.map(({ id, text, options }) => ({ id, text, options }));
}
