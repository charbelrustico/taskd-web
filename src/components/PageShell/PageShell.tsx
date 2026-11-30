import { Container } from "@/ui/Container";
import styles from "./PageShell.module.css";

type PageShellProps = {
  title?: string;
  children: React.ReactNode;
};

export function PageShell({ title, children }: PageShellProps) {
  return (
    <Container>
      <div className={styles.shell}>
        {title && <h1 className={styles.title}>{title}</h1>}
        {children}
      </div>
    </Container>
  );
}
