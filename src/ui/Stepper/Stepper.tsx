import { Icon } from "../Icon";
import styles from "./Stepper.module.css";

type StepperProps = {
  steps: readonly string[];
  current: number;
};

export function Stepper({ steps, current }: StepperProps) {
  return (
    <ol className={styles.stepper} aria-label="Étapes">
      {steps.map((step, index) => {
        const state = index < current ? "done" : index === current ? "current" : "todo";

        return (
          <li
            key={step}
            className={`${styles.step} ${styles[state]}`}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span className={styles.mark}>{state === "done" && <Icon name="check" size={14} />}</span>
            {step}
          </li>
        );
      })}
    </ol>
  );
}
