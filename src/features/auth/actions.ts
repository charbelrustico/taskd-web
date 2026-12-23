"use server";

import { redirect } from "next/navigation";
import {
  DEFAULT_REDIRECT_AFTER_LOGIN,
  DEFAULT_REDIRECT_AFTER_REGISTER,
} from "@/lib/constants";
import { toSafePath } from "@/lib/safe-redirect";
import { authenticate, logout, registerAccount } from "./api";
import { loginSchema, registerSchema } from "./schemas";
import { destroySession, relaySessionCookie, requireUser, setActiveRoleCookie } from "./session";
import type { AuthActionState } from "./types";

function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function loginAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const raw = {
    email: readText(formData, "email"),
    password: readText(formData, "password"),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      tone: "error",
      code: "VALIDATION_ERROR",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: { email: raw.email },
    };
  }

  const result = await authenticate(parsed.data);
  if (!result.ok) {
    return { ...result, values: { email: raw.email } };
  }

  await relaySessionCookie(result.response);
  redirect(toSafePath(readText(formData, "next"), DEFAULT_REDIRECT_AFTER_LOGIN));
}

export async function registerAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const raw = {
    lastName: readText(formData, "lastName"),
    firstName: readText(formData, "firstName"),
    phoneNumber: readText(formData, "phoneNumber"),
    email: readText(formData, "email"),
    profession: readText(formData, "profession"),
    password: readText(formData, "password"),
    acceptCgu: formData.get("acceptCgu") === "on",
    role: readText(formData, "role"),
  };
  const values = {
    lastName: raw.lastName,
    firstName: raw.firstName,
    phoneNumber: raw.phoneNumber,
    email: raw.email,
    profession: raw.profession,
    role: raw.role,
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      tone: "error",
      code: "VALIDATION_ERROR",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values,
    };
  }

  const result = await registerAccount(parsed.data);
  if (!result.ok) {
    return { ...result, values };
  }

  await relaySessionCookie(result.response);
  // Délégueur pur : pas d'onboarding CV imposé. Collaborateur/both : onboarding profil/CV.
  const activeRole = parsed.data.role === "collaborator" ? "collaborator" : "delegator";
  await setActiveRoleCookie(activeRole);
  const destination =
    parsed.data.role === "delegator" ? "/dashboard?welcome=1" : DEFAULT_REDIRECT_AFTER_REGISTER;
  redirect(destination);
}

export async function logoutAction(): Promise<void> {
  await logout();
  await destroySession();
  redirect("/login");
}

/** Bascule d'espace UI pour les comptes both uniquement (aucune élévation de droits). */
export async function switchRoleAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  if (user.role !== "both") redirect("/dashboard");

  const role = readText(formData, "role");
  if (role === "delegator" || role === "collaborator") {
    await setActiveRoleCookie(role);
  }
  redirect("/dashboard");
}
