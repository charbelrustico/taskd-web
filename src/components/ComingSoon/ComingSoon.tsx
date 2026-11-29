import { PageShell } from "@/components/PageShell";
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import styles from "./ComingSoon.module.css";

type ComingSoonProps = {
  title: string;
  description: string;
};

export function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <PageShell title={title}>
      <Card padding="lg" className={styles.card}>
        <Icon name="layers" size={40} />
        <p className={styles.heading}>Cette page arrive bientôt</p>
        <p className={styles.text}>{description}</p>
      </Card>
    </PageShell>
  );
}
