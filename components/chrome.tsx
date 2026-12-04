"use client";
import { usePathname } from "next/navigation";

/** The public header and footer do not belong in the admin app. The sign-in page and the "view as customer/cleaner" screens keep them. */
export function PublicChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const inAdminApp = path.startsWith("/admin") && path !== "/admin/sign-in" && !/\/view(\/|$)/.test(path);
  return inAdminApp ? null : <>{children}</>;
}
