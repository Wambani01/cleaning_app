import { requirePortal } from "@/lib/admin";
import { AdminShell } from "@/components/admin/shell";

export const dynamic = "force-dynamic";

/** Everything under /admin except sign-in and the "view as" screens lives in the admin app shell. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { session, wrongRole } = await requirePortal("admin");
  // A signed-in customer or cleaner gets the "wrong portal" explanation from the page itself, without the admin chrome.
  if (wrongRole) return <>{children}</>;
  return <AdminShell email={session.user.email}>{children}</AdminShell>;
}
