import type { PublicUser } from "@/lib/api/contracts";

export type AuthActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};

export type AuthResult =
  | { ok: true; user: PublicUser; response: Response }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };
