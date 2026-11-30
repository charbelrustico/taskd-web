import { z } from "zod";

/**
 * Contrats des réponses de l'API, dans le même ordre que les DTO backend.
 * Une nouvelle feature back ajoute ici son schéma avant d'être consommée.
 */

export const publicUserSchema = z.object({
  id: z.string().uuid(),
  lastName: z.string(),
  firstName: z.string(),
  email: z.string().email(),
  phoneNumber: z.string(),
  profession: z.string(),
  role: z.enum(["delegator", "collaborator", "both", "none"]),
});

export type PublicUser = z.infer<typeof publicUserSchema>;

export const authResponseSchema = z.object({ user: publicUserSchema });
