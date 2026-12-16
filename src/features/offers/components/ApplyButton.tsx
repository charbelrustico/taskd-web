"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import { Modal } from "@/ui/Modal";
import { applyToTaskAction } from "../actions";
import styles from "./ApplyButton.module.css";

type ApplyButtonProps = {
  offerId: string;
};

export function ApplyButton({ offerId }: ApplyButtonProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleOk() {
    setError(null);
    startTransition(async () => {
      const res = await applyToTaskAction(offerId);
      if (!res.ok) {
        setError(res.message ?? "Impossible de postuler.");
        return;
      }
      router.push(`/offers/${encodeURIComponent(offerId)}/quiz`);
    });
  }

  return (
    <>
      <Button size="md" onClick={() => setIsOpen(true)}>
        Postuler
      </Button>
      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Quiz test"
        icon={
          <span className={styles.icon}>
            <Icon name="check" size={48} />
          </span>
        }
        actions={
          <Button size="md" onClick={handleOk} isLoading={isPending} loadingLabel="Envoi...">
            Okay
          </Button>
        }
      >
        Vous serez soumis à un petit test pour affirmer vos compétences
        {error && <p role="alert" style={{ color: "var(--color-danger,#c00)", marginTop: 8 }}>{error}</p>}
      </Modal>
    </>
  );
}
