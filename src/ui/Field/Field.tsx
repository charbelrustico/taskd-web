import styles from "./Field.module.css";

type FieldProps = {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  errorId?: string;
  children: React.ReactNode;
};

export function Field({ label, htmlFor, error, hint, errorId, children }: FieldProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && !error && <p className={styles.hint}>{hint}</p>}
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
