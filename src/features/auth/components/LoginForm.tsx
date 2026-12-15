"use client";

import Link from "next/link";
import { useActionState } from "react";
import { presentSessionReason } from "@/lib/api/error-presenter";
import { Alert } from "@/ui/Alert";
import { Button } from "@/ui/Button";
import { PasswordField } from "@/ui/PasswordField";
import { TextField } from "@/ui/TextField";
import { loginAction } from "../actions";
import type { AuthActionState } from "../types";
import { useFocusFirstError } from "../use-focus-first-error";
import styles from "./AuthForm.module.css";

export function LoginForm({
  nextPath,
  reason,
}: {
  nextPath?: string;
  reason?: string;
}) {
  const reasonError = presentSessionReason(reason);
  const initialState: AuthActionState = reasonError
    ? { ok: false, ...reasonError }
    : { ok: false };
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const formRef = useFocusFirstError(state.fieldErrors);

  return (
    <form ref={formRef} action={formAction} className={styles.form} noValidate>
      <input type="hidden" name="next" value={nextPath ?? ""} />

      <TextField
        label="Email"
        name="email"
        type="email"
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email?.[0]}
        placeholder="vous@exemple.com"
        autoComplete="email"
      />

      <PasswordField
        label="Mot de passe"
        name="password"
        error={state.fieldErrors?.password?.[0]}
        placeholder="Votre mot de passe"
        autoComplete="current-password"
      />

      {state.message && <Alert tone={state.tone ?? "error"}>{state.message}</Alert>}

      <Button type="submit" isLoading={isPending} loadingLabel="Connexion…">
        Se connecter
      </Button>

      <p className={styles.switch}>
        Pas encore inscrit ? <Link href="/register">Inscrivez-vous ici</Link>
      </p>
    </form>
  );
}
