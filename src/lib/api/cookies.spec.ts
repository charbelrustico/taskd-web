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
  it("Given a malformed header, When parsing it, Then null is returned", () => {
    const header = "not-a-cookie";

    const result = parseSetCookie(header);

    expect(result).toBeNull();
  });

  it("Given a cookie header, When parsing it, Then the name and options are extracted", () => {
    const header = "taskd_session=token; Path=/; Max-Age=604800; HttpOnly; Secure; SameSite=Lax";

    const result = parseSetCookie(header);

    expect(result).toMatchObject({
      name: "taskd_session",
      options: {
        value: "token",
        path: "/",
        maxAge: 604800,
        httpOnly: true,
        secure: true,
        sameSite: "lax",
      },
    });
  });
});

describe("TECH-02 relayApiCookies", () => {
  function responseWithCookie() {
    return new Response(null, {
      headers: {
        "set-cookie": "taskd_session=token; Path=/; HttpOnly; Secure",
      },
    });
  }

  it("Given an allowed cookie, When relaying it, Then the browser cookie is set", async () => {
    const response = responseWithCookie();

    await relayApiCookies(response, ["taskd_session"]);

    expect(setCookie).toHaveBeenCalledWith(
      "taskd_session",
      "token",
      expect.objectContaining({ path: "/", httpOnly: true, secure: false }),
    );
  });

  it("Given a cookie outside the allowlist, When relaying it, Then it is ignored", async () => {
    const response = responseWithCookie();

    await relayApiCookies(response, ["other"]);

    expect(setCookie).not.toHaveBeenCalled();
  });

  it("Given COOKIE_SECURE true in production, When relaying a cookie, Then secure is true", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("COOKIE_SECURE", "true");
    const response = responseWithCookie();

    await relayApiCookies(response, ["taskd_session"]);

    expect(setCookie).toHaveBeenCalledWith(
      "taskd_session",
      "token",
      expect.objectContaining({ secure: true }),
    );
  });

  it("Given HTTP production with COOKIE_SECURE false, When relaying a cookie, Then secure is false", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("COOKIE_SECURE", "false");
    const response = responseWithCookie();

    await relayApiCookies(response, ["taskd_session"]);

    expect(setCookie).toHaveBeenCalledWith(
      "taskd_session",
      "token",
      expect.objectContaining({ secure: false }),
    );
  });

  it("Given a cookie header with domain, When parsing it, Then domain is extracted", () => {
    const header = "taskd_session=token; Domain=example.com; Path=/";

    const result = parseSetCookie(header);

    expect(result).toMatchObject({
      name: "taskd_session",
      options: { domain: "example.com", path: "/" },
    });
  });

  it("Given an invalid max-age and unknown samesite, When parsing, Then invalid values are ignored", () => {
    const header = "a=b; Max-Age=abc; SameSite=weird";

    const result = parseSetCookie(header);

    expect(result).toEqual({ name: "a", options: { value: "b" } });
  });
});

describe("TECH-02 relayApiCookies fallbacks", () => {
  it("Given no getSetCookie function, When relaying a cookie, Then the single header is used", async () => {
    const response = {
      headers: {
        get: (name: string) => (name === "set-cookie" ? "taskd_session=tok; Path=/" : null),
      },
    } as unknown as Response;

    await relayApiCookies(response);

    expect(setCookie).toHaveBeenCalledWith(
      "taskd_session",
      "tok",
      expect.objectContaining({ path: "/", secure: false }),
    );
  });

  it("Given no getSetCookie function and no header, When relaying, Then nothing is set", async () => {
    const response = {
      headers: {
        get: () => null,
      },
    } as unknown as Response;

    await relayApiCookies(response);

    expect(setCookie).not.toHaveBeenCalled();
  });

  it("Given a malformed cookie header, When relaying, Then it is skipped", async () => {
    const response = {
      headers: {
        getSetCookie: () => ["bad-header"],
      },
    } as unknown as Response;

    await relayApiCookies(response);

    expect(setCookie).not.toHaveBeenCalled();
  });

  it("Given no allowlist, When relaying cookies, Then the cookie is relayed", async () => {
    const response = new Response(null, {
      headers: { "set-cookie": "taskd_session=token; Path=/" },
    });

    await relayApiCookies(response);

    expect(setCookie).toHaveBeenCalled();
  });
});
