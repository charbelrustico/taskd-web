import type { Metadata } from "next";
import { CandidateCard } from "@/components/CandidateCard";
import { PageShell } from "@/components/PageShell";
import { listCandidates } from "@/features/candidates";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Trouver un postulant" };

export default async function CandidatesPage() {
  const candidates = await listCandidates();

  return (
    <PageShell title="Trouvez le postulant qu’il vous faut">
      <ul className={styles.grid}>
        {candidates.map((candidate) => (
          <li key={candidate.id}>
            <CandidateCard candidate={candidate} />
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
