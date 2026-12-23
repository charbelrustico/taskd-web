"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { FormEvent } from "react";
import { Button } from "@/ui/Button";
import { ButtonLink } from "@/ui/ButtonLink";
import { Icon } from "@/ui/Icon";
import { Input } from "@/ui/Input";
import { addJobProfileAction, removeJobProfileAction } from "../actions";
import styles from "./ProfileTypesForm.module.css";

export type JobProfile = { id: string; title: string; rank: number };

export function ProfileTypesForm({
  initialProfiles = [],
  canSkip = false,
}: {
  initialProfiles?: JobProfile[];
  canSkip?: boolean;
}) {
  const router = useRouter();
  const [profiles, setProfiles] = useState<JobProfile[]>(initialProfiles);
  const [isAdding, setIsAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function addProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return setError("Saisissez l'intitulé du profil.");
    if (profiles.some((profile) => profile.title.toLowerCase() === value.toLowerCase())) {
      return setError("Ce profil est déjà ajouté.");
    }
    startTransition(async () => {
      const res = await addJobProfileAction(value);
      if (!res.ok) return setError(res.message ?? "Impossible d'ajouter ce profil.");
      // Optimistic refresh: add locally; server revalidate will sync on next load.
      setProfiles((previous) => [...previous, { id: `tmp-${Date.now()}`, title: value, rank: previous.length + 1 }]);
      setDraft("");
      setError(null);
      setIsAdding(false);
      router.refresh();
    });
  }

  function removeProfile(profile: JobProfile) {
    startTransition(async () => {
      const res = await removeJobProfileAction(profile.id);
      if (!res.ok) return setError(res.message ?? "Impossible de supprimer ce profil.");
      setProfiles((previous) => previous.filter((p) => p.id !== profile.id));
      router.refresh();
    });
  }

  function next() {
    if (profiles.length === 0) return setError("Ajoutez au moins un profil pour continuer.");
    router.push("/profile/cv");
  }

  return (
    <>
      {isAdding ? (
        <form onSubmit={addProfile} className={styles.addForm} noValidate>
          <Input
            label="Nouveau profil"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setError(null);
            }}
            error={error ?? undefined}
            placeholder="Ex. Développeur web"
            autoFocus
          />
          <div className={styles.addActions}>
            <Button type="submit" size="md" isLoading={isPending} loadingLabel="Ajout...">
              Ajouter
            </Button>
            <Button size="md" variant="secondary" onClick={() => setIsAdding(false)} disabled={isPending}>
              Annuler
            </Button>
          </div>
        </form>
      ) : (
        <Button size="md" variant="secondary" onClick={() => setIsAdding(true)}>
          <Icon name="plus" size={16} /> Ajouter un profil
        </Button>
      )}

      <ul className={styles.profiles} aria-label="Profils ajoutés">
        {profiles.map((profile) => (
          <li key={profile.id} className={styles.profile}>
            {profile.title}
            <button
              type="button"
              className={styles.remove}
              aria-label={`Retirer ${profile.title}`}
              onClick={() => removeProfile(profile)}
              disabled={isPending}
            >
              <Icon name="x" size={12} />
            </button>
          </li>
        ))}
      </ul>

      {!isAdding && error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.footer}>
        <ol className={styles.dots} aria-label="Étape 1 sur 2">
          <li className={styles.dotActive} aria-current="step">
            1
          </li>
          <li className={styles.dot}>2</li>
        </ol>
        <div className={styles.actions}>
          {canSkip ? (
            <ButtonLink href="/dashboard?welcome=1" variant="secondary" size="md">
              Passer pour l&apos;instant
            </ButtonLink>
          ) : (
            <Button size="md" variant="secondary" onClick={() => router.back()}>
              Précédent
            </Button>
          )}
          <Button size="md" onClick={next}>
            Suivant
          </Button>
        </div>
      </div>
    </>
  );
}
