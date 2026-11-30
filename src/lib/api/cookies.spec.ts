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

  it("Given production environment, When relaying a cookie, Then secure is forced to true", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const response = responseWithCookie();

    await relayApiCookies(response, ["taskd_session"]);

    expect(setCookie).toHaveBeenCalledWith(
      "taskd_session",
      "token",
      expect.objectContaining({ secure: true }),
    );
  });
});
