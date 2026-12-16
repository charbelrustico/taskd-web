import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { CvForm } from "@/features/profile";
import { getMyCv } from "@/features/profile/api";
import { listSkills } from "@/features/offers/api";

export const metadata: Metadata = { title: "Compléter mon CV" };

export default async function CvPage() {
  const [cv, skills] = await Promise.all([
    getMyCv().catch(() => null),
    listSkills().catch(() => []),
  ]);

  return (
    <PageShell title="Complétez votre profil">
      <CvForm initialCv={cv} catalogSkills={skills} />
    </PageShell>
  );
}
