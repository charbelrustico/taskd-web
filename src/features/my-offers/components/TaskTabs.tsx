import Link from "next/link";
import type { Task } from "@/lib/domain";
import styles from "./TaskTabs.module.css";

type TaskTabsProps = {
  offerId: string;
  tasks: readonly Task[];
  activeTaskId: string;
};

export function TaskTabs({ offerId, tasks, activeTaskId }: TaskTabsProps) {
  return (
    <nav className={styles.tabs} aria-label="Tâches de l’offre">
      {tasks.map((task) => {
        const isActive = task.id === activeTaskId;

        return (
          <Link
            key={task.id}
            href={`/my-offers/${offerId}?task=${task.id}`}
            className={`${styles.tab} ${isActive ? styles.active : ""}`}
            aria-current={isActive ? "page" : undefined}
            scroll={false}
          >
            {task.title}
          </Link>
        );
      })}
    </nav>
  );
}
