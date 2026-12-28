import { ApiError } from "@/lib/api-client";
import { vi } from "vitest";
import { authenticate, logout, registerAccount } from "./api";

const { apiFetchMock } = vi.hoisted(() => ({ apiFetchMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  ApiError: class ApiError extends Error {
    status: number;
    payload: unknown;
    code: string;
    fieldErrors: Record<string, { code: string; params?: Record<string, unknown> }>;
    retryAfterSeconds: number | null;
    requestId: string | null;

    constructor(status: number, payload: unknown) {
      super("api error");
      const record =
        typeof payload === "object" && payload !== null
          ? (payload as Record<string, unknown>)
          : {};
      this.status = status;
      this.payload = payload;
      this.code =
        status === 0
          ? "NETWORK_ERROR"
          : typeof record.code === "string"
            ? record.code
            : "INVALID_RESPONSE";
      this.fieldErrors =
        (record.fieldErrors as Record<
          string,
          { code: string; params?: Record<string, unknown> }
        >) ?? {};
      this.retryAfterSeconds =
        typeof record.retryAfterSeconds === "number"
          ? record.retryAfterSeconds
          : null;
      this.requestId =
        typeof record.requestId === "string" ? record.requestId : null;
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

function errorPayload(overrides: Record<string, unknown> = {}) {
  return {
    statusCode: 400,
    code: "VALIDATION_ERROR",
    message: "technical backend message",
    fieldErrors: {},
    details: {},
    retryAfterSeconds: null,
    requestId: "req-1",
    ...overrides,
  };
}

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

  it("Given an INVALID_CREDENTIALS error, When authenticating, Then the credentials message is returned", async () => {
    apiFetchMock.mockRejectedValue(
      new ApiError(
        401,
        errorPayload({ statusCode: 401, code: "INVALID_CREDENTIALS" }),
      ),
    );

    const result = await authenticate(credentials);

    expect(result).toMatchObject({
      code: "INVALID_CREDENTIALS",
      message: "Identifiants incorrects.",
    });
  });

  it("Given an UNAUTHENTICATED error, When authenticating, Then the session message is distinct", async () => {
    apiFetchMock.mockRejectedValue(
      new ApiError(
        401,
        errorPayload({ statusCode: 401, code: "UNAUTHENTICATED" }),
      ),
    );

    const result = await authenticate(credentials);

    expect(result).toMatchObject({
      code: "UNAUTHENTICATED",
      message: "Votre session a expiré. Reconnectez-vous.",
    });
  });

  it("Given an EMAIL_ALREADY_USED error, When authenticating, Then the duplicate account message is returned", async () => {
    apiFetchMock.mockRejectedValue(
      new ApiError(
        409,
        errorPayload({
          statusCode: 409,
          code: "EMAIL_ALREADY_USED",
          fieldErrors: { email: { code: "EMAIL_ALREADY_USED" } },
        }),
      ),
    );

    const result = await authenticate(credentials);

    expect(result).toMatchObject({
      message: "Un compte existe déjà avec cet email.",
      fieldErrors: {
        email: ["Un compte existe déjà avec cet email."],
      },
    });
  });

  it("Given a VALIDATION_ERROR, When authenticating, Then field errors are translated", async () => {
    apiFetchMock.mockRejectedValue(
      new ApiError(
        400,
        errorPayload({
          fieldErrors: { email: { code: "INVALID_FORMAT" } },
        }),
      ),
    );

    const result = await authenticate(credentials);

    expect(result).toMatchObject({
      code: "VALIDATION_ERROR",
      fieldErrors: { email: ["Adresse email invalide."] },
    });
  });

  it("Given a backend technical message, When authenticating, Then it is never surfaced", async () => {
    apiFetchMock.mockRejectedValue(
      new ApiError(
        500,
        errorPayload({
          statusCode: 500,
          code: "INTERNAL_ERROR",
          message: "SQL secret token",
        }),
      ),
    );

    const result = await authenticate(credentials);

    expect(JSON.stringify(result)).not.toContain("SQL secret token");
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

  it("Given an ApiError, When registering, Then the error is mapped", async () => {
    apiFetchMock.mockRejectedValue(
      new ApiError(
        409,
        errorPayload({
          statusCode: 409,
          code: "EMAIL_ALREADY_USED",
          fieldErrors: { email: { code: "EMAIL_ALREADY_USED" } },
        }),
      ),
    );

    const result = await registerAccount(registration);

    expect(result).toMatchObject({ ok: false, code: "EMAIL_ALREADY_USED" });
  });

  it("Given a network failure, When registering, Then NETWORK_ERROR is returned", async () => {
    apiFetchMock.mockRejectedValue(new Error("offline"));

    const result = await registerAccount(registration);

    expect(result).toMatchObject({ ok: false, code: "NETWORK_ERROR" });
  });
});

describe("US-05 logout", () => {
  it("Given a failing logout request, When logging out, Then the error is swallowed", async () => {
    apiFetchMock.mockRejectedValue(new Error("offline"));

    const result = logout();

    await expect(result).resolves.toBeUndefined();
  });
});
