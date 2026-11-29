import styles from "./Avatar.module.css";

type AvatarProps = {
  name: string;
  src?: string;
  size?: number;
  shape?: "circle" | "rounded";
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Avatar({ name, src, size = 46, shape = "circle" }: AvatarProps) {
  const dimension = { width: size, height: size, fontSize: Math.max(12, Math.round(size / 3)) };

  return (
    <span className={`${styles.avatar} ${styles[shape]}`} style={dimension} role="img" aria-label={name}>
      <span className={styles.initials} aria-hidden="true">
        {getInitials(name)}
      </span>
      {src && <span className={styles.photo} style={{ backgroundImage: `url("${src}")` }} aria-hidden="true" />}
    </span>
  );
}
