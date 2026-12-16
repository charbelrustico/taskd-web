import "server-only";
import { cookies } from "next/headers";
import {
  apiErrorPayloadSchema,
  type ApiFieldErrors,
} from "@/lib/api/contracts";

const API_PREFIX = "/api/v1";

export const FRONTEND_ERROR_CODES = {
  NETWORK_ERROR: "NETWORK_ERROR",
  INVALID_RESPONSE: "INVALID_RESPONSE",
} as const;

export type FrontendErrorCode =
  (typeof FRONTEND_ERROR_CODES)[keyof typeof FRONTEND_ERROR_CODES];

export class ApiError extends Error {
  readonly status: number;
  readonly payload: unknown;
  readonly code: string;
  readonly fieldErrors: ApiFieldErrors;
  readonly retryAfterSeconds: number | null;
  readonly requestId: string | null;

  constructor(status: number, payload: unknown) {
    const parsed = apiErrorPayloadSchema.safeParse(payload);
    const code =
      status === 0
        ? FRONTEND_ERROR_CODES.NETWORK_ERROR
        : parsed.success
          ? parsed.data.code
          : FRONTEND_ERROR_CODES.INVALID_RESPONSE;

    super(code);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
    this.code = code;
    this.fieldErrors = parsed.success ? parsed.data.fieldErrors : {};
    this.retryAfterSeconds = parsed.success
      ? parsed.data.retryAfterSeconds
      : null;
    this.requestId = parsed.success ? parsed.data.requestId : null;
  }
}

export type ApiQuery = Record<string, string | number | boolean | undefined | null>;

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: ApiQuery;
};

export type ApiResult<T> = {
  data: T;
  response: Response;
};

function buildUrl(path: string, query?: ApiQuery): string {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) throw new Error("API_URL is not defined");

  const url = new URL(`${baseUrl.replace(/\/+$/, "")}${API_PREFIX}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function forwardedCookieHeader(): Promise<string | undefined> {
  const cookieStore = await cookies();
  const value = cookieStore.toString();
  return value.length > 0 ? value : undefined;
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text.length === 0) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * Client serveur unique vers l'API. Il transmet le cookie entrant, n'utilise
 * aucun cache et transforme toute réponse d'erreur en ApiError.
 */
export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiResult<T>> {
  const { method = "GET", body, query } = options;
  const headers = new Headers();
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isFormData) headers.set("Content-Type", "application/json");

  const cookie = await forwardedCookieHeader();
  if (cookie) headers.set("Cookie", cookie);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : (isFormData ? (body as BodyInit) : JSON.stringify(body)),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, undefined);
  }

  const payload = await readJson(response);
  if (!response.ok) {
    throw new ApiError(response.status, payload);
  }

  return { data: payload as T, response };
}

export function apiGet<T>(path: string, query?: ApiQuery): Promise<ApiResult<T>> {
  return apiFetch<T>(path, { method: "GET", query });
}

export function apiPost<T>(path: string, body?: unknown): Promise<ApiResult<T>> {
  return apiFetch<T>(path, { method: "POST", body });
}

export function apiPatch<T>(path: string, body?: unknown): Promise<ApiResult<T>> {
  return apiFetch<T>(path, { method: "PATCH", body });
}

export function apiDelete<T>(path: string): Promise<ApiResult<T>> {
  return apiFetch<T>(path, { method: "DELETE" });
}
