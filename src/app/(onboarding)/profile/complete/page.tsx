import type { Metadata } from "next";
import { OnboardingShell, ProfileTypesForm } from "@/features/profile";

export const metadata: Metadata = { title: "Compléter mon profil" };

export default function CompleteProfilePage() {
  return (
    <OnboardingShell
      title="Complétez votre profil"
      subtitle="Compléter votre profil vous permettra de vous positionner auprès d’un délégueur de tâche"
      imageSrc="/images/profile/complete.png"
    >
      <ProfileTypesForm />
    </OnboardingShell>
  );
}
