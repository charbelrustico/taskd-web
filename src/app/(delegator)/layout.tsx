import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { logoutAction } from "@/features/auth";
import { requireRole } from "@/features/auth/session";

export default async function DelegatorLayout({ children }: { children: React.ReactNode }) {
  await requireRole("delegator");

  return (
    <>
      <AppHeader variant="delegator" onLogout={logoutAction} />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
