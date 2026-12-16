import { CandidateCard } from "@/components/CandidateCard";
import { formatBudget, formatDate } from "@/lib/format";
import { Card } from "@/ui/Card";
import { Chip } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { Picture } from "@/ui/Picture";
import { listTaskFiles } from "@/features/files/api";
import type { TaskWithCandidates } from "../api";
import styles from "./TaskCandidates.module.css";

type TaskCandidatesProps = { task: TaskWithCandidates };

export async function TaskCandidates({ task }: TaskCandidatesProps) {
  const files = await listTaskFiles(task.id);
  return (
    <div className={styles.wrapper}>
      <Card highlighted padding="lg" as="article" className={styles.task}>
        <Picture src={task.thumbnail} className={styles.thumbnail} />
        <div className={styles.main}>
          <h2 className={styles.title}>{task.title}</h2>
          <p className={styles.description}>{task.description}</p>
          <ul className={styles.skills} aria-label="Compétences">
            {task.skills.map((skill) => (
              <li key={skill}>
                <Chip tone="outline">{skill}</Chip>
              </li>
            ))}
          </ul>
        </div>
        <aside className={styles.side}>
          <p className={styles.budget}>
            <Icon name="bookmark" size={16} />
            {formatBudget(task.budgetMin, task.budgetMax, task.currency)}
          </p>
          <p className={styles.deadline}>
            <span>
              <Icon name="clock" size={14} /> Deadline de tâche
            </span>
            <strong>{formatDate(task.deadline)}</strong>
          </p>
        </aside>
      </Card>

      {files.length > 0 && (
        <Card padding="lg">
          <h3 style={{ marginBottom: 8 }}>Pièces jointes</h3>
          <ul style={{ display: "grid", gap: 8 }}>
            {files.map((file) => (
              <li key={file.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Icon name="paperclip" size={16} />
                <a href={`/api/files/${file.id}`} target="_blank" rel="noreferrer">{file.name}</a>
                <span style={{ opacity: 0.7 }}>{Math.ceil(file.size / 1024)} Ko</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {task.candidates.length === 0 ? (
        <Card padding="lg" className={styles.empty}>
          <p>Aucun candidat pour cette tâche pour le moment.</p>
        </Card>
      ) : (
        <ul className={styles.grid} aria-label="Candidats">
          {task.candidates.map((candidate) => (
            <li key={candidate.id}>
              <CandidateCard candidate={candidate} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
