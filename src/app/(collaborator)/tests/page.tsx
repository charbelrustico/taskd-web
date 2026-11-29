import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Mes tests" };

export default function TestsPage() {
  return <ComingSoon title="Mes tests" description="Retrouvez ici l’historique de vos quiz et de vos résultats." />;
}
