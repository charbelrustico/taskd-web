import { ApiError } from "@/lib/api-client";
import { vi } from "vitest";
import { authenticate, logout, registerAccount } from "./api";

const { apiFetchMock } = vi.hoisted(() => ({ apiFetchMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  ApiError: class ApiError extends Error {
    status: number;
    payload: unknown;

    constructor(status: number, payload: unknown) {
      super("api error");
      this.status = status;
      this.payload = payload;
    }
  },
  apiFetch: apiFetchMock,
}));

const user = {
  id: "11111111-1111-4111-8111-111111111111",
  lastName: "Houngbo",
  firstName: "Aïcha Marie",
  email: "aicha@example.com",
  phoneNumber: "+2290197123456",
  profession: "Développeuse front-end",
  role: "both",
};

const credentials = { email: "aicha@example.com", password: "Motdepasse2026" };
const registration = {
  ...credentials,
  ...user,
  acceptCgu: true,
  role: "both" as const,
};

beforeEach(() => {
  apiFetchMock.mockReset();
});

describe("US-05 authenticate", () => {
  it("Given a valid response, When authenticating, Then the user is returned", async () => {
    apiFetchMock.mockResolvedValue({
      data: { user },
      response: new Response(null, { status: 200 }),
    });

    const result = await authenticate(credentials);

    expect(result).toMatchObject({ ok: true, user });
  });

  it("Given an unexpected payload, When authenticating, Then the response is rejected", async () => {
    apiFetchMock.mockResolvedValue({ data: { unexpected: true } });

    const result = await authenticate(credentials);

    expect(result).toMatchObject({
      ok: false,
      message: "Réponse inattendue du serveur.",
    });
  });

  it("Given a 401 error, When authenticating, Then the credentials message is returned", async () => {
    apiFetchMock.mockRejectedValue(new ApiError(401, {}));

    const result = await authenticate(credentials);

    expect(result).toMatchObject({ message: "Identifiants incorrects." });
  });

  it("Given a 409 error, When authenticating, Then the duplicate account message is returned", async () => {
    apiFetchMock.mockRejectedValue(new ApiError(409, {}));

    const result = await authenticate(credentials);

    expect(result).toMatchObject({
      message: "Un compte existe déjà avec cet email.",
    });
  });

  it("Given a 400 error, When authenticating, Then field errors are mapped", async () => {
    apiFetchMock.mockRejectedValue(
      new ApiError(400, { message: ["email Email invalide"] }),
    );

    const result = await authenticate(credentials);

    expect(result).toMatchObject({
      fieldErrors: { email: ["email Email invalide"] },
    });
  });

  it("Given a network error, When authenticating, Then the unreachable message is returned", async () => {
    apiFetchMock.mockRejectedValue(new Error("offline"));

    const result = await authenticate(credentials);

    expect(result).toMatchObject({
      message: "Le serveur est injoignable. Réessayez plus tard.",
    });
  });

  it("Given a zero status error, When authenticating, Then the unreachable message is returned", async () => {
    apiFetchMock.mockRejectedValue(new ApiError(0, {}));

    const result = await authenticate(credentials);

    expect(result).toMatchObject({
      message: "Le serveur est injoignable. Réessayez plus tard.",
    });
  });
});

describe("US-03 registerAccount", () => {
  it("Given a valid response, When registering, Then the user is returned", async () => {
    apiFetchMock.mockResolvedValue({
      data: { user },
      response: new Response(null, { status: 200 }),
    });

    const result = await registerAccount(registration);

    expect(result).toMatchObject({ ok: true, user });
  });

  it("Given an unexpected payload, When registering, Then the response is rejected", async () => {
    apiFetchMock.mockResolvedValue({ data: {} });

    const result = await registerAccount(registration);

    expect(result).toMatchObject({
      ok: false,
      message: "Réponse inattendue du serveur.",
    });
  });
});

describe("US-05 logout", () => {
  it("Given a failing logout request, When logging out, Then the error is swallowed", async () => {
    apiFetchMock.mockRejectedValue(new Error("offline"));

    const result = logout();

    await expect(result).resolves.toBeUndefined();
  });
});
