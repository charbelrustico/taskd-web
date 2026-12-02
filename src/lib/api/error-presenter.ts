import type { ApiFieldError, ApiFieldErrors } from "./contracts";

export type ErrorTone = "error" | "warning";

export type PresentedError = {
  code: string;
  message: string;
  tone: ErrorTone;
  fieldErrors: Record<string, string[]>;
  retryAfterSeconds: number | null;
  requestId: string | null;
};

export type PresentableApiError = {
  code: string;
  fieldErrors: ApiFieldErrors;
  retryAfterSeconds: number | null;
  requestId: string | null;
};

const WARNING_CODES = new Set([
  "ACCOUNT_SUSPENDED",
  "ACCOUNT_LOCKED",
  "RATE_LIMITED",
  "UNAUTHENTICATED",
]);

const GLOBAL_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: "Identifiants incorrects.",
  UNAUTHENTICATED: "Votre session a expiré. Reconnectez-vous.",
  FORBIDDEN: "Vous n’avez pas accès à cette ressource.",
  FORBIDDEN_CAPABILITY: "Vous n’avez pas les droits nécessaires.",
  ACCOUNT_SUSPENDED: "Ce compte est suspendu. Contactez l’administrateur.",
  EMAIL_ALREADY_USED: "Un compte existe déjà avec cet email.",
  VALIDATION_ERROR: "Certains champs sont invalides. Vérifiez le formulaire.",
  RATE_LIMITED: "Trop de tentatives. Réessayez dans un instant.",
  INTERNAL_ERROR: "Une erreur interne est survenue. Réessayez plus tard.",
  HTTP_ERROR: "La requête n’a pas pu aboutir. Réessayez plus tard.",
  NETWORK_ERROR: "Le serveur est injoignable. Réessayez plus tard.",
  INVALID_RESPONSE: "Réponse inattendue du serveur.",
  RESOURCE_NOT_FOUND: "La ressource demandée est introuvable.",
  CONFLICT: "L’opération est en conflit avec l’état actuel.",
};

const UNKNOWN_MESSAGE = "Une erreur est survenue. Réessayez plus tard.";

export function presentApiError(error: PresentableApiError): PresentedError {
  return presentErrorCode(error.code, {
    fieldErrors: error.fieldErrors,
    retryAfterSeconds: error.retryAfterSeconds,
    requestId: error.requestId,
  });
}

export function presentErrorCode(
  code: string,
  options: {
    fieldErrors?: ApiFieldErrors;
    retryAfterSeconds?: number | null;
    requestId?: string | null;
  } = {},
): PresentedError {
  const fieldErrors = presentFieldErrors(options.fieldErrors ?? {});
  const retryAfterSeconds = options.retryAfterSeconds ?? null;
  const requestId = options.requestId ?? null;
  const isWarning = WARNING_CODES.has(code);

  let message =
    code === "ACCOUNT_LOCKED"
      ? lockedMessage(retryAfterSeconds)
      : (GLOBAL_MESSAGES[code] ?? UNKNOWN_MESSAGE);

  if (code === "INTERNAL_ERROR" && requestId) {
    message = `${message} Référence : ${requestId}.`;
  }

  return {
    code,
    message,
    tone: isWarning ? "warning" : "error",
    fieldErrors,
    retryAfterSeconds,
    requestId,
  };
}

export function presentSessionReason(
  reason: string | undefined,
): PresentedError | null {
  switch (reason) {
    case "session_expired":
      return presentErrorCode("UNAUTHENTICATED");
    case "account_suspended":
      return presentErrorCode("ACCOUNT_SUSPENDED");
    case "service_unavailable":
      return presentErrorCode("NETWORK_ERROR");
    default:
      return null;
  }
}

function lockedMessage(retryAfterSeconds: number | null): string {
  if (!retryAfterSeconds || retryAfterSeconds <= 0) {
    return "Compte temporairement verrouillé. Réessayez plus tard.";
  }

  return `Compte verrouillé. Réessayez dans ${formatDuration(retryAfterSeconds)}.`;
}

function formatDuration(seconds: number): string {
  const rounded = Math.max(1, Math.ceil(seconds));

  if (rounded < 60) {
    return `${rounded} seconde${rounded > 1 ? "s" : ""}`;
  }

  const minutes = Math.ceil(rounded / 60);
  return `${minutes} minute${minutes > 1 ? "s" : ""}`;
}

function presentFieldErrors(
  fieldErrors: ApiFieldErrors,
): Record<string, string[]> {
  const presented: Record<string, string[]> = {};

  for (const [field, error] of Object.entries(fieldErrors)) {
    presented[field] = [fieldErrorMessage(field, error)];
  }

  return presented;
}

function fieldErrorMessage(field: string, error: ApiFieldError): string {
  const { code, params } = error;

  if (field === "acceptCgu" && code === "MUST_BE_TRUE") {
    return "Vous devez accepter les conditions générales d’utilisation.";
  }

  if (field === "email" && code === "EMAIL_ALREADY_USED") {
    return "Un compte existe déjà avec cet email.";
  }

  if (field === "email" && code === "INVALID_FORMAT") {
    return "Adresse email invalide.";
  }

  if (field === "phoneNumber" && code === "INVALID_FORMAT") {
    return "Numéro invalide (ex. +229 01 23 45 67 89).";
  }

  if (code === "PASSWORD_TOO_WEAK" || (field === "password" && code === "INVALID_FORMAT")) {
    return "Le mot de passe doit contenir au moins une lettre et un chiffre.";
  }

  switch (code) {
    case "REQUIRED":
      return "Ce champ est obligatoire.";
    case "MIN_LENGTH": {
      const min = numberParam(params?.min);
      return min === null
        ? "Ce champ est trop court."
        : `Au moins ${min} caractères.`;
    }
    case "MAX_LENGTH": {
      const max = numberParam(params?.max);
      return max === null
        ? "Ce champ est trop long."
        : `Au plus ${max} caractères.`;
    }
    case "INVALID_LENGTH":
      return "La longueur du champ est invalide.";
    case "MIN": {
      const min = numberParam(params?.min);
      return min === null ? "La valeur est trop petite." : `La valeur minimale est ${min}.`;
    }
    case "MAX": {
      const max = numberParam(params?.max);
      return max === null ? "La valeur est trop grande." : `La valeur maximale est ${max}.`;
    }
    case "INVALID_FORMAT":
      return "Le format de cette valeur est invalide.";
    case "INVALID_TYPE":
      return "Le type de cette valeur est invalide.";
    case "INVALID_ENUM":
      return "Choisissez une option valide.";
    case "UNKNOWN_FIELD":
      return "Ce champ n’est pas autorisé.";
    case "INVALID_VALUE":
      return "La valeur saisie est invalide.";
    default:
      return "Cette valeur est invalide.";
  }
}

function numberParam(value: string | number | boolean | undefined): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}
