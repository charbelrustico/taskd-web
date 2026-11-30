import { useId } from "react";
import { Field } from "../Field";
import { Icon } from "../Icon";
import styles from "./Select.module.css";

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
  options: readonly { value: string; label: string }[];
  ariaLabel?: string;
};

export function Select({ label, error, options, ariaLabel, className, ...rest }: SelectProps) {
  const id = useId();
  const errorId = `${id}-error`;

  const control = (
    <span className={styles.wrapper}>
      <select
        id={id}
        className={[styles.select, className].filter(Boolean).join(" ")}
        aria-label={label ? undefined : ariaLabel}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={16} className={styles.icon} />
    </span>
  );

  if (!label) return control;

  return (
    <Field label={label} htmlFor={id} error={error} errorId={errorId}>
      {control}
    </Field>
  );
}
