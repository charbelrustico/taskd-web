"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Input } from "@/ui/Input";
import { offerSchema, toStepErrors } from "../schemas";
import type { StepErrors } from "../schemas";
import { createOfferAction } from "../actions";
import { WizardShell } from "./WizardShell";
import styles from "./OfferComposer.module.css";

type InitialOffer = {
  name: string;
  budgetMin: string;
  budgetMax: string;
  description?: string;
};

export function OfferComposer({
  offerId,
  initialOffer,
}: {
  offerId?: string;
  initialOffer?: InitialOffer;
}) {
  const router = useRouter();
  const storageKey = `taskd:offer-composer:${offerId ?? "new"}`;
  const [values, setValues] = useState({
    name: initialOffer?.name ?? "",
    budgetMin: initialOffer?.budgetMin ?? "",
    budgetMax: initialOffer?.budgetMax ?? "",
  });
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<typeof values>;
      if (saved && typeof saved === "object") {
        setValues((prev) => ({
          name: saved.name ?? prev.name,
          budgetMin: saved.budgetMin ?? prev.budgetMin,
          budgetMax: saved.budgetMax ?? prev.budgetMax,
        }));
        setRestored(true);
      }
    } catch {}
  }, [storageKey]);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(values)); } catch {}
  }, [storageKey, values]);
  const [errors, setErrors] = useState<StepErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update(key: keyof typeof values, value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors({});
    setSubmitError(null);
  }

  function addTask() {
    const result = offerSchema.safeParse(values);
    if (!result.success) return setErrors(toStepErrors(result.error));
    setSubmitError(null);
    startTransition(async () => {
      const res = await createOfferAction({
        offerId,
        name: values.name.trim(),
        budgetMin: Number(values.budgetMin),
        budgetMax: Number(values.budgetMax),
      });
      if (!res.ok) {
        setSubmitError(res.message);
        if (res.fieldErrors) {
          const mapped: StepErrors = {};
          for (const [k, v] of Object.entries(res.fieldErrors as Record<string, { code?: string }>)) mapped[k] = String(v.code ?? "INVALID");
          if (Object.keys(mapped).length) setErrors(mapped);
        }
        return;
      }
      try { localStorage.removeItem(storageKey); } catch {}
      router.push(`/delegate/task?offerId=${encodeURIComponent(res.offerId)}`);
    });
  }

  return (
    <WizardShell title={offerId ? "Modifier une offre" : "Associez une ou plusieurs tâches"} imageSrc="/images/delegate/offer.png">
      <p className={styles.lead}>
        Donnez un nom à votre offre et fixez un budget général, puis ajoutez les tâches à confier à vos collaborateurs.
      </p>
      {offerId && !initialOffer && (
        <p role="alert" style={{ color: "var(--color-danger, #c00)", marginBottom: 16 }}>
          Impossible de charger les données de cette offre. Vérifiez le lien ou réessayez.
        </p>
      )}
      {restored && (
        <p style={{ color: "var(--color-muted, #666)", marginBottom: 16, fontSize: 14 }}>
          Brouillon local restauré (enregistré automatiquement sur cet appareil).
        </p>
      )}

      <Input
        label="Nom de l'offre"
        value={values.name}
        onChange={(event) => update("name", event.target.value)}
        error={errors.name}
        placeholder="Ex. Conception de site web"
      />

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Budget général</legend>
        <div className={styles.budget}>
          <span className={styles.currency}>XOF</span>
          <Input
            label="Budget minimum"
            type="number"
            min={0}
            value={values.budgetMin}
            onChange={(event) => update("budgetMin", event.target.value)}
            error={errors.budgetMin}
          />
          <span className={styles.to}>à</span>
          <Input
            label="Budget maximum"
            type="number"
            min={0}
            value={values.budgetMax}
            onChange={(event) => update("budgetMax", event.target.value)}
            error={errors.budgetMax}
          />
        </div>
      </fieldset>

      <Card padding="md" className={styles.tasks}>
        <p className={styles.tasksTitle}>Tâches associées</p>
        <p className={styles.tasksEmpty}>Aucune tâche pour le moment.</p>
      </Card>

      {submitError && <p role="alert" style={{ color: "var(--color-danger, #c00)" }}>{submitError}</p>}

      <Button size="md" onClick={addTask} className={styles.add} isLoading={isPending} loadingLabel={offerId ? "Enregistrement..." : "Création..."}>
        {offerId ? "Enregistrer et continuer" : "Ajouter une tâche"}
      </Button>
    </WizardShell>
  );
}
