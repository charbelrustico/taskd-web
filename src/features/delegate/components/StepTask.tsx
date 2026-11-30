import { Button } from "@/ui/Button";
import { Input } from "@/ui/Input";
import { Textarea } from "@/ui/Textarea";
import type { StepErrors, TaskDraft } from "../schemas";
import styles from "./Steps.module.css";

type StepTaskProps = {
  draft: TaskDraft;
  errors: StepErrors;
  onChange: (patch: Partial<TaskDraft>) => void;
  onNext: () => void;
};

export function StepTask({ draft, errors, onChange, onNext }: StepTaskProps) {
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <Input
        label="Donnez un nom à la tâche"
        value={draft.name}
        onChange={(event) => onChange({ name: event.target.value })}
        error={errors.name}
        placeholder="Ex. Conception de site web"
      />
      <Textarea
        label="Décrivez un peu plus la tâche à faire"
        value={draft.description}
        onChange={(event) => onChange({ description: event.target.value })}
        error={errors.description}
        rows={7}
      />
      <Input
        label="Deadline"
        type="date"
        min={today}
        value={draft.deadline}
        onChange={(event) => onChange({ deadline: event.target.value })}
        error={errors.deadline}
      />
      <div className={styles.actions}>
        <Button size="md" onClick={onNext} className={styles.wide}>
          Suivant
        </Button>
      </div>
    </>
  );
}
