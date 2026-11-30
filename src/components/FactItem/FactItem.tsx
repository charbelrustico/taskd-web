import { Icon } from "@/ui/Icon";
import type { IconName } from "@/ui/Icon";
import styles from "./FactItem.module.css";

type FactItemProps = {
  icon: IconName;
  label: string;
  value: string;
  emphasis?: boolean;
};

export function FactItem({ icon, label, value, emphasis = false }: FactItemProps) {
  return (
    <div className={styles.fact}>
      <p className={styles.label}>
        <Icon name={icon} size={16} className={styles.icon} />
        {label}
      </p>
      <p className={`${styles.value} ${emphasis ? styles.emphasis : ""}`}>{value}</p>
    </div>
  );
}
