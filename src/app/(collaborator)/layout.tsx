import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { logoutAction } from "@/features/auth";
import { requireRole } from "@/features/auth/session";

export default async function CollaboratorLayout({ children }: { children: React.ReactNode }) {
  await requireRole("collaborator");

  return (
    <>
      <AppHeader variant="collaborator" onLogout={logoutAction} />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
