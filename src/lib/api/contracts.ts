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

const fieldErrorParamsSchema = z.record(
  z.union([z.string(), z.number(), z.boolean()]),
);

export const fieldErrorSchema = z.object({
  code: z.string(),
  params: fieldErrorParamsSchema.optional(),
});

export const apiErrorPayloadSchema = z.object({
  statusCode: z.number().int(),
  code: z.string(),
  message: z.string(),
  fieldErrors: z.record(fieldErrorSchema),
  details: z.record(z.unknown()),
  retryAfterSeconds: z.number().int().nullable(),
  requestId: z.string(),
});

export type ApiFieldError = z.infer<typeof fieldErrorSchema>;
export type ApiFieldErrors = z.infer<typeof apiErrorPayloadSchema>["fieldErrors"];
export type ApiErrorPayload = z.infer<typeof apiErrorPayloadSchema>;
