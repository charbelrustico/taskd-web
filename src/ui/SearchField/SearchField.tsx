import { Icon } from "../Icon";
import styles from "./SearchField.module.css";

type SearchFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function SearchField({ label, className, ...rest }: SearchFieldProps) {
  return (
    <span className={[styles.wrapper, className].filter(Boolean).join(" ")}>
      <Icon name="search" size={16} className={styles.icon} />
      <input type="search" className={styles.input} aria-label={label} {...rest} />
    </span>
  );
}
