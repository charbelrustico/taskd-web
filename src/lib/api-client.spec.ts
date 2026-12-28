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
  cookieStore.toString.mockReturnValue("taskd_session=token");
});

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalApiUrl === undefined) delete process.env.API_URL;
  else process.env.API_URL = originalApiUrl;
});

describe("TECH-05 apiFetch", () => {
  it("uses the v1 prefix", async () => {
    await apiFetch("/auth/me");
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.example.com/api/v1/auth/me");
  });

  it("forwards cookie header", async () => {
    await apiFetch("/auth/me");
    expect(fetchMock.mock.calls[0][1].headers.get("Cookie")).toBe("taskd_session=token");
  });

  it("omits cookie header when empty", async () => {
    cookieStore.toString.mockReturnValue("");
    await apiFetch("/auth/me");
    expect(fetchMock.mock.calls[0][1].headers.get("Cookie")).toBeNull();
  });

  it("disables caching", async () => {
    await apiFetch("/auth/me");
    expect(fetchMock.mock.calls[0][1].cache).toBe("no-store");
  });

  it("appends query params and skips null/undefined", async () => {
    await apiFetch("/offers", { query: { status: "open", page: 2, skip: undefined, empty: null } });
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.example.com/api/v1/offers?status=open&page=2");
  });

  it("throws NETWORK_ERROR when API_URL is missing", async () => {
    delete process.env.API_URL;
    await expect(apiFetch("/auth/me")).rejects.toMatchObject({ status: 0, code: "NETWORK_ERROR" });
  });

  it("sends JSON body and content-type", async () => {
    await apiFetch("/auth/login", { method: "POST", body: { a: 1 } });
    const init = fetchMock.mock.calls[0][1];
    expect(init.headers.get("Content-Type")).toBe("application/json");
    expect(init.body).toBe(JSON.stringify({ a: 1 }));
  });

  it("does not set JSON content-type for FormData body", async () => {
    const fd = new FormData();
    fd.append("f", "v");
    await apiFetch("/upload", { method: "POST", body: fd });
    const init = fetchMock.mock.calls[0][1];
    expect(init.headers.get("Content-Type")).toBeNull();
    expect(init.body).toBe(fd);
  });

  it("throws ApiError on error response", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 }));
    await expect(apiFetch("/auth/me")).rejects.toMatchObject({ status: 401 });
  });

  it("throws NETWORK_ERROR on fetch failure", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));
    await expect(apiFetch("/auth/me")).rejects.toMatchObject({ status: 0, code: "NETWORK_ERROR" });
  });

  it("returns undefined data for empty response body", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 200 }));
    const res = await apiFetch<unknown>("/x");
    expect(res.data).toBeUndefined();
  });

  it("returns undefined data for malformed JSON response", async () => {
    fetchMock.mockResolvedValue(new Response("not-json", { status: 200 }));
    const res = await apiFetch<unknown>("/x");
    expect(res.data).toBeUndefined();
  });

  it("exposes structured fields on conforming ApiError payload", () => {
    const error = new ApiError(423, {
      statusCode: 423,
      code: "ACCOUNT_LOCKED",
      message: "technical backend message",
      fieldErrors: { email: { code: "REQUIRED" } },
      details: {},
      retryAfterSeconds: 600,
      requestId: "req-1",
    });
    expect(error).toMatchObject({
      code: "ACCOUNT_LOCKED",
      fieldErrors: { email: { code: "REQUIRED" } },
      retryAfterSeconds: 600,
      requestId: "req-1",
    });
  });

  it("uses INVALID_RESPONSE for non-conforming error payload", () => {
    expect(new ApiError(401, { message: "Unauthorized" }).code).toBe("INVALID_RESPONSE");
  });
});

describe("convenience methods", () => {
  it("apiGet sends GET", async () => {
    await apiGet("/things", { q: "a" });
    expect(fetchMock.mock.calls[0][0]).toContain("/api/v1/things?q=a");
    expect(fetchMock.mock.calls[0][1].method).toBe("GET");
  });

  it("apiPost sends POST with body", async () => {
    await apiPost("/things", { a: 1 });
    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
    expect(fetchMock.mock.calls[0][1].body).toBe(JSON.stringify({ a: 1 }));
  });

  it("apiPatch sends PATCH with body", async () => {
    await apiPatch("/things/1", { a: 2 });
    expect(fetchMock.mock.calls[0][1].method).toBe("PATCH");
  });

  it("apiDelete sends DELETE", async () => {
    await apiDelete("/things/1");
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
  });
});
