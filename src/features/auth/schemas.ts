import { z } from "zod";

const requiredText = (message: string) => z.string().trim().min(1, message);

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Saisissez votre email.").email("Adresse email invalide."),
  password: z.string().min(1, "Saisissez votre mot de passe."),
});

export const registerSchema = z.object({
  lastName: requiredText("Le nom est obligatoire."),
  firstName: requiredText("Le prénom est obligatoire."),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^\+229(?:\s?\d){10}$/, "Numéro invalide (ex. +229 01 23 45 67 89).")
    .transform((value) => value.replace(/\s/g, "")),
  email: z.string().trim().min(1, "L’email est obligatoire.").email("Adresse email invalide."),
  profession: requiredText("La profession est obligatoire."),
  password: z
    .string()
    .min(8, "Au moins 8 caractères.")
    .regex(/[A-Za-z]/, "Le mot de passe doit contenir une lettre.")
    .regex(/\d/, "Le mot de passe doit contenir un chiffre."),
  acceptCgu: z.boolean().refine((value) => value, "Vous devez accepter les CGU."),
  role: z.enum(["delegator", "collaborator", "both"], {
    errorMap: () => ({ message: "Choisissez un rôle." }),
  }),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
