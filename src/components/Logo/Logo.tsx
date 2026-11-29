import Link from "next/link";
import styles from "./Logo.module.css";

type LogoProps = { tone?: "primary" | "light" };

export function Logo({ tone = "primary" }: LogoProps) {
  return (
    <Link href="/" className={`${styles.logo} ${styles[tone]}`} aria-label="TaskD, retour à l’accueil">
      TaskD
    </Link>
  );
}
