import styles from "./Button.module.css";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "dark" | "danger";
  size?: "md" | "lg";
  isLoading?: boolean;
  loadingLabel?: string;
  fullWidth?: boolean;
};

export function Button({
  variant = "primary",
  size = "lg",
  isLoading = false,
  loadingLabel = "Chargement…",
  fullWidth = false,
  type = "button",
  className,
  disabled,
  children,
  ...rest
}: ButtonProps) {
  const classes = [styles.button, styles[variant], styles[size], fullWidth ? styles.full : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} disabled={disabled || isLoading} aria-busy={isLoading} {...rest}>
      {isLoading ? loadingLabel : children}
    </button>
  );
}
