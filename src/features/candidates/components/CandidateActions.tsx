"use client";

import { useState, useTransition } from "react";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import { Modal } from "@/ui/Modal";
import { acceptCandidateAction, rejectCandidateAction, retestCandidateAction } from "../actions";
import styles from "./CandidateActions.module.css";

type Status = "pending" | "accepted" | "refused" | "retest";

const STATUS_MESSAGES: Record<Status, string> = {
  pending: "",
  accepted: "Ce collaborateur a été ajouté à votre niche de travail.",
  refused: "Candidature refusée.",
  retest: "Un nouveau quiz sera proposé à ce candidat.",
};

export function CandidateActions({
  taskId,
  collaboratorId,
}: {
  taskId?: string;
  collaboratorId?: string;
}) {
  const [status, setStatus] = useState<Status>("pending");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isDecided = status === "accepted" || status === "refused";

  function accept() {
    setError(null);
    if (!taskId || !collaboratorId) {
      setStatus("accepted");
      setIsModalOpen(true);
      return;
    }
    startTransition(async () => {
      const res = await acceptCandidateAction(taskId, collaboratorId);
      if (!res.ok) return setError(res.message ?? "Erreur");
      setStatus("accepted");
      setIsModalOpen(true);
    });
  }

  function reject() {
    setError(null);
    if (!taskId || !collaboratorId) {
      setStatus("refused");
      return;
    }
    startTransition(async () => {
      const res = await rejectCandidateAction(taskId, collaboratorId);
      if (!res.ok) return setError(res.message ?? "Erreur");
      setStatus("refused");
    });
  }

  function retest() {
    setError(null);
    if (!taskId || !collaboratorId) {
      setStatus("retest");
      return;
    }
    startTransition(async () => {
      const res = await retestCandidateAction(taskId, collaboratorId);
      if (!res.ok) return setError(res.message ?? "Erreur");
      setStatus("retest");
    });
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.buttons}>
        <Button size="md" disabled={isDecided || isPending} onClick={accept}>
          Accepter
        </Button>
        <Button size="md" variant="dark" disabled={isDecided || isPending} onClick={retest}>
          Nouveau quiz
        </Button>
        <Button size="md" variant="secondary" disabled={isDecided || isPending} onClick={reject}>
          Refuser
        </Button>
      </div>

      {error && <p className={styles.status} role="alert">{error}</p>}
      <p className={styles.status} aria-live="polite">
        {STATUS_MESSAGES[status]}
      </p>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Félicitation"
        icon={
          <span className={styles.celebrate}>
            <Icon name="trophy" size={44} />
          </span>
        }
        actions={
          <Button size="md" onClick={() => setIsModalOpen(false)}>
            Okay
          </Button>
        }
      >
        Vous venez d&apos;ajouter un collaborateur à votre niche de travail
      </Modal>
    </div>
  );
}
