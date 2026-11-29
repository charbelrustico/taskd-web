"use client";

import { useState } from "react";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import { Modal } from "@/ui/Modal";
import styles from "./CandidateActions.module.css";

type Status = "pending" | "accepted" | "refused" | "retest";

const STATUS_MESSAGES: Record<Status, string> = {
  pending: "",
  accepted: "Ce collaborateur a été ajouté à votre niche de travail.",
  refused: "Candidature refusée.",
  retest: "Un nouveau quiz sera proposé à ce candidat.",
};

export function CandidateActions() {
  const [status, setStatus] = useState<Status>("pending");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isDecided = status === "accepted" || status === "refused";

  function accept() {
    setStatus("accepted");
    setIsModalOpen(true);
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.buttons}>
        <Button size="md" disabled={isDecided} onClick={accept}>
          Accepter
        </Button>
        <Button size="md" variant="dark" disabled={isDecided} onClick={() => setStatus("retest")}>
          Nouveau quiz
        </Button>
        <Button size="md" variant="secondary" disabled={isDecided} onClick={() => setStatus("refused")}>
          Refuser
        </Button>
      </div>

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
        Vous venez d’ajouter un collaborateur à votre niche de travail
      </Modal>
    </div>
  );
}
