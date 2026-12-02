import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { logoutAction } from "@/features/auth";
import { requireUser } from "@/features/auth/session";

export default async function DelegatorLayout({ children }: { children: React.ReactNode }) {
  await requireUser();

  return (
    <>
      <AppHeader variant="delegator" onLogout={logoutAction} />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
