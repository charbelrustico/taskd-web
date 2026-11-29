"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Input } from "@/ui/Input";
import { offerSchema, toStepErrors } from "../schemas";
import type { StepErrors } from "../schemas";
import { WizardShell } from "./WizardShell";
import styles from "./OfferComposer.module.css";

export function OfferComposer() {
  const router = useRouter();
  const [values, setValues] = useState({ name: "", budgetMin: "", budgetMax: "" });
  const [errors, setErrors] = useState<StepErrors>({});

  function update(key: keyof typeof values, value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors({});
  }

  function addTask() {
    const result = offerSchema.safeParse(values);
    if (!result.success) return setErrors(toStepErrors(result.error));
    router.push("/delegate/task");
  }

  return (
    <WizardShell title="Associez une ou plusieurs tâches" imageSrc="/images/delegate/offer.png">
      <p className={styles.lead}>
        Donnez un nom à votre offre et fixez un budget général, puis ajoutez les tâches à confier à vos collaborateurs.
      </p>

      <Input
        label="Nom de l’offre"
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

      <Button size="md" onClick={addTask} className={styles.add}>
        Ajouter une tâche
      </Button>
    </WizardShell>
  );
}
