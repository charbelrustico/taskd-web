import { vi } from "vitest";
import { ApiError, apiFetch } from "./api-client";

const { cookieStore } = vi.hoisted(() => ({
  cookieStore: { toString: vi.fn(() => "taskd_session=token") },
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStore),
}));

const originalApiUrl = process.env.API_URL;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  process.env.API_URL = "https://api.example.com/";
  fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalApiUrl === undefined) delete process.env.API_URL;
  else process.env.API_URL = originalApiUrl;
});

describe("TECH-05 apiFetch", () => {
  it("Given an API url, When fetching, Then the v1 prefix is used", async () => {
    const path = "/auth/me";

    await apiFetch(path);

    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://api.example.com/api/v1/auth/me",
    );
  });

  it("Given a stored session cookie, When fetching, Then the cookie header is forwarded", async () => {
    const path = "/auth/me";

    await apiFetch(path);

    expect(fetchMock.mock.calls[0][1].headers.get("Cookie")).toBe(
      "taskd_session=token",
    );
  });

  it("Given a request, When fetching, Then caching is disabled", async () => {
    const path = "/auth/me";

    await apiFetch(path);

    expect(fetchMock.mock.calls[0][1].cache).toBe("no-store");
  });

  it("Given query parameters, When fetching, Then they are appended to the url", async () => {
    const path = "/offers";

    await apiFetch(path, { query: { status: "open" } });

    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://api.example.com/api/v1/offers?status=open",
    );
  });

  it("Given an error response, When fetching, Then an ApiError is thrown", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
      }),
    );

    const request = apiFetch("/auth/me");

    await expect(request).rejects.toMatchObject({ status: 401 });
  });

  it("Given a network failure, When fetching, Then an unreachable ApiError is thrown", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));

    const request = apiFetch("/auth/me");

    await expect(request).rejects.toMatchObject({
      status: 0,
      code: "NETWORK_ERROR",
    });
  });

  it("Given a conforming error payload, When creating an ApiError, Then the structured fields are exposed", () => {
    const payload = {
      statusCode: 423,
      code: "ACCOUNT_LOCKED",
      message: "technical backend message",
      fieldErrors: { email: { code: "REQUIRED" } },
      details: {},
      retryAfterSeconds: 600,
      requestId: "req-1",
    };

    const error = new ApiError(423, payload);

    expect(error).toMatchObject({
      code: "ACCOUNT_LOCKED",
      fieldErrors: { email: { code: "REQUIRED" } },
      retryAfterSeconds: 600,
      requestId: "req-1",
    });
  });

  it("Given a non-conforming error payload, When creating an ApiError, Then INVALID_RESPONSE is used", () => {
    const payload = { message: "Unauthorized" };

    const error = new ApiError(401, payload);

    expect(error.code).toBe("INVALID_RESPONSE");
  });
});
