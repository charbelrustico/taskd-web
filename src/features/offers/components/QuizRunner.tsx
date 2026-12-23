"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Checkbox } from "@/ui/Checkbox";
import { ProgressRing } from "@/ui/ProgressRing";
import { submitQuizAction, submitQuizAttemptAction } from "../actions";
import type { PublicQuizQuestion } from "../api";
import styles from "./QuizRunner.module.css";

type QuizRunnerProps = {
  offerId: string;
  questions: readonly PublicQuizQuestion[];
  secondsPerQuestion?: number;
  attemptId?: string;
};

export function QuizRunner({ offerId, questions, secondsPerQuestion = 30, attemptId }: QuizRunnerProps) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [secondsLeft, setSecondsLeft] = useState(secondsPerQuestion);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const question = questions[index];
  const isLast = index === questions.length - 1;
  const selected = answers[question.id] ?? [];

  const goNext = useCallback(() => {
    if (isLast) {
      startTransition(async () => {
        setError(null);
        if (attemptId) {
          const res = await submitQuizAttemptAction(attemptId, answers);
          if (!res.ok) {
            setError(res.message ?? "Impossible de soumettre le quiz.");
            return;
          }
          router.push(`/offers/${encodeURIComponent(offerId)}/quiz/result?score=${res.score ?? 0}`);
          return;
        }
        void submitQuizAction(offerId, answers);
      });
      return;
    }
    setIndex((current) => current + 1);
    setSecondsLeft(secondsPerQuestion);
  }, [answers, attemptId, isLast, offerId, router, secondsPerQuestion]);

  useEffect(() => {
    if (isPending) return;
    if (secondsLeft <= 0) {
      goNext();
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, isPending, goNext]);

  function toggleOption(optionId: string) {
    setAnswers((previous) => {
      const current = previous[question.id] ?? [];
      const next = current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId];
      return { ...previous, [question.id]: next };
    });
  }

  return (
    <Card padding="lg" className={styles.card} aria-live="polite">
      <header className={styles.header}>
        <p className={styles.counter}>
          Quiz <strong>{index + 1}</strong>
          <span>/{questions.length}</span>
        </p>
        <ProgressRing
          value={(secondsLeft / secondsPerQuestion) * 100}
          tone="brand"
          size={40}
          label={`${secondsLeft} secondes restantes`}
        >
          {secondsLeft}
        </ProgressRing>
      </header>

      <div className={styles.body}>
        <p className={styles.question}>{question.text}</p>
        <ul className={styles.options}>
          {question.options.map((option) => (
            <li key={option.id}>
              <Checkbox
                bar
                label={option.label}
                checked={selected.includes(option.id)}
                onChange={() => toggleOption(option.id)}
              />
            </li>
          ))}
        </ul>
        {error && <p role="alert" style={{ color: "var(--color-danger,#c00)" }}>{error}</p>}
        <Button size="md" onClick={goNext} isLoading={isPending} loadingLabel="Envoi..." className={styles.next}>
          {isLast ? "Terminer" : "Suivant"}
        </Button>
      </div>
    </Card>
  );
}
