"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Checkbox } from "@/ui/Checkbox";
import { ProgressRing } from "@/ui/ProgressRing";
import { submitQuizAttemptAction } from "../actions";
import type { PublicQuizQuestion } from "../api";
import styles from "./QuizRunner.module.css";

type QuizRunnerProps = {
  offerId: string;
  questions: readonly PublicQuizQuestion[];
  secondsPerQuestion?: number;
  attemptId?: string;
  startError?: string;
};

export function QuizRunner({ offerId, questions, secondsPerQuestion = 30, attemptId, startError }: QuizRunnerProps) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [secondsLeft, setSecondsLeft] = useState(secondsPerQuestion);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(startError ?? null);

  const question = questions[index];
  const isLast = index === questions.length - 1;
  const selected = question ? (answers[question.id] ?? []) : [];

  const goNext = useCallback(() => {
    if (!question) return;
    if (isLast) {
      if (!attemptId) {
        setError(startError ?? "La tentative de quiz n'a pas pu être démarrée. Rechargez la page.");
        return;
      }
      startTransition(async () => {
        setError(null);
        // Send answers in quiz order (backend enforces order).
        const ordered = questions
          .map((q) => ({ questionId: q.id, optionId: (answers[q.id] ?? [])[0] ?? "" }))
          .filter((a) => a.optionId);

        const res = await submitQuizAttemptAction(attemptId, ordered);
        if (!res.ok) {
          setError(res.message ?? "Impossible de soumettre le quiz.");
          return;
        }
        router.push(`/offers/${encodeURIComponent(offerId)}/quiz/result?score=${res.score ?? 0}`);
      });
      return;
    }
    setIndex((current) => current + 1);
    setSecondsLeft(secondsPerQuestion);
  }, [answers, attemptId, isLast, offerId, question, questions, router, secondsPerQuestion, startError]);

  useEffect(() => {
    if (isPending || !question) return;
    if (secondsLeft <= 0) {
      goNext();
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, isPending, goNext, question]);

  function toggleOption(optionId: string) {
    if (!question) return;
    setAnswers((previous) => {
      const current = previous[question.id] ?? [];
      const next = current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId];
      return { ...previous, [question.id]: next };
    });
  }

  if (!question) {
    return <Card padding="lg" className={styles.card}><p>Aucune question.</p></Card>;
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
