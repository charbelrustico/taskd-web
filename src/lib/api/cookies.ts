import "server-only";
import { cookies } from "next/headers";

export type ApiCookieOptions = {
  value: string;
  path?: string;
  maxAge?: number;
  sameSite?: "lax" | "strict" | "none";
  httpOnly?: boolean;
  secure?: boolean;
  domain?: string;
};

export function parseSetCookie(header: string): { name: string; options: ApiCookieOptions } | null {
  const [pair, ...attributes] = header.split(";").map((part) => part.trim());
  const separator = pair?.indexOf("=") ?? -1;
  if (!pair || separator <= 0) return null;

  const name = pair.slice(0, separator).trim();
  const options: ApiCookieOptions = { value: pair.slice(separator + 1).trim() };

  for (const attribute of attributes) {
    const equals = attribute.indexOf("=");
    const key = (equals === -1 ? attribute : attribute.slice(0, equals)).trim().toLowerCase();
    const value = equals === -1 ? "" : attribute.slice(equals + 1).trim();

    switch (key) {
      case "path":
        options.path = value;
        break;
      case "max-age": {
        const seconds = Number.parseInt(value, 10);
        if (Number.isFinite(seconds)) options.maxAge = seconds;
        break;
      }
      case "httponly":
        options.httpOnly = true;
        break;
      case "secure":
        options.secure = true;
        break;
      case "samesite": {
        const sameSite = value.toLowerCase();
        if (sameSite === "lax" || sameSite === "strict" || sameSite === "none") {
          options.sameSite = sameSite;
        }
        break;
      }
      case "domain":
        options.domain = value;
        break;
    }
  }

  return { name, options };
}

function setCookieHeaders(response: Response): string[] {
  const withGetSetCookie = response.headers as Headers & { getSetCookie?: () => string[] };
  if (typeof withGetSetCookie.getSetCookie === "function") return withGetSetCookie.getSetCookie();

  const single = response.headers.get("set-cookie");
  return single ? [single] : [];
}

/**
 * Relaie vers le navigateur les cookies posés par l'API. L'attribut Secure est
 * piloté par COOKIE_SECURE : false tant que la plateforme est en HTTP, true une
 * fois le HTTPS activé (un cookie Secure serait ignoré par le navigateur en HTTP).
 */
export async function relayApiCookies(response: Response, allowedNames?: readonly string[]): Promise<void> {
  const cookieStore = await cookies();

  for (const header of setCookieHeaders(response)) {
    const parsed = parseSetCookie(header);
    if (!parsed) continue;
    if (allowedNames && !allowedNames.includes(parsed.name)) continue;

    const { value, ...rest } = parsed.options;
    cookieStore.set(parsed.name, value, {
      ...rest,
      secure: process.env.COOKIE_SECURE === "true",
    });
  }
}
