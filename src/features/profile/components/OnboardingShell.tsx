import { BackLink } from "@/ui/BackLink";
import { Container } from "@/ui/Container";
import { Picture } from "@/ui/Picture";
import styles from "./OnboardingShell.module.css";

type OnboardingShellProps = {
  title: string;
  subtitle: string;
  imageSrc?: string;
  children: React.ReactNode;
};

export function OnboardingShell({ title, subtitle, imageSrc, children }: OnboardingShellProps) {
  return (
    <Container>
      <div className={styles.shell}>
        <BackLink />
        <header className={styles.header}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.subtitle}>{subtitle}</p>
        </header>

        <div className={`${styles.layout} ${imageSrc ? styles.withImage : ""}`}>
          <div className={styles.content}>{children}</div>
          {imageSrc && <Picture src={imageSrc} fit="contain" className={styles.illustration} />}
        </div>
      </div>
    </Container>
  );
}
