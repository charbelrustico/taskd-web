import { useId } from "react";
import { Icon } from "../Icon";
import styles from "./Checkbox.module.css";

type CheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  hideLabel?: boolean;
  bar?: boolean;
  error?: string;
};

export function Checkbox({
  label,
  hideLabel = false,
  bar = false,
  error,
  ...rest
}: CheckboxProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label className={`${styles.wrapper} ${bar ? styles.barWrapper : ""}`}>
        <input
          id={id}
          type="checkbox"
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...rest}
        />
        <span className={styles.box}>
          <Icon name="check" size={16} />
        </span>
        <span
          className={
            hideLabel
              ? styles.visuallyHidden
              : `${styles.text} ${bar ? styles.bar : ""}`
          }
        >
          {label}
        </span>
      </label>
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
