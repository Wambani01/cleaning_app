import { pool } from "@/lib/db";
import { AdminMobileNav, AdminSidebar, type NavCounts } from "./nav";
import { ToastProvider } from "./toast";
import { Suspense } from "react";

/** Counts that mean "someone needs to act". Zero counts are not shown. */
async function navCounts(): Promise<NavCounts> {
  const r = (await pool.query(`select
      (select count(*) from public.cleaning_requests where cleaner_response = 'pending' and cleaner_id is not null and status in ('requested','confirmed') and requested_date >= current_date)::int as requests,
      (select count(*) from public.customer_memberships where status = 'past_due')::int as customers,
      (select count(*) from public.cleaner_applications where status = 'new')::int as cleaners`)).rows[0];
  return r as NavCounts;
}

/** The admin application: sidebar on desktop, compact top bar on phones and tablets. */
export async function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const counts = await navCounts();
  return (
    <div className="adm min-h-dvh bg-adm-bg text-ink lg:flex">
      <a href="#admin-main" className="sr-only z-[80] rounded-lg bg-white px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
      <AdminSidebar counts={counts} email={email} />
      <div className="min-w-0 flex-1">
        <AdminMobileNav counts={counts} email={email} />
        <ToastProvider>
          <main id="admin-main" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </ToastProvider>
      </div>
    </div>
  );
}
