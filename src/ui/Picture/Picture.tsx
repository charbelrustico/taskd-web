import styles from "./Picture.module.css";

type PictureProps = {
  src: string;
  alt?: string;
  fit?: "cover" | "contain";
  className?: string;
};

export function Picture({ src, alt = "", fit = "cover", className }: PictureProps) {
  const style = { "--picture-src": `url("${src}")` } as React.CSSProperties;
  const classes = [styles.picture, styles[fit], className].filter(Boolean).join(" ");

  if (alt) {
    return <span className={classes} style={style} role="img" aria-label={alt} />;
  }

  return <span className={classes} style={style} aria-hidden="true" />;
}
