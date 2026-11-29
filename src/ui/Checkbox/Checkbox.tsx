import { Icon } from "../Icon";
import styles from "./Checkbox.module.css";

type CheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  hideLabel?: boolean;
  bar?: boolean;
};

export function Checkbox({ label, hideLabel = false, bar = false, ...rest }: CheckboxProps) {
  return (
    <label className={`${styles.wrapper} ${bar ? styles.barWrapper : ""}`}>
      <input type="checkbox" className={styles.input} {...rest} />
      <span className={styles.box}>
        <Icon name="check" size={16} />
      </span>
      <span className={hideLabel ? styles.visuallyHidden : `${styles.text} ${bar ? styles.bar : ""}`}>{label}</span>
    </label>
  );
}
