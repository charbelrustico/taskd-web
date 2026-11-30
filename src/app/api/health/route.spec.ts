import { GET } from "./route";

describe("TECH-01 health route", () => {
  it("Given the health endpoint, When calling GET, Then the status is 200", () => {
    const endpoint = GET;

    const result = endpoint();

    expect(result.status).toBe(200);
  });

  it("Given the health endpoint, When calling GET, Then the body reports ok", async () => {
    const endpoint = GET;

    const result = await endpoint().json();

    expect(result).toEqual({ status: "ok" });
  });
});
