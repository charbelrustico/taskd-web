import { vi } from "vitest";
import {
  destroySession,
  getActiveRole,
  getCurrentSession,
  getCurrentUser,
  defaultRoleForUser,
  isAppRole,
  relaySessionCookie,
  requireRole,
  requireUser,
  setActiveRoleCookie,
} from "./session";

const { cookieStore, apiGetMock, relayApiCookiesMock, redirectMock, pathname } =
  vi.hoisted(() => ({
    cookieStore: { delete: vi.fn(), get: vi.fn(), set: vi.fn() },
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
  firstName: "Aïcha Marie",
  email: "aicha@example.com",
  phoneNumber: "+2290197123456",
  profession: "Développeuse front-end",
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

    expect(cookieStore.delete).toHaveBeenCalledWith(cookieName);
  });

  it("Given a stored session, When destroying it, Then the active role cookie is deleted", async () => {
    const cookieName = "taskd_active_role";

    await destroySession();

    expect(cookieStore.delete).toHaveBeenCalledWith(cookieName);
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

    await requireUser().catch(() => undefined);

    expect(redirectMock).toHaveBeenCalledWith(
      expect.stringContaining("reason=session_expired"),
    );
  });

  it("Given an expired session, When requiring a user, Then the current path is kept", async () => {
    apiGetMock.mockRejectedValue({ code: "UNAUTHENTICATED" });

    await requireUser().catch(() => undefined);

    expect(redirectMock).toHaveBeenCalledWith(
      expect.stringContaining("next=%2Foffers"),
    );
  });

  it("Given an expired session with no pathname, When requiring a user, Then next is omitted", async () => {
    pathname.value = null;
    apiGetMock.mockRejectedValue({ code: "UNAUTHENTICATED" });

    await requireUser().catch(() => undefined);

    expect(redirectMock).toHaveBeenCalledWith("/login?reason=session_expired");
  });

  it("Given an expired session on the login page, When requiring a user, Then next is omitted", async () => {
    pathname.value = "/login";
    apiGetMock.mockRejectedValue({ code: "UNAUTHENTICATED" });

    await requireUser().catch(() => undefined);

    expect(redirectMock).toHaveBeenCalledWith("/login?reason=session_expired");
  });

  it("Given a suspended account, When requiring a user, Then the login reason is account_suspended", async () => {
    apiGetMock.mockRejectedValue({ code: "ACCOUNT_SUSPENDED" });

    await requireUser().catch(() => undefined);

    expect(redirectMock).toHaveBeenCalledWith(
      expect.stringContaining("reason=account_suspended"),
    );
  });

  it("Given a network error, When requiring a user, Then the cookie is not deleted", async () => {
    apiGetMock.mockRejectedValue({ code: "NETWORK_ERROR" });

    await requireUser().catch(() => undefined);

    expect(cookieStore.delete).not.toHaveBeenCalled();
  });

  it("Given a network error, When requiring a user, Then the service is marked unavailable", async () => {
    apiGetMock.mockRejectedValue({ code: "NETWORK_ERROR" });

    await requireUser().catch(() => undefined);

    expect(redirectMock).toHaveBeenCalledWith(
      expect.stringContaining("reason=service_unavailable"),
    );
  });
});

describe("US-06 getCurrentSession null and non-object errors", () => {
  it("Given a non-object error, When reading the session, Then the session is unavailable", async () => {
    apiGetMock.mockRejectedValue("boom");

    const result = await getCurrentSession();

    expect(result).toEqual({ status: "unavailable" });
  });

  it("Given a null error, When reading the session, Then the session is unavailable", async () => {
    apiGetMock.mockRejectedValue(null);

    const result = await getCurrentSession();

    expect(result).toEqual({ status: "unavailable" });
  });
});

describe("US-06 role helpers", () => {
  it("Given a delegator role, When checking the role, Then it is accepted", () => {
    const role = "delegator";

    const result = isAppRole(role);

    expect(result).toBe(true);
  });

  it("Given a collaborator role, When checking the role, Then it is accepted", () => {
    const role = "collaborator";

    const result = isAppRole(role);

    expect(result).toBe(true);
  });

  it("Given an invalid role, When checking the role, Then it is rejected", () => {
    const role = "admin";

    const result = isAppRole(role);

    expect(result).toBe(false);
  });

  it("Given a delegator user, When resolving the default role, Then delegator is returned", () => {
    const delegator = { ...user, role: "delegator" as const };

    const result = defaultRoleForUser(delegator);

    expect(result).toBe("delegator");
  });

  it("Given a collaborator user, When resolving the default role, Then collaborator is returned", () => {
    const collaborator = { ...user, role: "collaborator" as const };

    const result = defaultRoleForUser(collaborator);

    expect(result).toBe("collaborator");
  });

  it("Given a both user, When resolving the default role, Then delegator is returned", () => {
    const both = { ...user, role: "both" as const };

    const result = defaultRoleForUser(both);

    expect(result).toBe("delegator");
  });
});

describe("US-06 getActiveRole", () => {
  it("Given a non-both user, When reading active role, Then the user role is returned", async () => {
    const collaborator = { ...user, role: "collaborator" as const };

    const result = await getActiveRole(collaborator);

    expect(result).toBe("collaborator");
  });

  it("Given a both user with a stored role, When reading active role, Then the stored role is returned", async () => {
    cookieStore.get.mockReturnValue({ value: "collaborator" });

    const result = await getActiveRole(user);

    expect(result).toBe("collaborator");
  });

  it("Given a both user with no stored role, When reading active role, Then the default role is returned", async () => {
    cookieStore.get.mockReturnValue(undefined);

    const result = await getActiveRole(user);

    expect(result).toBe("delegator");
  });

  it("Given a both user with an invalid stored role, When reading active role, Then the default role is returned", async () => {
    cookieStore.get.mockReturnValue({ value: "nope" });

    const result = await getActiveRole(user);

    expect(result).toBe("delegator");
  });
});

describe("US-06 setActiveRoleCookie", () => {
  it("Given a selected role, When setting the active role cookie, Then the cookie is stored", async () => {
    const role = "delegator" as const;

    await setActiveRoleCookie(role);

    expect(cookieStore.set).toHaveBeenCalledWith(
      "taskd_active_role",
      "delegator",
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
        secure: false,
      }),
    );
  });
});

describe("US-06 requireRole", () => {
  it("Given a matching role, When requiring role, Then the user is returned", async () => {
    apiGetMock.mockResolvedValue({
      data: { user: { ...user, role: "delegator" } },
    });

    const result = await requireRole("delegator");

    expect(result).toMatchObject({ role: "delegator" });
  });

  it("Given a both account, When requiring a specific role, Then the user is returned", async () => {
    apiGetMock.mockResolvedValue({ data: { user } });

    const result = await requireRole("collaborator");

    expect(result).toMatchObject({ role: "both" });
  });

  it("Given a mismatched role, When requiring role, Then the user is redirected to dashboard", async () => {
    apiGetMock.mockResolvedValue({
      data: { user: { ...user, role: "collaborator" } },
    });

    await requireRole("delegator").catch(() => undefined);

    expect(redirectMock).toHaveBeenCalledWith("/dashboard");
  });
});
