import "server-only";
import { ApiError, apiFetch } from "@/lib/api-client";
import { authResponseSchema } from "@/lib/api/contracts";
import {
  presentApiError,
  presentErrorCode,
} from "@/lib/api/error-presenter";
import type { LoginInput, RegisterInput } from "./schemas";
import type { AuthFailure, AuthResult } from "./types";

function failure(error: unknown): AuthFailure {
  if (error instanceof ApiError) return { ok: false, ...presentApiError(error) };
  return { ok: false, ...presentErrorCode("NETWORK_ERROR") };
}

function invalidResponse(): AuthFailure {
  return { ok: false, ...presentErrorCode("INVALID_RESPONSE") };
}

/** POST /api/v1/auth/login — la session est portée par le Set-Cookie de l'API. */
export async function authenticate(input: LoginInput): Promise<AuthResult> {
  try {
    const { data, response } = await apiFetch<unknown>("/auth/login", {
      method: "POST",
      body: input,
    });
    const parsed = authResponseSchema.safeParse(data);
    if (!parsed.success) return invalidResponse();

    return { ok: true, user: parsed.data.user, response };
  } catch (error) {
    return failure(error);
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
    if (!parsed.success) return invalidResponse();

    return { ok: true, user: parsed.data.user, response };
  } catch (error) {
    return failure(error);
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
