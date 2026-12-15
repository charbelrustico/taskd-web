import { vi } from "vitest";
import {
  destroySession,
  getCurrentSession,
  getCurrentUser,
  relaySessionCookie,
  requireUser,
} from "./session";

const { deleteCookie, apiGetMock, relayApiCookiesMock, redirectMock, pathname } =
  vi.hoisted(() => ({
    deleteCookie: vi.fn(),
    apiGetMock: vi.fn(),
    relayApiCookiesMock: vi.fn(),
    redirectMock: vi.fn(),
    pathname: { value: "/offers" as string | null },
  }));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ delete: deleteCookie })),
  headers: vi.fn(async () => ({
    get: (name: string) => (name === "x-pathname" ? pathname.value : null),
  })),
}));

vi.mock("next/navigation", () => ({ redirect: redirectMock }));

vi.mock("@/lib/api/cookies", () => ({ relayApiCookies: relayApiCookiesMock }));
vi.mock("@/lib/api-client", () => ({ apiGet: apiGetMock }));

const user = {
  id: "11111111-1111-4111-8111-111111111111",
  lastName: "Houngbo",
  firstName: "Aïcha Marie",
  email: "aicha@example.com",
  phoneNumber: "+2290197123456",
  profession: "Développeuse front-end",
  role: "both",
};

beforeEach(() => {
  deleteCookie.mockClear();
  apiGetMock.mockReset();
  relayApiCookiesMock.mockReset();
  redirectMock.mockReset();
  pathname.value = "/offers";
});

describe("TECH-02 relaySessionCookie", () => {
  it("Given an API response, When relaying the session, Then only the session cookie is allowed", async () => {
    const response = new Response(null, { status: 200 });

    await relaySessionCookie(response);

    expect(relayApiCookiesMock).toHaveBeenCalledWith(response, [
      "taskd_session",
    ]);
  });
});

describe("TECH-02 destroySession", () => {
  it("Given a stored session, When destroying it, Then the session cookie is deleted", async () => {
    const cookieName = "taskd_session";

    await destroySession();

    expect(deleteCookie).toHaveBeenCalledWith(cookieName);
  });
});

describe("US-05 getCurrentUser", () => {
  it("Given a valid user payload, When reading the current user, Then the user is returned", async () => {
    apiGetMock.mockResolvedValue({ data: { user } });

    const result = await getCurrentUser();

    expect(result).toEqual(user);
  });

  it("Given an invalid user payload, When reading the current user, Then null is returned", async () => {
    apiGetMock.mockResolvedValue({ data: { user: { id: "invalid" } } });

    const result = await getCurrentUser();

    expect(result).toBeNull();
  });

  it("Given a failing request, When reading the current user, Then null is returned", async () => {
    apiGetMock.mockRejectedValue(new Error("offline"));

    const result = await getCurrentUser();

    expect(result).toBeNull();
  });
});

describe("US-06 getCurrentSession", () => {
  it("Given an UNAUTHENTICATED error, When reading the session, Then the session is unauthenticated", async () => {
    apiGetMock.mockRejectedValue({ code: "UNAUTHENTICATED" });

    const result = await getCurrentSession();

    expect(result).toEqual({ status: "unauthenticated" });
  });

  it("Given an ACCOUNT_SUSPENDED error, When reading the session, Then the session is suspended", async () => {
    apiGetMock.mockRejectedValue({ code: "ACCOUNT_SUSPENDED" });

    const result = await getCurrentSession();

    expect(result).toEqual({ status: "suspended" });
  });

  it("Given a network error, When reading the session, Then the session is unavailable", async () => {
    apiGetMock.mockRejectedValue({ code: "NETWORK_ERROR" });

    const result = await getCurrentSession();

    expect(result).toEqual({ status: "unavailable" });
  });
});

describe("US-06 requireUser", () => {
  it("Given a valid session, When requiring a user, Then the user is returned", async () => {
    apiGetMock.mockResolvedValue({ data: { user } });

    const result = await requireUser();

    expect(result).toEqual(user);
  });

  it("Given a valid session, When requiring a user, Then no redirect happens", async () => {
    apiGetMock.mockResolvedValue({ data: { user } });

    await requireUser();

    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("Given an expired session, When requiring a user, Then the login reason is session_expired", async () => {
    apiGetMock.mockRejectedValue({ code: "UNAUTHENTICATED" });

    await requireUser();

    expect(redirectMock).toHaveBeenCalledWith(
      expect.stringContaining("reason=session_expired"),
    );
  });

  it("Given an expired session, When requiring a user, Then the current path is kept", async () => {
    apiGetMock.mockRejectedValue({ code: "UNAUTHENTICATED" });

    await requireUser();

    expect(redirectMock).toHaveBeenCalledWith(
      expect.stringContaining("next=%2Foffers"),
    );
  });

  it("Given a suspended account, When requiring a user, Then the login reason is account_suspended", async () => {
    apiGetMock.mockRejectedValue({ code: "ACCOUNT_SUSPENDED" });

    await requireUser();

    expect(redirectMock).toHaveBeenCalledWith(
      expect.stringContaining("reason=account_suspended"),
    );
  });

  it("Given a network error, When requiring a user, Then the cookie is not deleted", async () => {
    apiGetMock.mockRejectedValue({ code: "NETWORK_ERROR" });

    await requireUser();

    expect(deleteCookie).not.toHaveBeenCalled();
  });

  it("Given a network error, When requiring a user, Then the service is marked unavailable", async () => {
    apiGetMock.mockRejectedValue({ code: "NETWORK_ERROR" });

    await requireUser();

    expect(redirectMock).toHaveBeenCalledWith(
      expect.stringContaining("reason=service_unavailable"),
    );
  });
});
