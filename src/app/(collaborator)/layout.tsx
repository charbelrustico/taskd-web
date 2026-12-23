import { AppHeader } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { logoutAction, switchRoleAction } from "@/features/auth";
import { defaultRoleForUser, requireRole } from "@/features/auth/session";

export default async function CollaboratorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("collaborator");
  const activeRole = user.role === "both" ? "collaborator" : defaultRoleForUser(user);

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
