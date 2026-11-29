import { formatBudget } from "@/lib/format";
import { Button } from "@/ui/Button";
import { ChipButton } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { Input } from "@/ui/Input";
import { Select } from "@/ui/Select";
import { LEVELS, SKILL_OPTIONS } from "../schemas";
import type { StepErrors, TaskDraft } from "../schemas";
import styles from "./Steps.module.css";

type StepSkillsProps = {
  draft: TaskDraft;
  errors: StepErrors;
  onChange: (patch: Partial<TaskDraft>) => void;
  onPrevious: () => void;
  onNext: () => void;
};

export function StepSkills({ draft, errors, onChange, onPrevious, onNext }: StepSkillsProps) {
  function toggleSkill(skill: string) {
    const skills = draft.skills.includes(skill)
      ? draft.skills.filter((item) => item !== skill)
      : [...draft.skills, skill];
    onChange({ skills });
  }

  const min = Number(draft.budgetMin);
  const max = Number(draft.budgetMax);
  const hasRange = Number.isFinite(min) && Number.isFinite(max) && min > 0 && max > 0;

  return (
    <>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Compétences recherchées</legend>
        <div className={`${styles.selected} ${errors.skills ? styles.invalid : ""}`}>
          {draft.skills.length === 0 && <span className={styles.placeholder}>Aucune compétence choisie</span>}
          {draft.skills.map((skill) => (
            <span key={skill} className={styles.selectedChip}>
              {skill}
              <button
                type="button"
                className={styles.chipRemove}
                aria-label={`Retirer ${skill}`}
                onClick={() => toggleSkill(skill)}
              >
                <Icon name="x" size={12} />
              </button>
            </span>
          ))}
        </div>
        {errors.skills && (
          <p className={styles.error} role="alert">
            {errors.skills}
          </p>
        )}
        <div className={styles.suggestions}>
          {SKILL_OPTIONS.map((skill) => (
            <ChipButton key={skill} selected={draft.skills.includes(skill)} onClick={() => toggleSkill(skill)}>
              {skill}
            </ChipButton>
          ))}
        </div>
      </fieldset>

      <Select
        label="Niveau"
        value={draft.level}
        onChange={(event) => onChange({ level: event.target.value })}
        options={LEVELS}
        error={errors.level}
      />

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Budget alloué</legend>
        <div className={styles.budget}>
          <span className={styles.currency}>XOF</span>
          <Input
            label="Budget minimum"
            type="number"
            min={0}
            value={draft.budgetMin}
            onChange={(event) => onChange({ budgetMin: event.target.value })}
            error={errors.budgetMin}
          />
          <span className={styles.to}>à</span>
          <Input
            label="Budget maximum"
            type="number"
            min={0}
            value={draft.budgetMax}
            onChange={(event) => onChange({ budgetMax: event.target.value })}
            error={errors.budgetMax}
          />
        </div>
      </fieldset>

      <p className={styles.range}>
        <span>Plage du budget</span>
        <strong>{hasRange ? formatBudget(min, max, "XOF") : "—"}</strong>
      </p>

      <div className={styles.actions}>
        <Button size="md" variant="secondary" onClick={onPrevious} className={styles.wide}>
          Précédent
        </Button>
        <Button size="md" onClick={onNext} className={styles.wide}>
          Suivant
        </Button>
      </div>
    </>
  );
}
