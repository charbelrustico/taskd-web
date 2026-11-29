import "server-only";
import { cookies } from "next/headers";

const API_PREFIX = "/api/v1";

export type ApiErrorPayload = {
  message?: string | string[];
  statusCode?: number;
  fieldErrors?: Record<string, string[]>;
};

export class ApiError extends Error {
  readonly status: number;
  readonly payload: ApiErrorPayload;

  constructor(status: number, payload: ApiErrorPayload) {
    super(ApiError.messageFrom(payload));
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }

  private static messageFrom(payload: ApiErrorPayload): string {
    const { message } = payload;
    if (Array.isArray(message)) return message[0] ?? "Erreur API";
    if (typeof message === "string" && message.length > 0) return message;
    return "Erreur API";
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
  if (body !== undefined) headers.set("Content-Type", "application/json");

  const cookie = await forwardedCookieHeader();
  if (cookie) headers.set("Cookie", cookie);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, { message: "Le serveur est injoignable." });
  }

  const payload = await readJson(response);
  if (!response.ok) {
    throw new ApiError(response.status, (payload ?? {}) as ApiErrorPayload);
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
