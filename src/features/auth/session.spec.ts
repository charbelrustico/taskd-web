import { vi } from "vitest";
import {
  destroySession,
  getActiveRole,
  getCurrentSession,
  getCurrentUser,
  isAppRole,
  defaultRoleForUser,
  relaySessionCookie,
  requireRole,
  requireUser,
  setActiveRoleCookie,
} from "./session";

const { cookieStore, apiGetMock, relayApiCookiesMock, redirectMock, pathname } =
  vi.hoisted(() => ({
    cookieStore: {
      delete: vi.fn(),
      get: vi.fn(),
      set: vi.fn(),
    },
    apiGetMock: vi.fn(),
    relayApiCookiesMock: vi.fn(),
    redirectMock: vi.fn((url: string) => {
      const err = new Error("NEXT_REDIRECT") as Error & { url?: string };
      err.url = url;
      throw err;
    }),
    pathname: { value: "/offers" as string | null },
  }));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStore),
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
  firstName: "Aicha Marie",
  email: "aicha@example.com",
  phoneNumber: "+2290197123456",
  profession: "Developpeuse front-end",
  role: "both" as const,
};

beforeEach(() => {
  cookieStore.delete.mockClear();
  cookieStore.get.mockReset();
  cookieStore.set.mockClear();
  apiGetMock.mockReset();
  relayApiCookiesMock.mockReset();
  redirectMock.mockClear();
  pathname.value = "/offers";
});

describe("TECH-02 relaySessionCookie", () => {
  it("relays only the session cookie", async () => {
    const response = new Response(null, { status: 200 });
    await relaySessionCookie(response);
    expect(relayApiCookiesMock).toHaveBeenCalledWith(response, ["taskd_session"]);
  });
});

describe("TECH-02 destroySession", () => {
  it("deletes session and active role cookies", async () => {
    await destroySession();
    expect(cookieStore.delete).toHaveBeenCalledWith("taskd_session");
    expect(cookieStore.delete).toHaveBeenCalledWith("taskd_active_role");
  });
});

