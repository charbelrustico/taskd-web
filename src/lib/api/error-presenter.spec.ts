import {
  presentApiError,
  presentErrorCode,
  presentSessionReason,
} from "./error-presenter";

const base = {
  fieldErrors: {},
  retryAfterSeconds: null,
  requestId: "req-1",
};

describe("US-05 error-presenter", () => {
  it("Given INVALID_CREDENTIALS, When presenting it, Then a form error is returned", () => {
    const result = presentApiError({ ...base, code: "INVALID_CREDENTIALS" });

    // When presenting it

    expect(result).toMatchObject({
      code: "INVALID_CREDENTIALS",
      message: "Identifiants incorrects.",
      tone: "error",
    });
  });

  it("Given UNAUTHENTICATED, When presenting it, Then the message differs from invalid credentials", () => {
    const result = presentErrorCode("UNAUTHENTICATED");

    // When presenting it

    expect({ message: result.message, tone: result.tone }).toEqual({
      message: expect.not.stringContaining("Identifiants incorrects."),
      tone: "warning",
    });
  });

  it("Given ACCOUNT_LOCKED, When presenting it, Then the remaining time is shown", () => {
    const result = presentApiError({
      ...base,
      code: "ACCOUNT_LOCKED",
      retryAfterSeconds: 600,
    });

    // When presenting it

    expect({
      tone: result.tone,
      retryAfterSeconds: result.retryAfterSeconds,
      messageHasMinutes: result.message.includes("10 minutes"),
    }).toEqual({
      tone: "warning",
      retryAfterSeconds: 600,
      messageHasMinutes: true,
    });
  });

  it("Given EMAIL_ALREADY_USED, When presenting it, Then the email field is populated", () => {
    const result = presentApiError({
      ...base,
      code: "EMAIL_ALREADY_USED",
      fieldErrors: { email: { code: "EMAIL_ALREADY_USED" } },
    });

    // When presenting it

    expect(result.fieldErrors.email).toEqual([
      "Un compte existe déjà avec cet email.",
    ]);
  });

  it("Given acceptCgu MUST_BE_TRUE, When presenting it, Then the CGU message is explicit", () => {
    const result = presentApiError({
      ...base,
      code: "VALIDATION_ERROR",
      fieldErrors: { acceptCgu: { code: "MUST_BE_TRUE" } },
    });

    // When presenting it

    expect(result.fieldErrors.acceptCgu).toEqual([
      "Vous devez accepter les conditions générales d’utilisation.",
    ]);
  });

  it("Given PASSWORD_TOO_WEAK, When presenting it, Then the password rules are explained", () => {
    const result = presentApiError({
      ...base,
      code: "VALIDATION_ERROR",
      fieldErrors: { password: { code: "PASSWORD_TOO_WEAK" } },
    });

    // When presenting it

    expect(result.fieldErrors.password?.[0]).toContain("lettre");
  });

  it("Given MIN_LENGTH, When presenting it, Then the minimum is translated", () => {
    const result = presentApiError({
      ...base,
      code: "VALIDATION_ERROR",
      fieldErrors: { lastName: { code: "MIN_LENGTH", params: { min: 2 } } },
    });

    // When presenting it

    expect(result.fieldErrors.lastName).toEqual(["Au moins 2 caractères."]);
  });

  it("Given a validation code, When presenting it, Then the form-level message is generic", () => {
    const result = presentErrorCode("VALIDATION_ERROR");

    // When presenting it

    expect(result.message).toBe(
      "Certains champs sont invalides. Vérifiez le formulaire.",
    );
  });

  it("Given an unknown code, When presenting it, Then a French fallback is used", () => {
    const result = presentErrorCode("SOMETHING_NEW");

    // When presenting it

    expect(result.message).toBe(
      "Une erreur est survenue. Réessayez plus tard.",
    );
  });

  it("Given INTERNAL_ERROR, When presenting it, Then the request id is included", () => {
    const result = presentErrorCode("INTERNAL_ERROR", {
      requestId: "req-42",
    });

    // When presenting it

    expect(result.message).toContain("req-42");
  });

  it("Given NETWORK_ERROR, When presenting it, Then the network message is used", () => {
    const result = presentErrorCode("NETWORK_ERROR");

    // When presenting it

    expect(result.message).toContain("injoignable");
  });

  it("Given INVALID_RESPONSE, When presenting it, Then a generic message is used", () => {
    const result = presentErrorCode("INVALID_RESPONSE");

    // When presenting it

    expect(result.message).toBe("Réponse inattendue du serveur.");
  });

  it("Given a backend technical message, When presenting it, Then it is never used", () => {
    const result = presentApiError({
      ...base,
      code: "INTERNAL_ERROR",
      message: "SQL secret token",
    } as never);

    // When presenting it

    expect(JSON.stringify(result)).not.toContain("SQL secret token");
  });

  it("Given session_expired, When presenting the login reason, Then UNAUTHENTICATED is used", () => {
    const result = presentSessionReason("session_expired");

    // When presenting it

    expect(result).toMatchObject({ code: "UNAUTHENTICATED", tone: "warning" });
  });

  it("Given account_suspended, When presenting the login reason, Then a warning is used", () => {
    const result = presentSessionReason("account_suspended");

    // When presenting it

    expect(result).toMatchObject({
      code: "ACCOUNT_SUSPENDED",
      tone: "warning",
    });
  });

  it("Given no login reason, When presenting it, Then no alert is returned", () => {
    // Given no login reason

    // When presenting it

    expect(presentSessionReason(undefined)).toBeNull();
  });

  it.each([
    ["email", "INVALID_FORMAT", "Adresse email invalide."],
    ["phoneNumber", "INVALID_FORMAT", "Numéro invalide (ex. +229 01 23 45 67 89)."],
    ["lastName", "REQUIRED", "Ce champ est obligatoire."],
    ["lastName", "INVALID_LENGTH", "La longueur du champ est invalide."],
    ["lastName", "INVALID_TYPE", "Le type de cette valeur est invalide."],
    ["lastName", "INVALID_ENUM", "Choisissez une option valide."],
    ["lastName", "UNKNOWN_FIELD", "Ce champ n’est pas autorisé."],
    ["lastName", "INVALID_VALUE", "La valeur saisie est invalide."],
    ["lastName", "UNRECOGNIZED", "Cette valeur est invalide."],
  ])("Given %s with %s, When presenting it, Then the field message is localized", (field, code, message) => {
    const result = presentErrorCode("VALIDATION_ERROR", {
      fieldErrors: { [field]: { code } },
    });

    expect(result.fieldErrors[field]).toEqual([message]);
  });

  it("Given an invalid lock duration, When presenting it, Then the generic lock message is used", () => {
    // Given an invalid lock duration

    // When presenting it

    expect(presentErrorCode("ACCOUNT_LOCKED", { retryAfterSeconds: 0 }).message).toBe(
      "Compte temporairement verrouillé. Réessayez plus tard.",
    );
  });

  it.each([
    [1, "1 seconde"],
    [2, "2 secondes"],
    [60, "1 minute"],
  ])("Given a lock duration of %i seconds, When presenting it, Then it is rounded and localized", (seconds, duration) => {
    expect(presentErrorCode("ACCOUNT_LOCKED", { retryAfterSeconds: seconds }).message).toContain(
      duration,
    );
  });

  it("Given a session service outage, When presenting the login reason, Then a network warning is returned", () => {
    // Given a session service outage

    // When presenting it

    expect(presentSessionReason("service_unavailable")).toMatchObject({
      code: "NETWORK_ERROR",
      tone: "error",
    });
  });

  it("Given an internal error without a request id, When presenting it, Then no reference is appended", () => {
    // Given an internal error without a request id

    // When presenting it

    expect(presentErrorCode("INTERNAL_ERROR").message).toBe(
      "Une erreur interne est survenue. Réessayez plus tard.",
    );
  });

  it("Given a password INVALID_FORMAT field error, When presenting it, Then the weak password message is returned", () => {
    const fieldErrors = { password: { code: "INVALID_FORMAT" } };

    const result = presentErrorCode("VALIDATION_ERROR", { fieldErrors });

    expect(result.fieldErrors.password).toEqual([
      "Le mot de passe doit contenir au moins une lettre et un chiffre.",
    ]);
  });

  it("Given MIN_LENGTH without params, When presenting it, Then a generic min-length message is returned", () => {
    const fieldErrors = { a: { code: "MIN_LENGTH" } };

    const result = presentErrorCode("VALIDATION_ERROR", { fieldErrors });

    expect(result.fieldErrors.a).toEqual(["Ce champ est trop court."]);
  });

  it("Given MAX_LENGTH without params, When presenting it, Then a generic max-length message is returned", () => {
    const fieldErrors = { b: { code: "MAX_LENGTH" } };

    const result = presentErrorCode("VALIDATION_ERROR", { fieldErrors });

    expect(result.fieldErrors.b).toEqual(["Ce champ est trop long."]);
  });

  it("Given MIN without params, When presenting it, Then a generic min message is returned", () => {
    const fieldErrors = { c: { code: "MIN" } };

    const result = presentErrorCode("VALIDATION_ERROR", { fieldErrors });

    expect(result.fieldErrors.c).toEqual(["La valeur est trop petite."]);
  });

  it("Given MAX without params, When presenting it, Then a generic max message is returned", () => {
    const fieldErrors = { d: { code: "MAX" } };

    const result = presentErrorCode("VALIDATION_ERROR", { fieldErrors });

    expect(result.fieldErrors.d).toEqual(["La valeur est trop grande."]);
  });

  it("Given a numeric string param, When presenting MIN_LENGTH, Then the value is parsed", () => {
    const fieldErrors = { a: { code: "MIN_LENGTH", params: { min: "3" } } };

    const result = presentErrorCode("VALIDATION_ERROR", { fieldErrors });

    expect(result.fieldErrors.a).toEqual(["Au moins 3 caract\u00e8res."]);
  });

  it("Given an invalid numeric string param, When presenting MAX_LENGTH, Then a generic message is returned", () => {
    const fieldErrors = { b: { code: "MAX_LENGTH", params: { max: "nope" } } };

    const result = presentErrorCode("VALIDATION_ERROR", { fieldErrors });

    expect(result.fieldErrors.b).toEqual(["Ce champ est trop long."]);
  });

  it("Given a lock duration over 60 seconds, When presenting it, Then minutes are shown", () => {
    const retryAfterSeconds = 120;

    const result = presentErrorCode("ACCOUNT_LOCKED", { retryAfterSeconds });

    expect(result.message).toContain("2 minutes");
  });

  it("Given a null lock duration, When presenting it, Then the generic lock message is used", () => {
    const retryAfterSeconds = null;

    const result = presentErrorCode("ACCOUNT_LOCKED", { retryAfterSeconds });

    expect(result.message).toBe(
      "Compte temporairement verrouill\u00e9. R\u00e9essayez plus tard.",
    );
  });
});
