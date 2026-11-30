import { Logo } from "@/components/Logo";
import { Container } from "@/ui/Container";
import { Icon } from "@/ui/Icon";
import type { IconName } from "@/ui/Icon";
import styles from "./SiteFooter.module.css";

const FOOTER_COLUMNS = [
  {
    title: "À propos",
    items: ["Qui sommes-nous", "Ce que nous proposons", "Fonctionnement", "Nouveautés"],
  },
  {
    title: "Termes",
    items: ["Confidentialité et sécurité", "Conditions d’utilisation", "Informations supplémentaires", "Devis d’échange"],
  },
  {
    title: "Partenaires",
    items: ["MTN", "Google", "Alibaba", "Amazon"],
  },
] as const;

const SOCIAL_LINKS: readonly { label: string; icon: IconName }[] = [
  { label: "Facebook", icon: "facebook" },
  { label: "LinkedIn", icon: "linkedin" },
  { label: "Twitter", icon: "twitter" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Logo tone="light" />
            <p className={styles.follow}>Suivez-nous sur :</p>
            <ul className={styles.social}>
              {SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <span className={styles.socialIcon} role="img" aria-label={social.label}>
                    <Icon name={social.icon} size={18} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className={styles.columnTitle}>{column.title}</h2>
              <ul className={styles.list}>
                {column.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className={styles.copyright}>TaskD, Copyright {year} - Tous droits réservés</p>
      </Container>
    </footer>
  );
}
