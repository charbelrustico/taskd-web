import "server-only";
import { ApiError, apiFetch } from "@/lib/api-client";
import { authResponseSchema } from "@/lib/api/contracts";
import type { LoginInput, RegisterInput } from "./schemas";
import type { AuthResult } from "./types";

const UNREACHABLE_MESSAGE = "Le serveur est injoignable. Réessayez plus tard.";

function fieldErrorsFrom(messages: readonly string[]): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const message of messages) {
    const field = message.split(" ")[0];
    if (!field) continue;
    errors[field] = [...(errors[field] ?? []), message];
  }
  return errors;
}

function failure(error: unknown, fallback: string): AuthResult {
  if (!(error instanceof ApiError)) return { ok: false, message: UNREACHABLE_MESSAGE };
  if (error.status === 0) return { ok: false, message: UNREACHABLE_MESSAGE };
  if (error.status === 401) return { ok: false, message: "Identifiants incorrects." };
  if (error.status === 409) return { ok: false, message: "Un compte existe déjà avec cet email." };

  if (error.status === 400) {
    const messages = Array.isArray(error.payload.message) ? error.payload.message : [];
    return {
      ok: false,
      message: messages[0] ?? fallback,
      fieldErrors: fieldErrorsFrom(messages),
    };
  }

  return { ok: false, message: fallback };
}

/** POST /api/v1/auth/login — la session est portée par le Set-Cookie de l'API. */
export async function authenticate(input: LoginInput): Promise<AuthResult> {
  try {
    const { data, response } = await apiFetch<unknown>("/auth/login", {
      method: "POST",
      body: input,
    });
    const parsed = authResponseSchema.safeParse(data);
    if (!parsed.success) return { ok: false, message: "Réponse inattendue du serveur." };

    return { ok: true, user: parsed.data.user, response };
  } catch (error) {
    return failure(error, "Connexion impossible pour le moment.");
  }
}

/** POST /api/v1/auth/register — mêmes champs que RegisterDto côté API. */
export async function registerAccount(input: RegisterInput): Promise<AuthResult> {
  try {
    const { data, response } = await apiFetch<unknown>("/auth/register", {
      method: "POST",
      body: input,
    });
    const parsed = authResponseSchema.safeParse(data);
    if (!parsed.success) return { ok: false, message: "Réponse inattendue du serveur." };

    return { ok: true, user: parsed.data.user, response };
  } catch (error) {
    return failure(error, "Inscription impossible pour le moment.");
  }
}

/** POST /api/v1/auth/logout — le cookie entrant est transmis par apiFetch. */
export async function logout(): Promise<void> {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } catch {
    // Le cookie local est supprimé dans tous les cas par logoutAction.
  }
}
