"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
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
import { createTaskBundleAction, uploadTaskFileAction } from "../actions";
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
  "Trouvez le bon collaborateur qu'il vous faut !",
  "Jaugez le niveau de vos futurs collaborateurs pour faire le bon choix !",
] as const;

const IMAGES: Record<number, string> = {
  0: "/images/delegate/wizard-task.png",
  2: "/images/delegate/wizard-skills.png",
};

export function TaskWizard({
  offerId,
  taskId,
  catalogSkills = [],
  initialDraft,
  existingTaskNames = [],
}: {
  offerId?: string;
  taskId?: string;
  catalogSkills?: Array<{ id: string; name: string }>;
  initialDraft?: Partial<TaskDraft>;
  existingTaskNames?: string[];
}) {
  const router = useRouter();
  const storageKey = `taskd:task-wizard:${offerId ?? "new"}:${taskId ?? "new"}`;
  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState<TaskDraft>(() => ({
    ...EMPTY_DRAFT,
    ...(initialDraft ?? {}),
  }));

  // Restore saved progress (client-only) so refresh doesn't lose work.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as { stepIndex?: number; draft?: Partial<TaskDraft> };
      if (saved.draft && typeof saved.draft === "object") {
        setDraft((prev) => ({
          ...prev,
          ...saved.draft,
          files: prev.files, // File objects can't be restored
        }));
      }
      if (typeof saved.stepIndex === "number" && saved.stepIndex >= 0 && saved.stepIndex <= 3) {
        setStepIndex(saved.stepIndex);
      }
      setRestored(true);
    } catch {
      // ignore corrupted storage
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      const rest = { ...draft } as Partial<TaskDraft>;
      delete rest.files;
      localStorage.setItem(storageKey, JSON.stringify({ stepIndex, draft: rest }));
    } catch {
      // ignore quota/storage errors
    }
  }, [storageKey, stepIndex, draft]);
  const [errors, setErrors] = useState<StepErrors>({});
  const [quizError, setQuizError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [restored, setRestored] = useState(false);

  function update(patch: Partial<TaskDraft>) {
    setDraft((previous) => ({ ...previous, ...patch }));
    setErrors({});
    setQuizError(null);
    setSubmitError(null);
  }

  function goTo(index: number) {
    setErrors({});
    setQuizError(null);
    setSubmitError(null);
    setStepIndex(index);
  }

  function isDuplicateName(name: string): boolean {
    const normalized = name.trim().toLocaleLowerCase();
    return existingTaskNames.some(
      (existing) => existing.trim().toLocaleLowerCase() === normalized,
    );
  }

  function nextFromTask() {
    const result = taskStepSchema.safeParse(draft);
    if (!result.success) return setErrors(toStepErrors(result.error));
    if (isDuplicateName(draft.name)) {
      return setErrors({
        name: "Une tâche portant ce nom existe déjà dans cette offre. Choisissez un autre nom.",
      });
    }
    goTo(1);
  }

  function nextFromSkills() {
    const result = skillsStepSchema.safeParse(draft);
    if (!result.success) return setErrors(toStepErrors(result.error));
    goTo(3);
  }

  function finish() {
    if (!offerId) {
      setSubmitError("Aucune offre associée. Créez d'abord une offre.");
      return;
    }
    if (isDuplicateName(draft.name)) {
      setSubmitError("Une tâche portant ce nom existe déjà dans cette offre. Modifiez le nom à l'étape « Tâches ».");
      return;
    }
    const message = validateQuestions(draft.questions);
    if (message) return setQuizError(message);

    startTransition(async () => {
      setSubmitError(null);
      const res = await createTaskBundleAction({
        taskId,
        offerId,
        name: draft.name.trim(),
        description: draft.description.trim(),
        deadline: draft.deadline,
        minBudget: Number(draft.budgetMin),
        maxBudget: Number(draft.budgetMax),
        requiredLevel: draft.level,
        skillIds: draft.skills,
        questions: draft.questions.map((q) => ({
          statement: q.text.trim(),
          options: q.options
            .filter((o) => o.label.trim())
            .map((o) => ({ title: o.label.trim(), isCorrect: o.correct })),
        })),
      });
      if (!res.ok) {
        setSubmitError(res.message);
        return;
      }

      const failedUploads: string[] = [];
      for (const f of draft.files) {
        if (!f.file) continue;
        const fd = new FormData();
        fd.append("file", f.file, f.name);
        const up = await uploadTaskFileAction(res.taskId, fd);
        if (!up.ok) failedUploads.push(f.name);
      }
      if (failedUploads.length > 0) {
        setSubmitError(`Tâche créée, mais certains fichiers n'ont pas été uploadés: ${failedUploads.join(", ")}`);
        return;
      }
      try { localStorage.removeItem(storageKey); } catch {}
      setIsDone(true);
    });
  }

  function restart() {
    try { localStorage.removeItem(storageKey); } catch {}
    setDraft(EMPTY_DRAFT);
    setIsDone(false);
    goTo(0);
  }

  return (
    <WizardShell title={TITLES[stepIndex]} steps={STEPS} current={stepIndex} imageSrc={IMAGES[stepIndex]}>
      {submitError && (
        <p role="alert" style={{ color: "var(--color-danger, #c00)", marginBottom: 16 }}>
          {submitError}
        </p>
      )}
      <p style={{ color: "var(--color-muted, #666)", marginBottom: 16, fontSize: 14 }}>
        Brouillon enregistré automatiquement sur cet appareil. {restored ? "Votre dernière étape en cours a été reprise." : "Vous pouvez revenir en arrière à tout moment."}
      </p>
      {!offerId && (
        <p role="alert" style={{ color: "var(--color-danger, #c00)", marginBottom: 16 }}>
          Aucune offre sélectionnée. <button type="button" onClick={() => router.push("/delegate/offer")} style={{ textDecoration: "underline" }}>Créer une offre</button> d&apos;abord.
        </p>
      )}
      {stepIndex === 0 && <StepTask draft={draft} errors={errors} onChange={update} onNext={nextFromTask} />}
      {stepIndex === 1 && (
        <StepAttachments draft={draft} onChange={update} onPrevious={() => goTo(0)} onNext={() => goTo(2)} />
      )}
      {stepIndex === 2 && (
        <StepSkills
          draft={draft}
          errors={errors}
          onChange={update}
          onPrevious={() => goTo(1)}
          onNext={nextFromSkills}
          catalogSkills={catalogSkills}
        />
      )}
      {stepIndex === 3 && (
        <StepQuiz
          questions={draft.questions}
          error={quizError}
          onChange={(questions) => update({ questions })}
          onPrevious={() => goTo(2)}
          onFinish={finish}
          isPending={isPending}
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
            <Button size="md" variant="secondary" onClick={() => router.push(offerId ? `/my-offers/${offerId}` : "/my-offers")}>
              Voir mes offres
            </Button>
          </>
        }
      >
        Vous venez de créer une tâche. Continuez à optimiser votre travail en créant encore plus de tâches.
      </Modal>
    </WizardShell>
  );
}
