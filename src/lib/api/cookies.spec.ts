import { vi } from "vitest";
import { parseSetCookie, relayApiCookies } from "./cookies";

const { setCookie } = vi.hoisted(() => ({ setCookie: vi.fn() }));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ set: setCookie })),
}));

afterEach(() => {
  setCookie.mockClear();
  vi.unstubAllEnvs();
});

describe("TECH-02 parseSetCookie", () => {
  it("returns null for malformed header without equals", () => {
    expect(parseSetCookie("not-a-cookie")).toBeNull();
  });

  it("returns null when name is empty", () => {
    expect(parseSetCookie("=value")).toBeNull();
  });

  it("parses name and common options", () => {
    const result = parseSetCookie("taskd_session=token; Path=/; Max-Age=604800; HttpOnly; Secure; SameSite=Lax; Domain=example.com");
    expect(result).toMatchObject({
      name: "taskd_session",
      options: {
        value: "token",
        path: "/",
        maxAge: 604800,
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        domain: "example.com",
      },
    });
  });

  it("ignores invalid max-age and unknown samesite", () => {
    const result = parseSetCookie("a=b; Max-Age=abc; SameSite=weird");
    expect(result).toEqual({ name: "a", options: { value: "b" } });
  });

  it("parses SameSite strict/none", () => {
    expect(parseSetCookie("a=b; SameSite=Strict")?.options.sameSite).toBe("strict");
    expect(parseSetCookie("a=b; SameSite=None")?.options.sameSite).toBe("none");
  });
});

describe("TECH-02 relayApiCookies", () => {
  function responseWithCookie() {
    return new Response(null, {
      headers: { "set-cookie": "taskd_session=token; Path=/; HttpOnly; Secure" },
    });
  }

  it("sets allowed cookie", async () => {
    await relayApiCookies(responseWithCookie(), ["taskd_session"]);
    expect(setCookie).toHaveBeenCalledWith(
      "taskd_session",
      "token",
      expect.objectContaining({ path: "/", httpOnly: true, secure: false }),
    );
  });

  it("ignores cookie outside allowlist", async () => {
    await relayApiCookies(responseWithCookie(), ["other"]);
    expect(setCookie).not.toHaveBeenCalled();
  });

  it("forces secure in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await relayApiCookies(responseWithCookie(), ["taskd_session"]);
    expect(setCookie).toHaveBeenCalledWith("taskd_session", "token", expect.objectContaining({ secure: true }));
  });

  it("does nothing when there are no set-cookie headers", async () => {
    const response = new Response(null);
    // ensure no getSetCookie returns empty array path
    await relayApiCookies(response);
    expect(setCookie).not.toHaveBeenCalled();
  });

  it("supports fallback when getSetCookie is unavailable", async () => {
    const response = {
      headers: {
        get: (name: string) => (name === "set-cookie" ? "taskd_session=tok; Path=/" : null),
      },
    } as unknown as Response;
    await relayApiCookies(response);
    expect(setCookie).toHaveBeenCalledWith("taskd_session", "tok", expect.objectContaining({ path: "/", secure: false }));
  });

  it("fallback returns empty when header is missing", async () => {
    const response = {
      headers: {
        get: () => null,
      },
    } as unknown as Response;
    await relayApiCookies(response);
    expect(setCookie).not.toHaveBeenCalled();
  });

  it("skips malformed cookie headers", async () => {
    const response = {
      headers: {
        getSetCookie: () => ["bad-header"],
      },
    } as unknown as Response;
    await relayApiCookies(response);
    expect(setCookie).not.toHaveBeenCalled();
  });

  it("relays when no allowlist is provided", async () => {
    await relayApiCookies(responseWithCookie());
    expect(setCookie).toHaveBeenCalled();
  });
});
