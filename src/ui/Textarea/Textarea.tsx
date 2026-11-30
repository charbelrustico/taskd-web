import { useId } from "react";
import { Field } from "../Field";
import styles from "./Textarea.module.css";

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export function Textarea({ label, error, hint, className, ...rest }: TextareaProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} errorId={errorId}>
      <textarea
        id={id}
        className={[styles.textarea, className].filter(Boolean).join(" ")}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      />
    </Field>
  );
}
