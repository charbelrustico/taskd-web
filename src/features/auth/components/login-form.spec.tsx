import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import { LoginForm } from "./LoginForm";

const { loginActionMock } = vi.hoisted(() => ({
  loginActionMock: vi.fn(),
}));

vi.mock("../actions", () => ({
  loginAction: loginActionMock,
  registerAction: vi.fn(),
  logoutAction: vi.fn(),
}));

beforeEach(() => {
  loginActionMock.mockReset();
});

describe("US-05 LoginForm", () => {
  it("Given a session_expired reason, When rendering the form, Then a session warning is shown", () => {
    render(<LoginForm reason="session_expired" />);

    // When: rendering the form (already rendered)

    expect(screen.getByRole("alert")).toHaveTextContent("session a expiré");
  });

  it("Given a session_expired reason, When rendering the form, Then the credentials message is not shown", () => {
    render(<LoginForm reason="session_expired" />);

    // When: rendering the form (already rendered)

    expect(screen.getByRole("alert")).not.toHaveTextContent(
      "Identifiants incorrects",
    );
  });

  it("Given INVALID_CREDENTIALS, When submitting, Then the French form message is displayed", async () => {
    loginActionMock.mockResolvedValue({
      ok: false,
      code: "INVALID_CREDENTIALS",
      message: "Identifiants incorrects.",
      tone: "error",
      fieldErrors: {},
    });
    const { container } = render(<LoginForm />);

    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Identifiants incorrects.",
      ),
    );
  });

  it("Given an email field error, When submitting, Then the message is displayed under the email", async () => {
    loginActionMock.mockResolvedValue({
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Certains champs sont invalides. Vérifiez le formulaire.",
      tone: "error",
      fieldErrors: { email: ["Adresse email invalide."] },
    });
    const { container } = render(<LoginForm />);

    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(screen.getByText("Adresse email invalide.")).toBeInTheDocument(),
    );
  });

  it("Given an email field error, When submitting, Then the email input is focused", async () => {
    loginActionMock.mockResolvedValue({
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Certains champs sont invalides. Vérifiez le formulaire.",
      tone: "error",
      fieldErrors: { email: ["Adresse email invalide."] },
    });
    const { container } = render(<LoginForm />);

    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(screen.getByLabelText("Email")).toHaveFocus(),
    );
  });
});
