import { useState } from "react";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import type { DraftOption, DraftQuestion } from "../schemas";
import styles from "./StepQuiz.module.css";

type StepQuizProps = {
  questions: DraftQuestion[];
  error: string | null;
  onChange: (questions: DraftQuestion[]) => void;
  onPrevious: () => void;
  onFinish: () => void;
  isPending?: boolean;
};

let counter = 0;
const nextId = (prefix: string) => `${prefix}-${Date.now()}-${counter++}`;

function newOption(): DraftOption {
  return { id: nextId("option"), label: "", correct: false };
}

function newQuestion(): DraftQuestion {
  return { id: nextId("question"), text: "", options: [newOption(), newOption(), newOption(), newOption()] };
}

export function StepQuiz({ questions, error, onChange, onPrevious, onFinish, isPending }: StepQuizProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const active = questions[Math.min(activeIndex, Math.max(questions.length - 1, 0))];

  function addQuestion() {
    const next = [...questions, newQuestion()];
    onChange(next);
    setActiveIndex(next.length - 1);
  }

  function removeQuestion(id: string) {
    const next = questions.filter((question) => question.id !== id);
    onChange(next);
    setActiveIndex(Math.max(0, Math.min(activeIndex, next.length - 1)));
  }

  function updateActive(patch: Partial<DraftQuestion>) {
    if (!active) return;
    onChange(questions.map((question) => (question.id === active.id ? { ...question, ...patch } : question)));
  }

  function updateOption(optionId: string, patch: Partial<DraftOption>) {
    if (!active) return;
    updateActive({
      options: active.options.map((option) => {
        if (option.id === optionId) return { ...option, ...patch };
        // Une seule bonne réponse (contrainte backend).
        if (patch.correct === true) return { ...option, correct: false };
        return option;
      }),
    });
  }

  function removeOption(optionId: string) {
    if (!active) return;
    updateActive({ options: active.options.filter((option) => option.id !== optionId) });
  }

  return (
    <div className={styles.wrapper}>
      <Button size="md" variant="secondary" onClick={addQuestion} className={styles.add}>
        <Icon name="plus" size={16} /> Ajouter une question
      </Button>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {active ? (
        <div className={styles.editor}>
          <nav className={styles.sidebar} aria-label="Questions">
            {questions.map((question, index) => (
              <div
                key={question.id}
                className={`${styles.questionTab} ${question.id === active.id ? styles.activeTab : ""}`}
              >
                <button type="button" className={styles.tabButton} onClick={() => setActiveIndex(index)}>
                  Question {index + 1}
                </button>
                <button
                  type="button"
                  className={styles.tabRemove}
                  aria-label={`Supprimer la question ${index + 1}`}
                  onClick={() => removeQuestion(question.id)}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
            ))}
          </nav>

          <div className={styles.panel}>
            <div className={styles.questionRow}>
              <input
                className={styles.questionInput}
                aria-label="IntitulÃ© de la question"
                placeholder="Mettez votre question"
                value={active.text}
                onChange={(event) => updateActive({ text: event.target.value })}
              />
              <Button
                size="md"
                variant="dark"
                disabled={active.options.length >= 6}
                onClick={() => updateActive({ options: [...active.options, newOption()] })}
              >
                <Icon name="plus" size={16} /> Option
              </Button>
            </div>

            <p className={styles.correctLabel}>Correct</p>
            <ul className={styles.options}>
              {active.options.map((option, index) => (
                <li key={option.id} className={styles.option}>
                  <label className={styles.correct}>
                    <input
                      type="checkbox"
                      className={styles.correctInput}
                      checked={option.correct}
                      onChange={(event) => updateOption(option.id, { correct: event.target.checked })}
                      aria-label={`RÃ©ponse ${index + 1} correcte`}
                    />
                    <span className={styles.correctBox}>
                      <Icon name="check" size={16} />
                    </span>
                  </label>
                  <input
                    className={styles.answerInput}
                    aria-label={`RÃ©ponse ${index + 1}`}
                    placeholder={`RÃ©ponse ${index + 1}`}
                    value={option.label}
                    onChange={(event) => updateOption(option.id, { label: event.target.value })}
                  />
                  <button
                    type="button"
                    className={styles.removeOption}
                    aria-label={`Supprimer la rÃ©ponse ${index + 1}`}
                    onClick={() => removeOption(option.id)}
                  >
                    <Icon name="x" size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <p className={styles.empty}>Aucune question pour le moment. Ajoutez-en une pour Ã©valuer vos futurs collaborateurs.</p>
      )}

      <div className={styles.actions}>
        <Button size="md" variant="secondary" onClick={onPrevious}>
          PrÃ©cÃ©dent
        </Button>
        <Button size="md" onClick={onFinish} isLoading={isPending} loadingLabel="Création...">
          Terminer
        </Button>
      </div>
    </div>
  );
}

