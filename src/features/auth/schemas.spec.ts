import { loginSchema, registerSchema } from "./schemas";

const validRegistration = {
  lastName: "Houngbo",
  firstName: "Aïcha Marie",
  phoneNumber: "+2290197123456",
  email: "aicha@example.com",
  profession: "Développeuse front-end",
  password: "Motdepasse2026",
  acceptCgu: true,
  role: "both",
};

describe("US-05 login schema", () => {
  it("Given valid credentials, When parsing them, Then the schema succeeds", () => {
    const payload = { email: "aicha@example.com", password: "Motdepasse2026" };

    const result = loginSchema.safeParse(payload);

    expect(result.success).toBe(true);
  });

  it("Given an invalid email, When parsing the credentials, Then the schema fails", () => {
    const payload = { email: "pas-un-email", password: "Motdepasse2026" };

    const result = loginSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });

  it("Given an empty password, When parsing the credentials, Then the schema fails", () => {
    const payload = { email: "aicha@example.com", password: "" };

    const result = loginSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });
});

describe("US-03 register schema", () => {
  it("Given a valid registration, When parsing it, Then the schema succeeds", () => {
    const payload = { ...validRegistration };

    const result = registerSchema.safeParse(payload);

    expect(result.success).toBe(true);
  });

  it("Given a spaced phone number, When parsing it, Then the spaces are removed", () => {
    const payload = {
      ...validRegistration,
      phoneNumber: "+229 01 23 45 67 89",
    };

    const result = registerSchema.safeParse(payload);

    expect(result.success && result.data.phoneNumber).toBe("+2290123456789");
  });

  it("Given a padded last name, When parsing it, Then the last name is trimmed", () => {
    const payload = { ...validRegistration, lastName: "  Houngbo  " };

    const result = registerSchema.safeParse(payload);

    expect(result.success && result.data.lastName).toBe("Houngbo");
  });

  it("Given a phone without the +229 prefix, When parsing it, Then the schema fails", () => {
    const payload = { ...validRegistration, phoneNumber: "0197123456" };

    const result = registerSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });

  it("Given a short password, When parsing the registration, Then the schema fails", () => {
    const payload = { ...validRegistration, password: "Court1" };

    const result = registerSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });

  it("Given a password without a digit, When parsing the registration, Then the schema fails", () => {
    const payload = { ...validRegistration, password: "Motdepasse" };

    const result = registerSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });

  it("Given CGU not accepted, When parsing the registration, Then the schema fails", () => {
    const payload = { ...validRegistration, acceptCgu: false };

    const result = registerSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });
});

describe("US-04 register schema role", () => {
  it("Given an unknown role, When parsing the registration, Then the schema fails", () => {
    const payload = { ...validRegistration, role: "admin" };

    const result = registerSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });
});
