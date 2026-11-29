import styles from "./Card.module.css";

type CardProps = React.HTMLAttributes<HTMLElement> & {
  padding?: "none" | "md" | "lg";
  as?: "div" | "section" | "article";
  highlighted?: boolean;
};

export function Card({
  padding = "md",
  as: Tag = "div",
  highlighted = false,
  className,
  children,
  ...rest
}: CardProps) {
  const classes = [styles.card, styles[padding], highlighted ? styles.highlighted : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
