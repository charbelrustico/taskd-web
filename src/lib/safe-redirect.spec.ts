import { toSafePath } from "./safe-redirect";

describe("TECH-03 safe redirect", () => {
  it("Given an internal path, When converting it, Then the path is accepted", () => {
    const candidate = "/my-offers";

    const result = toSafePath(candidate, "/login");

    expect(result).toBe("/my-offers");
  });

  it("Given no candidate, When converting it, Then the fallback is returned", () => {
    const candidate = null;

    const result = toSafePath(candidate, "/login");

    expect(result).toBe("/login");
  });

  it("Given a protocol-relative path, When converting it, Then the fallback is returned", () => {
    const candidate = "//evil.example";

    const result = toSafePath(candidate, "/login");

    expect(result).toBe("/login");
  });

  it("Given a path with a backslash, When converting it, Then the fallback is returned", () => {
    const candidate = "/\\evil.example";

    const result = toSafePath(candidate, "/login");

    expect(result).toBe("/login");
  });

  it("Given a relative path, When converting it, Then the fallback is returned", () => {
    const candidate = "my-offers";

    const result = toSafePath(candidate, "/login");

    expect(result).toBe("/login");
  });
});
