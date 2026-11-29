import Link from "next/link";
import styles from "./ButtonLink.module.css";

type ButtonLinkProps = Omit<React.ComponentProps<typeof Link>, "className"> & {
  variant?: "primary" | "secondary" | "dark" | "outline" | "outlineLight";
  size?: "md" | "lg";
  fullWidth?: boolean;
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  fullWidth = false,
  children,
  ...rest
}: ButtonLinkProps) {
  const classes = [styles.link, styles[variant], styles[size], fullWidth ? styles.full : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <Link className={classes} {...rest}>
      {children}
    </Link>
  );
}
