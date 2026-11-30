import type { Metadata } from "next";
import { DelegateLanding } from "@/features/delegate";

export const metadata: Metadata = { title: "Déléguer une tâche" };

export default function DelegatePage() {
  return <DelegateLanding />;
}
