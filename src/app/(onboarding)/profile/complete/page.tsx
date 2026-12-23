import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingShell, ProfileTypesForm } from "@/features/profile";
import { listJobProfiles } from "@/features/profile/api";
import { requireUser } from "@/features/auth/session";

export const metadata: Metadata = { title: "Compléter mon profil" };

export default async function CompleteProfilePage() {
  const user = await requireUser();
  // Un délégueur pur n'a pas à remplir un profil collaborateur/CV.
  if (user.role === "delegator") redirect("/dashboard?welcome=1");

  const profiles = await listJobProfiles().catch(() => []);

  return (
    <OnboardingShell
      title="Complétez votre profil"
      subtitle="Compléter votre profil vous permettra de vous positionner auprès d'un délégueur de tâche"
      imageSrc="/images/profile/complete.png"
    >
      <ProfileTypesForm
        initialProfiles={profiles}
        canSkip={user.role === "both"}
      />
    </OnboardingShell>
  );
}
