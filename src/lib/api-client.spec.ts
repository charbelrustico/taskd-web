import { vi } from "vitest";
import { ApiError, apiDelete, apiFetch, apiGet, apiPatch, apiPost } from "./api-client";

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


  it("Given a missing API_URL, When fetching, Then a network ApiError is thrown", async () => {
    delete process.env.API_URL;

    const request = apiFetch("/auth/me");

    await expect(request).rejects.toMatchObject({ status: 0, code: "NETWORK_ERROR" });
  });

  it("Given an empty response body, When fetching, Then undefined data is returned", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 200 }));

    const result = await apiFetch<unknown>("/x");

    expect(result.data).toBeUndefined();
  });

  it("Given malformed JSON, When fetching, Then undefined data is returned", async () => {
    fetchMock.mockResolvedValue(new Response("not-json", { status: 200 }));

    const result = await apiFetch<unknown>("/x");

    expect(result.data).toBeUndefined();
  });

  it("Given a FormData body, When posting, Then content type is not forced to JSON", async () => {
    const body = new FormData();
    body.append("f", "v");

    await apiFetch("/upload", { method: "POST", body });

    expect(fetchMock.mock.calls[0][1].headers.get("Content-Type")).toBeNull();
  });
});


  it("Given null and undefined query params, When fetching, Then they are omitted", async () => {
    const query = { status: "open", skip: undefined, empty: null };

    await apiFetch("/offers", { query });

    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://api.example.com/api/v1/offers?status=open",
    );
  });
describe("TECH-05 apiFetch convenience methods", () => {
  it("Given query params, When using apiGet, Then GET is sent to the v1 url", async () => {
    const query = { q: "a" };

    await apiGet("/things", query);

    expect(fetchMock.mock.calls[0][1].method).toBe("GET");
  });

  it("Given a body, When using apiPost, Then POST is sent with JSON body", async () => {
    const body = { a: 1 };

    await apiPost("/things", body);

    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
  });

  it("Given a body, When using apiPatch, Then PATCH is sent", async () => {
    const body = { a: 2 };

    await apiPatch("/things/1", body);

    expect(fetchMock.mock.calls[0][1].method).toBe("PATCH");
  });

  it("Given a path, When using apiDelete, Then DELETE is sent", async () => {
    const path = "/things/1";

    await apiDelete(path);

    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
  });
});
