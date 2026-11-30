import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { logoutAction } from "@/features/auth";

export default function DelegatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppHeader variant="delegator" onLogout={logoutAction} />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
