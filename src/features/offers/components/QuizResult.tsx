import { ButtonLink } from "@/ui/ButtonLink";
import { Card } from "@/ui/Card";
import { Picture } from "@/ui/Picture";
import styles from "./QuizResult.module.css";

type QuizResultProps = { score: number };

export function QuizResult({ score }: QuizResultProps) {
  return (
    <Card padding="lg" className={styles.card}>
      <div className={styles.medal}>
        <Picture src="/images/quiz/wreath.png" fit="contain" className={styles.wreath} />
        <Picture src="/images/quiz/badge.png" fit="contain" className={styles.badge} />
      </div>

      <p className={styles.label}>Votre score :</p>
      <p className={styles.score} aria-label={`${score} sur 100`}>
        {score}/100
      </p>

      <p className={styles.text}>
        Le score est en pourcentage. Si votre score dépasse 50 % des résultats, vous avez de fortes chances d’être
        recruté. L’offreur vous fera un retour s’il vous sélectionne, dans tous les cas.
      </p>

      <div className={styles.actions}>
        <ButtonLink href="/" size="lg" variant="secondary">
          Retour à l’accueil
        </ButtonLink>
        <ButtonLink href="/offers" size="lg">
          Retour aux offres
        </ButtonLink>
      </div>
    </Card>
  );
}
