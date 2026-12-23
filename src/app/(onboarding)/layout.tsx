import { requireRole } from "@/features/auth/session";

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  await requireRole("collaborator");
  return children;
}
