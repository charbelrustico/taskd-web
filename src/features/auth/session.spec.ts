import { vi } from "vitest";
import { getCurrentUser, destroySession, relaySessionCookie } from "./session";

const { deleteCookie, apiGetMock, relayApiCookiesMock } = vi.hoisted(() => ({
  deleteCookie: vi.fn(),
  apiGetMock: vi.fn(),
  relayApiCookiesMock: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ delete: deleteCookie })),
}));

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
