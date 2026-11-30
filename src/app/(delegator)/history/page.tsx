import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Historiques" };

export default function HistoryPage() {
  return <ComingSoon title="Historiques" description="Consultez ici les tâches terminées et les paiements effectués." />;
}
