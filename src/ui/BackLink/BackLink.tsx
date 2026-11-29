"use client";

import { useRouter } from "next/navigation";
import { Icon } from "../Icon";
import styles from "./BackLink.module.css";

type BackLinkProps = { label?: string };

export function BackLink({ label = "Retour" }: BackLinkProps) {
  const router = useRouter();

  return (
    <button type="button" className={styles.back} onClick={() => router.back()}>
      <Icon name="arrowLeft" size={18} />
      {label}
    </button>
  );
}
