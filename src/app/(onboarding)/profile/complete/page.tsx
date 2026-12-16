import type { Metadata } from "next";
import { OnboardingShell, ProfileTypesForm } from "@/features/profile";
import { listJobProfiles } from "@/features/profile/api";

export const metadata: Metadata = { title: "Compléter mon profil" };

export default async function CompleteProfilePage() {
  const profiles = await listJobProfiles().catch(() => []);

  return (
    <OnboardingShell
      title="Complétez votre profil"
      subtitle="Compléter votre profil vous permettra de vous positionner auprès d'un délégueur de tâche"
      imageSrc="/images/profile/complete.png"
    >
      <ProfileTypesForm initialProfiles={profiles} />
    </OnboardingShell>
  );
}
