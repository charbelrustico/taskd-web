"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import { Modal } from "@/ui/Modal";
import styles from "./ApplyButton.module.css";

type ApplyButtonProps = {
  offerId: string;
};

export function ApplyButton({ offerId }: ApplyButtonProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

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
          <Button size="md" onClick={() => router.push(`/offers/${encodeURIComponent(offerId)}/quiz`)}>
            Okay
          </Button>
        }
      >
        Vous serez soumis à un petit test pour affirmer vos compétences
      </Modal>
    </>
  );
}
