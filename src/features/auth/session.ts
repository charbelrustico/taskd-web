import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { relayApiCookies } from "@/lib/api/cookies";
import { apiGet } from "@/lib/api-client";
import { publicUserSchema, type PublicUser } from "@/lib/api/contracts";
import { SESSION_COOKIE } from "@/lib/constants";

export type CurrentSession =
  | { status: "authenticated"; user: PublicUser }
  | { status: "unauthenticated" }
  | { status: "suspended" }
  | { status: "unavailable" };

/** Relaie le cookie HttpOnly posé par l'API vers le navigateur. */
export async function relaySessionCookie(response: Response): Promise<void> {
  await relayApiCookies(response, [SESSION_COOKIE]);
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** GET /api/v1/auth/me — validation serveur de la session et lecture du rôle. */
export async function getCurrentSession(): Promise<CurrentSession> {
  try {
    const { data } = await apiGet<unknown>("/auth/me");
    const user = (data as { user?: unknown } | undefined)?.user;
    const parsed = publicUserSchema.safeParse(user);
    if (!parsed.success) return { status: "unavailable" };

    return { status: "authenticated", user: parsed.data };
  } catch (error) {
    const code = errorCode(error);
    if (code === "UNAUTHENTICATED") return { status: "unauthenticated" };
    if (code === "ACCOUNT_SUSPENDED") return { status: "suspended" };
    return { status: "unavailable" };
  }
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const session = await getCurrentSession();
  return session.status === "authenticated" ? session.user : null;
}

/**
 * Garde serveur des layouts protégés. Une session invalide redirige vers la
 * connexion ; une panne réseau ou serveur ne supprime jamais le cookie.
 */
export async function requireUser(): Promise<PublicUser> {
  const session = await getCurrentSession();

  if (session.status === "authenticated") return session.user;
  if (session.status === "unauthenticated") {
    return redirectToLogin("session_expired");
  }
  if (session.status === "suspended") {
    return redirectToLogin("account_suspended");
  }

  return redirectToLogin("service_unavailable");
}

function errorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" ? code : undefined;
}

async function redirectToLogin(reason: string): Promise<never> {
  const currentPath = await readableCurrentPath();
  const params = new URLSearchParams({ reason });

  if (currentPath && !currentPath.startsWith("/login")) {
    params.set("next", currentPath);
  }

  redirect(`/login?${params.toString()}`);
}

async function readableCurrentPath(): Promise<string | null> {
  const requestHeaders = await headers();
  const pathname = requestHeaders.get("x-pathname");
  return pathname?.startsWith("/") ? pathname : null;
}

export type AppRole = "delegator" | "collaborator";

export async function requireRole(role: AppRole): Promise<PublicUser> {
  const user = await requireUser();
  if (user.role === "both" || user.role === role) return user;
  // Rôle connecté mais mauvais espace : renvoyer vers l'espace correspondant.
  redirect(role === "delegator" ? "/offers" : "/my-offers");
}
