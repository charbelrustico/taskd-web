import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Suivi de tâches" };

export default function TasksPage() {
  return <ComingSoon title="Suivi de tâches" description="Suivez ici l’avancement des tâches en cours et leurs échéances." />;
}
