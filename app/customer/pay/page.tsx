import { Card } from "@/components/ui";
import { CustomerShell } from "@/components/customer-shell";
import { PayBody } from "@/components/pay-body";
import { FirstPayment, PaymentDone } from "@/components/first-steps";
import { WrongPortal } from "@/components/wrong-portal";
import { requirePortal } from "@/lib/admin";
import { loadCustomerByEmail } from "@/lib/customer";
import { pool } from "@/lib/db";
import { outstanding, paymentHistory } from "@/lib/payments";
export const metadata = { title: "Payments", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PayPage({ searchParams }: { searchParams: Promise<{ paid?: string }> }) {
  const { session, wrongRole } = await requirePortal("customer");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="customer" />;
  const c = await loadCustomerByEmail(session.user.email);
  const { paid } = await searchParams;
  let body: React.ReactNode;
  if (!c) {
    body = <Card hover={false}><p>We need your address first. <a className="font-semibold text-primary-dark underline" href="/customer/details">Add my details</a></p></Card>;
  } else {
    const waiting = c.requests.filter(r => r.status === "awaiting_payment").sort((a, b) => a.requested_date.localeCompare(b.requested_date))[0];
    const firstPaymentPending = c.membership.status === "pending_payment" || (c.membership.status === "free" && !!waiting);
    if (firstPaymentPending) {
      const due = await outstanding(pool, c.row.id);
      body = due.length ? <FirstPayment request={waiting} due={due} name={c.row.name} /> : <PayBody waitlistId={c.row.id} name={c.row.name} />;
    } else if (paid === "1" && c.membership.status === "active") {
      const receipt = (await paymentHistory(c.row.id)).find(p => p.status === "succeeded" && p.kind === "membership");
      const next = c.requests.filter(r => ["requested", "confirmed"].includes(r.status)).sort((a, b) => a.requested_date.localeCompare(b.requested_date))[0];
      body = <PaymentDone receipt={receipt} request={next} />;
    } else {
      body = <PayBody waitlistId={c.row.id} name={c.row.name} />;
    }
  }
  return <CustomerShell name={session.user.name} email={session.user.email} current="/customer/pay">{body}</CustomerShell>;
}
