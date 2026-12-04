import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, PlusCircle, Phone, UserRoundCog } from "lucide-react";
import { requirePortal } from "@/lib/admin";
import { WrongPortal } from "@/components/wrong-portal";
import { pool } from "@/lib/db";
import { candidatesFor } from "@/lib/matching";
import { loadCustomerData } from "@/lib/customer";
import { addressLine } from "@/components/request-list";
import { BILLING_PERIOD_DAYS, FREQUENCIES, WEEKDAYS, formatDate, formatHours } from "@/lib/scheduling";
import { euro } from "@/lib/fake-payments";
import { PageHeader } from "@/components/admin/page-header";
import { DetailList, Section } from "@/components/admin/card";
import { Button } from "@/components/admin/button";
import { ConfirmForm, SlideOver } from "@/components/admin/dialog";
import { CandidateList } from "@/components/admin/candidate-list";
import { DataTable } from "@/components/admin/data-table";
import { EmptyState } from "@/components/admin/empty-state";
import { MembershipBadge, PaymentBadge, RequestBadge, ResponseBadge, StatusBadge } from "@/components/admin/status-badge";
import { activateMembership, assignCleaner, cancelMembership, removeAssignment } from "../../../actions";

export const metadata = { title: "Customer", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CustomerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ panel?: string }> }) {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  const { id } = await params; const { panel } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const customer = (await pool.query("select * from public.customer_waitlist where id = $1", [id])).rows[0];
  if (!customer) notFound();
  const asg = (await pool.query(
    `select a.regular_cleaner_id, a.backup_cleaner_id, r.full_name as regular_name, r.phone as regular_phone, r.area as regular_area, b.full_name as backup_name, b.phone as backup_phone, b.area as backup_area
       from public.customer_assignments a join public.cleaner_applications r on r.id = a.regular_cleaner_id left join public.cleaner_applications b on b.id = a.backup_cleaner_id where a.waitlist_id = $1`, [id])).rows[0];
  const { membership, schedule, requests } = await loadCustomerData(id);
  const payments = (await pool.query("select id, description, amount_cents, status, receipt_no, created_at from public.payments where waitlist_id = $1 order by created_at desc limit 5", [id])).rows as { id: string; description: string; amount_cents: number; status: string; receipt_no: string | null; created_at: Date }[];
  const candidates = panel === "assign" ? await candidatesFor(customer.postcode) : [];

  const here = `/admin/customers/${id}`;
  const longDate = (d: string) => formatDate(d, { day: "numeric", month: "long", year: "numeric" });
  const fmt = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Amsterdam" }).format(d);

  return (
    <>
      <PageHeader title={customer.name} breadcrumbs={[{ label: "Customers", href: "/admin/customers" }, { label: customer.name }]} badge={<MembershipBadge status={membership.status} />}
        description={<><a className="hover:underline" href={`mailto:${customer.email}`}>{customer.email}</a>{customer.phone && <> · <a className="hover:underline" href={`tel:${customer.phone}`}>{customer.phone}</a></>}</>}
        actions={<>
          <Button href={`${here}/view/request`} icon={PlusCircle} variant="primary">Create a request</Button>
          <Button href={`${here}/view`} icon={Eye}>View as customer</Button>
          {customer.phone && <Button href={`tel:${customer.phone}`} icon={Phone}>Call</Button>}
        </>} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          <Section title="Contact and home">
            <DetailList items={[
              { label: "Name", value: customer.name }, { label: "Email", value: customer.email }, { label: "Phone", value: customer.phone ?? "" },
              { label: "Address", value: addressLine(customer) }, { label: "Joined", value: fmt(customer.created_at) },
            ]} />
          </Section>

          <Section title="Regular schedule" tone="ivory">
            {schedule ? <p className="text-sm">{FREQUENCIES[schedule.frequency]} on <b>{WEEKDAYS[schedule.weekday - 1]}s</b> at <b>{schedule.start_time}</b>, {formatHours(schedule.hours)}.</p> : <p className="text-sm text-adm-text-2">No regular schedule set.</p>}
          </Section>

          <Section title={`Cleaning requests (${requests.length})`} flush>
            <DataTable caption="Requests from this customer" rows={requests} rowKey={r => r.id} rowHref={r => `/admin/requests/${r.id}`}
              empty={<EmptyState title="No requests yet" description="This customer has not asked for a cleaning." action={<Button href={`${here}/view/request`} size="sm" variant="primary" icon={PlusCircle}>Create a request</Button>} />}
              columns={[
                { key: "date", header: "Date", className: "whitespace-nowrap", cell: r => formatDate(r.requested_date, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) },
                { key: "time", header: "Time", className: "whitespace-nowrap", cell: r => <span className="tabular-nums">{r.start_time} <span className="text-adm-text-2">· {formatHours(r.hours)}</span></span> },
                { key: "cleaner", header: "Cleaner", hideBelow: "lg", cell: r => r.cleaner_first_name ? <span className="flex items-center gap-2">{r.cleaner_first_name}{r.cleaner_response && r.cleaner_response !== "accepted" && r.status !== "completed" && r.status !== "cancelled" && <ResponseBadge response={r.cleaner_response} />}</span> : <span className="text-adm-text-2">None</span> },
                { key: "status", header: "Status", cell: r => <RequestBadge status={r.status} /> },
              ]}
              mobile={r => ({ title: `${formatDate(r.requested_date, { weekday: "short", day: "numeric", month: "short" })} · ${r.start_time}`, subtitle: r.cleaner_first_name ?? "No cleaner yet", badge: <RequestBadge status={r.status} /> })} />
          </Section>
        </div>

        <div className="grid content-start gap-6">
          <Section title="Cleaner assignment" tone="sage" action={<Button href={`${here}?panel=assign`} size="sm" icon={UserRoundCog}>{asg ? "Change" : "Assign"}</Button>}>
            {!asg ? <div className="grid gap-2"><StatusBadge tone="amber">Not assigned</StatusBadge><p className="text-[13px] text-adm-text-2">No regular cleaner yet. Choose one from the approved cleaners.</p></div> : (
              <div className="grid gap-3 text-sm">
                <div><p className="text-xs font-medium text-adm-text-2">Regular cleaner</p><p className="font-semibold"><Link className="text-primary-deep hover:underline" href={`/admin/cleaners/${asg.regular_cleaner_id}`}>{asg.regular_name}</Link> <span className="font-normal text-adm-text-2">· {asg.regular_area}</span></p></div>
                <div><p className="text-xs font-medium text-adm-text-2">Backup cleaner</p>{asg.backup_name ? <p className="font-semibold"><Link className="text-primary-deep hover:underline" href={`/admin/cleaners/${asg.backup_cleaner_id}`}>{asg.backup_name}</Link> <span className="font-normal text-adm-text-2">· {asg.backup_area}</span></p> : <p className="text-tone-amber-fg">No backup yet</p>}</div>
                <div className="flex flex-wrap gap-2 border-t border-adm-line pt-3">
                  {asg.backup_name && <ConfirmForm action={removeAssignment} fields={{ waitlistId: id, what: "backup" }} trigger="Remove backup" title="Remove the backup cleaner?" confirmLabel="Remove backup" body={<><b>{asg.backup_name}</b> will no longer be the backup for {customer.name}.</>} />}
                  <ConfirmForm action={removeAssignment} fields={{ waitlistId: id, what: "all" }} trigger="Remove assignment" tone="danger" title="Remove the whole assignment?" confirmLabel="Remove assignment" body={<>{customer.name} will have no regular and no backup cleaner. Existing requests keep their own cleaner.</>} />
                </div>
              </div>
            )}
          </Section>

          <Section title="Membership" tone="ivory">
            <div className="grid gap-3 text-sm">
              <div><MembershipBadge status={membership.status} /></div>
              {membership.status === "active" ? <p>Started {membership.started_on ? longDate(membership.started_on) : "-"}. Next payment due <b>{membership.next_billing_date ? longDate(membership.next_billing_date) : "-"}</b>. It renews {BILLING_PERIOD_DAYS} days after each payment.</p>
                : <p className="text-adm-text-2">{membership.status === "free" ? "Free account. No request made yet." : membership.status === "pending_payment" ? "Waiting for the first €15 payment. A cleaner is assigned once it is paid." : membership.status === "past_due" ? "The last payment is overdue." : "Membership ended."}</p>}
              <div className="flex flex-wrap gap-2">
                <ConfirmForm action={activateMembership} fields={{ waitlistId: id, returnTo: here }} trigger={membership.status === "active" ? "Record renewal payment" : "Record payment received"} triggerVariant="primary"
                  title={membership.status === "active" ? "Record the renewal payment?" : "Record the €15 membership payment?"} confirmLabel="Record €15 payment"
                  body={<>This records <b>€15</b> received from <b>{customer.name}</b>. The next payment is due {BILLING_PERIOD_DAYS} days from today.</>} />
                {membership.status === "active" && <ConfirmForm action={cancelMembership} fields={{ waitlistId: id, returnTo: here }} trigger="Cancel membership" tone="danger" title="Cancel this membership?" confirmLabel="Cancel membership"
                  body={<>The membership of <b>{customer.name}</b> ends and no further payment is due. They keep their account and can start a new membership later.</>} />}
              </div>
              <p className="text-xs text-adm-text-2"><b>Test mode:</b> customers pay with a test card. Use the buttons above to record a payment taken outside the app.</p>
            </div>
          </Section>

          <Section title="Recent payments" flush action={<Link className="text-[13px] font-semibold text-primary-deep hover:underline" href={`${here}/view/pay`}>Customer view</Link>}>
            {payments.length === 0 ? <EmptyState title="No payments yet" /> : (
              <ul className="divide-y divide-adm-line">
                {payments.map(p => <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm"><span className="min-w-0"><span className="block truncate">{p.description}</span><span className="text-xs text-adm-text-2">{fmt(p.created_at)}{p.receipt_no ? ` · ${p.receipt_no}` : ""}</span></span><span className="flex shrink-0 items-center gap-2"><span className="tabular-nums">{euro(p.amount_cents)}</span><PaymentBadge status={p.status} /></span></li>)}
              </ul>
            )}
          </Section>
        </div>
      </div>

      {panel === "assign" && (
        <SlideOver title="Assign a cleaner" description={`Approved cleaners near ${customer.name}'s home, closest postcode area first.`} closeHref={here}>
          <CandidateList candidates={candidates}
            tags={c => <>{asg?.regular_cleaner_id === c.id && <StatusBadge tone="green">Regular here</StatusBadge>}{asg?.backup_cleaner_id === c.id && <StatusBadge tone="blue">Backup here</StatusBadge>}</>}
            actions={c => {
              const isRegular = asg?.regular_cleaner_id === c.id, isBackup = asg?.backup_cleaner_id === c.id;
              return (
                <>
                  {!isRegular && <ConfirmForm action={assignCleaner} fields={{ waitlistId: id, cleanerId: c.id, role: "regular" }} trigger="Set as regular cleaner" triggerVariant="primary" title={`Make ${c.full_name} the regular cleaner?`} confirmLabel="Set as regular"
                    body={<>{c.full_name} becomes the regular cleaner for {customer.name}&apos;s home and future requests.</>} />}
                  {!isBackup && (asg ? <ConfirmForm action={assignCleaner} fields={{ waitlistId: id, cleanerId: c.id, role: "backup" }} trigger="Set as backup" title={`Make ${c.full_name} the backup?`} confirmLabel="Set as backup"
                    body={<>{c.full_name} steps in when the regular cleaner cannot make it.</>} /> : <span className="self-center text-[13px] text-adm-text-2">Choose a regular cleaner first, then a backup.</span>)}
                </>
              );
            }} />
        </SlideOver>
      )}
    </>
  );
}
