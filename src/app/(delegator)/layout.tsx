import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { logoutAction, switchRoleAction } from "@/features/auth";
import { defaultRoleForUser, requireRole } from "@/features/auth/session";

export default async function DelegatorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("delegator");
  const activeRole = user.role === "both" ? "delegator" : defaultRoleForUser(user);

  return (
    <>
      <AppHeader
        user={user}
        activeRole={activeRole}
        onLogout={logoutAction}
        onSwitchRole={switchRoleAction}
      />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
