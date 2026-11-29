import type { Metadata } from "next";
import { TaskWizard } from "@/features/delegate";

export const metadata: Metadata = { title: "Nouvelle tâche" };

export default function NewTaskPage() {
  return <TaskWizard />;
}
