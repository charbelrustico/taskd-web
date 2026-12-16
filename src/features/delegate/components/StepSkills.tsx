import { formatBudget } from "@/lib/format";
import { Button } from "@/ui/Button";
import { ChipButton } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { Input } from "@/ui/Input";
import { Select } from "@/ui/Select";
import { LEVELS } from "../schemas";
import type { StepErrors, TaskDraft } from "../schemas";
import styles from "./Steps.module.css";

type SkillOption = { id: string; name: string };

type StepSkillsProps = {
  draft: TaskDraft;
  errors: StepErrors;
  onChange: (patch: Partial<TaskDraft>) => void;
  onPrevious: () => void;
  onNext: () => void;
  catalogSkills?: SkillOption[];
};

export function StepSkills({ draft, errors, onChange, onPrevious, onNext, catalogSkills = [] }: StepSkillsProps) {
  function toggleSkill(skillId: string) {
    const skills = draft.skills.includes(skillId)
      ? draft.skills.filter((item) => item !== skillId)
      : [...draft.skills, skillId];
    onChange({ skills });
  }

  const nameById = new Map(catalogSkills.map((s) => [s.id, s.name]));
  const min = Number(draft.budgetMin);
  const max = Number(draft.budgetMax);
  const hasRange = Number.isFinite(min) && Number.isFinite(max) && min > 0 && max > 0;

  return (
    <>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Compétences recherchées</legend>
        <div className={`${styles.selected} ${errors.skills ? styles.invalid : ""}`}>
          {draft.skills.length === 0 && <span className={styles.placeholder}>Aucune compétence choisie</span>}
          {draft.skills.map((skillId) => {
            const name = nameById.get(skillId) ?? skillId;
            return (
              <span key={skillId} className={styles.selectedChip}>
                {name}
                <button
                  type="button"
                  className={styles.chipRemove}
                  aria-label={`Retirer ${name}`}
                  onClick={() => toggleSkill(skillId)}
                >
                  <Icon name="x" size={12} />
                </button>
              </span>
            );
          })}
        </div>
        {errors.skills && (
          <p className={styles.error} role="alert">
            {errors.skills}
          </p>
        )}
        <div className={styles.suggestions}>
          {catalogSkills.map((skill) => (
            <ChipButton key={skill.id} selected={draft.skills.includes(skill.id)} onClick={() => toggleSkill(skill.id)}>
              {skill.name}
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
