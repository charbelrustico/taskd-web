"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/ui/Button";
import { withdrawApplicationAction } from "../actions";
import styles from "./WithdrawButton.module.css";

export function WithdrawButton({ taskId }: { taskId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function withdraw() {
    startTransition(async () => {
      setError(null);
      const formData = new FormData();
      formData.set("taskId", taskId);
      const result = await withdrawApplicationAction(formData);
      if (!result.ok) {
        setError(result.message ?? "Impossible de retirer la candidature.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div>
      <Button size="md" variant="secondary" onClick={withdraw} isLoading={isPending} loadingLabel="Retrait...">
        Retirer ma candidature
      </Button>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
