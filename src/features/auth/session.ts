import "server-only";
import { cookies } from "next/headers";
import { relayApiCookies } from "@/lib/api/cookies";
import { apiGet } from "@/lib/api-client";
import { publicUserSchema, type PublicUser } from "@/lib/api/contracts";
import { SESSION_COOKIE } from "@/lib/constants";

/** Relaie le cookie HttpOnly posé par l'API vers le navigateur. */
export async function relaySessionCookie(response: Response): Promise<void> {
  await relayApiCookies(response, [SESSION_COOKIE]);
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** GET /api/v1/auth/me — validation serveur de la session et lecture du rôle. */
export async function getCurrentUser(): Promise<PublicUser | null> {
  try {
    const { data } = await apiGet<unknown>("/auth/me");
    const user = (data as { user?: unknown } | undefined)?.user;
    const parsed = publicUserSchema.safeParse(user);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
