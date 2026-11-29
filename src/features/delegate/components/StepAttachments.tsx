import { useRef, useState } from "react";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import { validateFiles } from "../schemas";
import type { DraftFile, TaskDraft } from "../schemas";
import styles from "./Steps.module.css";

type StepAttachmentsProps = {
  draft: TaskDraft;
  onChange: (patch: Partial<TaskDraft>) => void;
  onPrevious: () => void;
  onNext: () => void;
};

function formatSize(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 1024 * 1024 ? 2 : 1)} Mo`;
}

export function StepAttachments({ draft, onChange, onPrevious, onNext }: StepAttachmentsProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileErrors, setFileErrors] = useState<string[]>([]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const { accepted, errors } = validateFiles(Array.from(list));
    const known = new Set(draft.files.map((file) => file.id));
    onChange({ files: [...draft.files, ...accepted.filter((file) => !known.has(file.id))] });
    setFileErrors(errors);
  }

  function removeFile(file: DraftFile) {
    onChange({ files: draft.files.filter((item) => item.id !== file.id) });
  }

  return (
    <>
      <div
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          addFiles(event.dataTransfer.files);
        }}
      >
        <Icon name="upload" size={36} />
        <p className={styles.dropTitle}>Glisser déposer les images et/ou documents</p>
        <p className={styles.dropHint}>format : jpg, png, pdf, docx, ppt</p>
        <p className={styles.dropOr}>OU</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept=".jpg,.jpeg,.png,.pdf,.docx,.ppt,.pptx"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <Button size="md" variant="secondary" onClick={() => inputRef.current?.click()}>
          Ajouter un fichier
        </Button>
      </div>

      {fileErrors.length > 0 && (
        <ul className={styles.fileErrors} role="alert">
          {fileErrors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      {draft.files.length > 0 && (
        <ul className={styles.files} aria-label="Fichiers ajoutés">
          {draft.files.map((file) => (
            <li key={file.id} className={styles.file}>
              <Icon name="paperclip" size={18} />
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.fileSize}>{formatSize(file.size)}</span>
              <button
                type="button"
                className={styles.remove}
                aria-label={`Retirer ${file.name}`}
                onClick={() => removeFile(file)}
              >
                <Icon name="x" size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.actions}>
        <Button size="md" variant="secondary" onClick={onPrevious} className={styles.wide}>
          Précédent
        </Button>
        <Button size="md" onClick={onNext} className={styles.wide}>
          Suivant
        </Button>
      </div>
    </>
  );
}
