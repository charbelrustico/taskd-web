import type { PublicUser } from "@/lib/api/contracts";
import type { ErrorTone, PresentedError } from "@/lib/api/error-presenter";

export type AuthActionState = {
  ok: boolean;
  message?: string;
  tone?: ErrorTone;
  code?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  retryAfterSeconds?: number | null;
  requestId?: string | null;
  values?: Record<string, string>;
};

export type AuthFailure = PresentedError & { ok: false };

export type AuthResult =
  | { ok: true; user: PublicUser; response: Response }
  | AuthFailure;
