import { Container } from "@/ui/Container";
import { Picture } from "@/ui/Picture";
import { Stepper } from "@/ui/Stepper";
import styles from "./WizardShell.module.css";

type WizardShellProps = {
  title: string;
  steps?: readonly string[];
  current?: number;
  imageSrc?: string;
  children: React.ReactNode;
};

export function WizardShell({ title, steps, current = 0, imageSrc, children }: WizardShellProps) {
  return (
    <Container>
      <div className={styles.shell}>
        <h1 className={styles.title}>{title}</h1>
        {steps && <Stepper steps={steps} current={current} />}

        <div className={`${styles.card} ${imageSrc ? styles.withImage : ""}`}>
          {imageSrc && (
            <div className={styles.panel}>
              <Picture src={imageSrc} fit="contain" className={styles.panelImage} />
            </div>
          )}
          <div className={styles.content}>{children}</div>
        </div>
      </div>
    </Container>
  );
}
