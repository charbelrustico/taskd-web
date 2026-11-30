import styles from "./Chip.module.css";

type Tone = "neutral" | "outline" | "active";

type ChipProps = {
  children: React.ReactNode;
  tone?: Tone;
};

export function Chip({ children, tone = "neutral" }: ChipProps) {
  return <span className={`${styles.chip} ${styles[tone]}`}>{children}</span>;
}

type ChipButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
};

export function ChipButton({ selected = false, children, ...rest }: ChipButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.chip} ${styles.button} ${selected ? styles.active : styles.neutral}`}
      aria-pressed={selected}
      {...rest}
    >
      {children}
    </button>
  );
}
