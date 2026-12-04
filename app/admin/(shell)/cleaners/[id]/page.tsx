import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, Phone } from "lucide-react";
import { requirePortal } from "@/lib/admin";
import { WrongPortal } from "@/components/wrong-portal";
import { pool } from "@/lib/db";
import { STATUSES } from "@/lib/statuses";
import { addressLine } from "@/components/request-list";
import { formatDate, formatHours } from "@/lib/scheduling";
import { PageHeader } from "@/components/admin/page-header";
import { DetailList, Section } from "@/components/admin/card";
import { Button } from "@/components/admin/button";
import { FormField, inputCls, textareaCls } from "@/components/admin/form";
import { EmptyState } from "@/components/admin/empty-state";
import { DataTable } from "@/components/admin/data-table";
import { ApplicationBadge, MembershipBadge, RequestBadge, ResponseBadge, applicationLabel } from "@/components/admin/status-badge";
import { updateApplication } from "../../../actions";
import type { MembershipStatus, RequestStatus, CleanerResponse } from "@/lib/customer";

export const metadata = { title: "Cleaner", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CleanerPage({ params }: { params: Promise<{ id: string }> }) {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const a = (await pool.query("select * from public.cleaner_applications where id = $1", [id])).rows[0];
  if (!a) notFound();
  const customers = (await pool.query(
    `select w.id, w.name, m.status as membership, (x.regular_cleaner_id = $1) as regular from public.customer_assignments x join public.customer_waitlist w on w.id = x.waitlist_id
       left join public.customer_memberships m on m.waitlist_id = w.id where x.regular_cleaner_id = $1 or x.backup_cleaner_id = $1 order by w.name`, [id])).rows as { id: string; name: string; membership: MembershipStatus | null; regular: boolean }[];
  const jobs = (await pool.query(
    `select r.id, to_char(r.requested_date,'YYYY-MM-DD') as date, to_char(r.start_time,'HH24:MI') as time, r.hours::float8 as hours, r.status, r.cleaner_response, w.name
       from public.cleaning_requests r join public.customer_waitlist w on w.id = r.waitlist_id where r.cleaner_id = $1 order by r.requested_date desc limit 10`, [id])).rows as { id: string; date: string; time: string; hours: number; status: RequestStatus; cleaner_response: CleanerResponse | null; name: string }[];
  const here = `/admin/cleaners/${id}`;
  const applied = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Europe/Amsterdam" }).format(a.created_at);

  return (
    <>
      <PageHeader title={a.full_name} breadcrumbs={[{ label: "Cleaners", href: "/admin/cleaners" }, { label: a.full_name }]} badge={<ApplicationBadge status={a.status} />}
        description={<><a className="hover:underline" href={`mailto:${a.email}`}>{a.email}</a> · <a className="hover:underline" href={`tel:${a.phone}`}>{a.phone}</a></>}
        actions={<><Button href={`${here}/view`} icon={Eye}>View as cleaner</Button><Button href={`tel:${a.phone}`} icon={Phone}>Call</Button></>} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          <Section title="Details">
            <DetailList items={[
              { label: "Email", value: a.email }, { label: "Phone", value: a.phone }, { label: "Home address", value: addressLine(a) }, { label: "Area", value: a.area },
              { label: "Availability", value: a.availability ?? "" }, { label: "Experience", value: a.experience ?? "" }, { label: "Applied", value: applied },
            ]} />
          </Section>
          <Section title="Status and internal notes" description="Only approved cleaners can be assigned to customers.">
            <form action={updateApplication} className="grid gap-3">
              <input type="hidden" name="id" value={id} /><input type="hidden" name="returnTo" value={here} />
              <FormField label="Status" className="sm:max-w-xs"><select name="status" defaultValue={a.status} className={inputCls}>{STATUSES.map(s => <option key={s} value={s}>{applicationLabel(s)}</option>)}</select></FormField>
              <FormField label="Internal notes"><textarea name="notes" defaultValue={a.notes ?? ""} rows={4} className={textareaCls} /></FormField>
              <div><Button type="submit" variant="primary">Save</Button></div>
            </form>
          </Section>
        </div>
        <div className="grid content-start gap-6">
          <Section title={`Customers (${customers.length})`} flush tone="sage">
            {customers.length === 0 ? <EmptyState title="No customers yet" description={a.status === "approved" ? "Assign this cleaner from a customer's page." : "Approve this cleaner before assigning customers."} /> : (
              <ul className="divide-y divide-adm-line">{customers.map(c => <li key={c.id}><Link href={`/admin/customers/${c.id}`} className="flex min-h-12 items-center justify-between gap-3 px-5 py-2.5 text-sm hover:bg-adm-hover"><span>{c.name}<span className="block text-xs text-adm-text-2">{c.regular ? "Regular cleaner" : "Backup cleaner"}</span></span><MembershipBadge status={c.membership} /></Link></li>)}</ul>
            )}
          </Section>
        </div>
      </div>

      <Section title="Recent cleanings" description="Latest 10 requests assigned to this cleaner" flush className="mt-6">
        <DataTable caption="Cleanings assigned to this cleaner" rows={jobs} rowKey={j => j.id} rowHref={j => `/admin/requests/${j.id}`}
          empty={<EmptyState title="No cleanings yet" description="Cleanings assigned to this cleaner will appear here." />}
          columns={[
            { key: "date", header: "Date", className: "whitespace-nowrap", cell: j => formatDate(j.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) },
            { key: "time", header: "Time", className: "whitespace-nowrap", cell: j => <span className="tabular-nums">{j.time} <span className="text-adm-text-2">· {formatHours(j.hours)}</span></span> },
            { key: "customer", header: "Customer", cell: j => j.name },
            { key: "answer", header: "Answer", hideBelow: "lg", cell: j => j.cleaner_response ? <ResponseBadge response={j.cleaner_response} /> : null },
            { key: "status", header: "Status", cell: j => <RequestBadge status={j.status} /> },
          ]}
          mobile={j => ({ title: `${formatDate(j.date, { weekday: "short", day: "numeric", month: "short" })} · ${j.time}`, subtitle: j.name, badge: <RequestBadge status={j.status} /> })} />
      </Section>
    </>
  );
}
