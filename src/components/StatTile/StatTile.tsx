import { Icon } from "@/ui/Icon";
import type { IconName } from "@/ui/Icon";
import styles from "./StatTile.module.css";

type StatTileProps = {
  value: number;
  label: string;
  icon: IconName;
  tone: "green" | "yellow" | "orange";
};

export function StatTile({ value, label, icon, tone }: StatTileProps) {
  return (
    <div className={`${styles.tile} ${styles[tone]}`}>
      <span className={styles.badge}>
        <Icon name={icon} size={20} />
      </span>
      <p className={styles.text}>
        <span className={styles.value}>{value}</span>
        {label}
      </p>
    </div>
  );
}
