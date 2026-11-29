import type { Metadata } from "next";
import { CvForm, OnboardingShell } from "@/features/profile";

export const metadata: Metadata = { title: "Créer mon CV" };

export default function CvPage() {
  return (
    <OnboardingShell
      title="Créer votre CV"
      subtitle="Compléter votre CV vous permettra de vous positionner auprès d’un délégueur de tâche"
    >
      <CvForm />
    </OnboardingShell>
  );
}