describe("US-05 getCurrentUser", () => {
  it("returns user when payload is valid", async () => {
    apiGetMock.mockResolvedValue({ data: { user } });
    await expect(getCurrentUser()).resolves.toEqual(user);
  });

  it("returns null when payload is invalid", async () => {
    apiGetMock.mockResolvedValue({ data: { user: { id: "invalid" } } });
    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("returns null when request fails", async () => {
    apiGetMock.mockRejectedValue(new Error("offline"));
    await expect(getCurrentUser()).resolves.toBeNull();
  });
});

describe("US-06 getCurrentSession", () => {
  it("maps UNAUTHENTICATED", async () => {
    apiGetMock.mockRejectedValue({ code: "UNAUTHENTICATED" });
    await expect(getCurrentSession()).resolves.toEqual({ status: "unauthenticated" });
  });

  it("maps ACCOUNT_SUSPENDED", async () => {
    apiGetMock.mockRejectedValue({ code: "ACCOUNT_SUSPENDED" });
    await expect(getCurrentSession()).resolves.toEqual({ status: "suspended" });
  });

  it("maps unknown/network errors to unavailable", async () => {
    apiGetMock.mockRejectedValue({ code: "NETWORK_ERROR" });
    await expect(getCurrentSession()).resolves.toEqual({ status: "unavailable" });
  });

  it("treats non-object errors as unavailable", async () => {
    apiGetMock.mockRejectedValue("boom");
    await expect(getCurrentSession()).resolves.toEqual({ status: "unavailable" });
  });

  it("treats null errors as unavailable", async () => {
    apiGetMock.mockRejectedValue(null);
    await expect(getCurrentSession()).resolves.toEqual({ status: "unavailable" });
  });
});

describe("US-06 requireUser", () => {
  it("returns user when authenticated", async () => {
    apiGetMock.mockResolvedValue({ data: { user } });
    await expect(requireUser()).resolves.toEqual(user);
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("redirects to login with session_expired and next path", async () => {
    apiGetMock.mockRejectedValue({ code: "UNAUTHENTICATED" });
    await expect(requireUser()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith(expect.stringContaining("reason=session_expired"));
    expect(redirectMock).toHaveBeenCalledWith(expect.stringContaining("next=%2Foffers"));
  });

  it("omits next when pathname is missing", async () => {
    pathname.value = null;
    apiGetMock.mockRejectedValue({ code: "UNAUTHENTICATED" });
    await expect(requireUser()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/login?reason=session_expired");
  });

  it("omits next when pathname is /login", async () => {
    pathname.value = "/login";
    apiGetMock.mockRejectedValue({ code: "UNAUTHENTICATED" });
    await expect(requireUser()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/login?reason=session_expired");
  });

  it("redirects with account_suspended", async () => {
    apiGetMock.mockRejectedValue({ code: "ACCOUNT_SUSPENDED" });
    await expect(requireUser()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith(expect.stringContaining("reason=account_suspended"));
  });

  it("redirects with service_unavailable and does not delete cookie", async () => {
    apiGetMock.mockRejectedValue({ code: "NETWORK_ERROR" });
    await expect(requireUser()).rejects.toThrow("NEXT_REDIRECT");
    expect(cookieStore.delete).not.toHaveBeenCalled();
    expect(redirectMock).toHaveBeenCalledWith(expect.stringContaining("reason=service_unavailable"));
  });
});

describe("role helpers", () => {
  it("isAppRole recognizes valid roles", () => {
    expect(isAppRole("delegator")).toBe(true);
    expect(isAppRole("collaborator")).toBe(true);
    expect(isAppRole("both")).toBe(false);
    expect(isAppRole("admin")).toBe(false);
    expect(isAppRole(null)).toBe(false);
  });

  it("defaultRoleForUser returns role for pure roles and delegator for both", () => {
    expect(defaultRoleForUser({ ...user, role: "delegator" })).toBe("delegator");
    expect(defaultRoleForUser({ ...user, role: "collaborator" })).toBe("collaborator");
    expect(defaultRoleForUser({ ...user, role: "both" })).toBe("delegator");
  });
});

describe("getActiveRole", () => {
  it("returns default role for non-both user", async () => {
    await expect(getActiveRole({ ...user, role: "collaborator" })).resolves.toBe("collaborator");
    expect(cookieStore.get).not.toHaveBeenCalled();
  });

  it("returns stored cookie role for both user", async () => {
    cookieStore.get.mockReturnValue({ value: "collaborator" });
    await expect(getActiveRole({ ...user, role: "both" })).resolves.toBe("collaborator");
  });

  it("falls back to default when cookie is missing/invalid", async () => {
    cookieStore.get.mockReturnValue(undefined);
    await expect(getActiveRole({ ...user, role: "both" })).resolves.toBe("delegator");

    cookieStore.get.mockReturnValue({ value: "nope" });
    await expect(getActiveRole({ ...user, role: "both" })).resolves.toBe("delegator");
  });
});

describe("setActiveRoleCookie", () => {
  it("sets cookie with expected options", async () => {
    await setActiveRoleCookie("delegator");
    expect(cookieStore.set).toHaveBeenCalledWith(
      "taskd_active_role",
      "delegator",
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30, secure: false }),
    );
  });
});

describe("requireRole", () => {
  it("returns user when role matches", async () => {
    apiGetMock.mockResolvedValue({ data: { user: { ...user, role: "delegator" } } });
    await expect(requireRole("delegator")).resolves.toMatchObject({ role: "delegator" });
  });

  it("returns user when account is both", async () => {
    apiGetMock.mockResolvedValue({ data: { user } });
    await expect(requireRole("collaborator")).resolves.toMatchObject({ role: "both" });
  });

  it("redirects to dashboard when role does not match", async () => {
    apiGetMock.mockResolvedValue({ data: { user: { ...user, role: "collaborator" } } });
    await expect(requireRole("delegator")).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/dashboard");
  });
});
