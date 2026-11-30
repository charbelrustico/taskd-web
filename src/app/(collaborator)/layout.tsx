import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { logoutAction } from "@/features/auth";

export default function CollaboratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppHeader variant="collaborator" onLogout={logoutAction} />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
