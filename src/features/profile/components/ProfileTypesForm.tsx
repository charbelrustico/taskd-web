"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import { Input } from "@/ui/Input";
import styles from "./ProfileTypesForm.module.css";

const SUGGESTIONS = ["Expert en sécurité informatique", "Informaticien réseau"] as const;

export function ProfileTypesForm() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<string[]>([...SUGGESTIONS]);
  const [isAdding, setIsAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  function addProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return setError("Saisissez l’intitulé du profil.");
    if (profiles.some((profile) => profile.toLowerCase() === value.toLowerCase())) {
      return setError("Ce profil est déjà ajouté.");
    }
    setProfiles((previous) => [...previous, value]);
    setDraft("");
    setError(null);
    setIsAdding(false);
  }

  function removeProfile(name: string) {
    setProfiles((previous) => previous.filter((profile) => profile !== name));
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
            <Button type="submit" size="md">
              Ajouter
            </Button>
            <Button size="md" variant="secondary" onClick={() => setIsAdding(false)}>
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
          <li key={profile} className={styles.profile}>
            {profile}
            <button type="button" className={styles.remove} aria-label={`Retirer ${profile}`} onClick={() => removeProfile(profile)}>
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
          <Button size="md" variant="secondary" onClick={() => router.back()}>
            Précédent
          </Button>
          <Button size="md" onClick={next}>
            Suivant
          </Button>
        </div>
      </div>
    </>
  );
}
