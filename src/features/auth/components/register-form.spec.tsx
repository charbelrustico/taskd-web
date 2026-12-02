import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import { RegisterForm } from "./RegisterForm";

const { registerActionMock } = vi.hoisted(() => ({
  registerActionMock: vi.fn(),
}));

vi.mock("../actions", () => ({
  loginAction: vi.fn(),
  registerAction: registerActionMock,
  logoutAction: vi.fn(),
}));

beforeEach(() => {
  registerActionMock.mockReset();
});

describe("05 RegisterForm", () => {
  it("Given an acceptCgu field error, When submitting, Then the message is displayed under the checkbox", async () => {
    registerActionMock.mockResolvedValue({
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Certains champs sont invalides. Vérifiez le formulaire.",
      tone: "error",
      fieldErrors: {
        acceptCgu: [
          "Vous devez accepter les conditions générales d’utilisation.",
        ],
      },
    });
    const { container } = render(<RegisterForm />);

    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(
        screen.getByText(
          "Vous devez accepter les conditions générales d’utilisation.",
        ),
      ).toBeInTheDocument(),
    );
  });

  it("Given an acceptCgu field error, When submitting, Then the checkbox is marked invalid", async () => {
    registerActionMock.mockResolvedValue({
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Certains champs sont invalides. Vérifiez le formulaire.",
      tone: "error",
      fieldErrors: { acceptCgu: ["Vous devez accepter les CGU."] },
    });
    const { container } = render(<RegisterForm />);

    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(
        container.querySelector('input[name="acceptCgu"]'),
      ).toHaveAttribute("aria-invalid", "true"),
    );
  });

  it("Given EMAIL_ALREADY_USED, When submitting, Then the message is displayed under the email field", async () => {
    registerActionMock.mockResolvedValue({
      ok: false,
      code: "EMAIL_ALREADY_USED",
      message: "Un compte existe déjà avec cet email.",
      tone: "error",
      fieldErrors: {
        email: ["Un compte existe déjà avec cet email."],
      },
    });
    const { container } = render(<RegisterForm />);

    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() => {
      const email = screen.getByLabelText("Email");
      const errorId = email.getAttribute("aria-describedby");
      expect(errorId).toBeTruthy();
      expect(document.getElementById(errorId!)).toHaveTextContent(
        "Un compte existe déjà avec cet email.",
      );
    });
  });

  it("Given several field errors, When submitting, Then the first invalid field is focused", async () => {
    registerActionMock.mockResolvedValue({
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Certains champs sont invalides. Vérifiez le formulaire.",
      tone: "error",
      fieldErrors: {
        lastName: ["Le nom est obligatoire."],
        email: ["Adresse email invalide."],
      },
    });
    const { container } = render(<RegisterForm />);

    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(screen.getByLabelText("Nom")).toHaveFocus(),
    );
  });
});
