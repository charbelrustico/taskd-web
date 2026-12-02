"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert } from "@/ui/Alert";
import { Button } from "@/ui/Button";
import { Checkbox } from "@/ui/Checkbox";
import { PasswordField } from "@/ui/PasswordField";
import { Select } from "@/ui/Select";
import { TextField } from "@/ui/TextField";
import { registerAction } from "../actions";
import type { AuthActionState } from "../types";
import { useFocusFirstError } from "../use-focus-first-error";
import styles from "./AuthForm.module.css";

const initialState: AuthActionState = { ok: false };

const ROLE_OPTIONS = [
  { value: "delegator", label: "Délégueur" },
  { value: "collaborator", label: "Collaborateur" },
  { value: "both", label: "Les deux" },
] as const;

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);
  const formRef = useFocusFirstError(state.fieldErrors);

  return (
    <form ref={formRef} action={formAction} className={styles.form} noValidate>
      <div className={styles.row}>
        <TextField
          label="Nom"
          name="lastName"
          defaultValue={state.values?.lastName}
          error={state.fieldErrors?.lastName?.[0]}
          placeholder="Votre nom"
          autoComplete="family-name"
        />
        <TextField
          label="Prénom"
          name="firstName"
          defaultValue={state.values?.firstName}
          error={state.fieldErrors?.firstName?.[0]}
          placeholder="Votre prénom"
          autoComplete="given-name"
        />
      </div>

      <TextField
        label="Téléphone"
        name="phoneNumber"
        type="tel"
        defaultValue={state.values?.phoneNumber}
        error={state.fieldErrors?.phoneNumber?.[0]}
        placeholder="+2290197123456"
        autoComplete="tel"
      />

      <TextField
        label="Email"
        name="email"
        type="email"
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email?.[0]}
        placeholder="vous@exemple.com"
        autoComplete="email"
      />

      <TextField
        label="Profession"
        name="profession"
        defaultValue={state.values?.profession}
        error={state.fieldErrors?.profession?.[0]}
        placeholder="Ex. Développeur web"
        autoComplete="organization-title"
      />

      <Select
        label="Je m’inscris en tant que"
        name="role"
        options={ROLE_OPTIONS}
        defaultValue={state.values?.role ?? "collaborator"}
        error={state.fieldErrors?.role?.[0]}
      />

      <Checkbox
        name="acceptCgu"
        label="J’accepte les conditions générales d’utilisation"
        error={state.fieldErrors?.acceptCgu?.[0]}
      />

      <PasswordField
        label="Mot de passe"
        name="password"
        error={state.fieldErrors?.password?.[0]}
        placeholder="8 caractères minimum"
        autoComplete="new-password"
      />

      {state.message && <Alert tone={state.tone ?? "error"}>{state.message}</Alert>}

      <Button type="submit" isLoading={isPending} loadingLabel="Inscription…">
        S’inscrire
      </Button>

      <p className={styles.switch}>
        Déjà inscrit ? <Link href="/login">Connectez-vous ici</Link>
      </p>
    </form>
  );
}
