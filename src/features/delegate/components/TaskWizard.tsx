"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import { Modal } from "@/ui/Modal";
import {
  EMPTY_DRAFT,
  skillsStepSchema,
  taskStepSchema,
  toStepErrors,
  validateQuestions,
} from "../schemas";
import type { StepErrors, TaskDraft } from "../schemas";
import { StepAttachments } from "./StepAttachments";
import { StepQuiz } from "./StepQuiz";
import { StepSkills } from "./StepSkills";
import { StepTask } from "./StepTask";
import { WizardShell } from "./WizardShell";
import styles from "./TaskWizard.module.css";

const STEPS = ["Tâches", "Pièces jointes", "Compétences", "Tests"] as const;

const TITLES = [
  "Déchargez-vous de vos tâches et confiez-les à des collaborateurs",
  "Faites parvenir à votre collaborateur les pièces jointes nécessaires",
  "Trouvez le bon collaborateur qu’il vous faut !",
  "Jaugez le niveau de vos futurs collaborateurs pour faire le bon choix !",
] as const;

const IMAGES: Record<number, string> = {
  0: "/images/delegate/wizard-task.png",
  2: "/images/delegate/wizard-skills.png",
};

export function TaskWizard() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState<TaskDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<StepErrors>({});
  const [quizError, setQuizError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  function update(patch: Partial<TaskDraft>) {
    setDraft((previous) => ({ ...previous, ...patch }));
    setErrors({});
    setQuizError(null);
  }

  function goTo(index: number) {
    setErrors({});
    setQuizError(null);
    setStepIndex(index);
  }

  function nextFromTask() {
    const result = taskStepSchema.safeParse(draft);
    if (!result.success) return setErrors(toStepErrors(result.error));
    goTo(1);
  }

  function nextFromSkills() {
    const result = skillsStepSchema.safeParse(draft);
    if (!result.success) return setErrors(toStepErrors(result.error));
    goTo(3);
  }

  function finish() {
    const message = validateQuestions(draft.questions);
    if (message) return setQuizError(message);
    setIsDone(true);
  }

  function restart() {
    setDraft(EMPTY_DRAFT);
    setIsDone(false);
    goTo(0);
  }

  return (
    <WizardShell title={TITLES[stepIndex]} steps={STEPS} current={stepIndex} imageSrc={IMAGES[stepIndex]}>
      {stepIndex === 0 && <StepTask draft={draft} errors={errors} onChange={update} onNext={nextFromTask} />}
      {stepIndex === 1 && (
        <StepAttachments draft={draft} onChange={update} onPrevious={() => goTo(0)} onNext={() => goTo(2)} />
      )}
      {stepIndex === 2 && (
        <StepSkills draft={draft} errors={errors} onChange={update} onPrevious={() => goTo(1)} onNext={nextFromSkills} />
      )}
      {stepIndex === 3 && (
        <StepQuiz
          questions={draft.questions}
          error={quizError}
          onChange={(questions) => update({ questions })}
          onPrevious={() => goTo(2)}
          onFinish={finish}
        />
      )}

      <Modal
        open={isDone}
        onClose={() => setIsDone(false)}
        title="Félicitation"
        icon={
          <span className={styles.celebrate}>
            <Icon name="trophy" size={44} />
          </span>
        }
        actions={
          <>
            <Button size="md" onClick={restart}>
              Ajouter une tâche
            </Button>
            <Button size="md" variant="dark" onClick={() => router.push("/delegate/offer")}>
              Ajouter une offre
            </Button>
            <Button size="md" variant="secondary" onClick={() => router.push("/my-offers")}>
              Plus tard
            </Button>
          </>
        }
      >
        Vous venez de créer une tâche. Continuez à optimiser votre travail en créant encore plus de tâches.
      </Modal>
    </WizardShell>
  );
}
