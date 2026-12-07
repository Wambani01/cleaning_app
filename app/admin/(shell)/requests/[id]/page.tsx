import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Eye, Phone, UserRoundCog } from "lucide-react";
import { requirePortal } from "@/lib/admin";
import { WrongPortal } from "@/components/wrong-portal";
import { pool } from "@/lib/db";
import { candidatesFor } from "@/lib/matching";
import { REQUEST_JOINS, REQUEST_SELECT, type AdminRequest } from "@/components/admin-requests";
import { addressLine } from "@/components/request-list";
import { summarise } from "@/lib/request-details";
import { formatDate, formatHours } from "@/lib/scheduling";
import { requestLabel } from "@/lib/customer";
import { PageHeader } from "@/components/admin/page-header";
import { DetailList, Section } from "@/components/admin/card";
import { Button } from "@/components/admin/button";
import { ConfirmForm, SlideOver } from "@/components/admin/dialog";
import { CandidateList } from "@/components/admin/candidate-list";
import { MembershipBadge, RequestBadge, ResponseBadge, StatusBadge } from "@/components/admin/status-badge";
import { activateMembership, assignRequestCleaner, setCleanerResponse, updateRequest } from "../../../actions";

export const metadata = { title: "Request", robots: { index: false } };
export const dynamic = "force-dynamic";
const STATUSES = ["requested", "awaiting_payment", "confirmed", "completed", "cancelled"] as const;
const field = "w-full rounded-lg border border-adm-line-strong bg-white px-3 text-sm shadow-adm";

export default async function RequestPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ panel?: string }> }) {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  const { id } = await params; const { panel } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const r = (await pool.query(`select ${REQUEST_SELECT}, r.created_at ${REQUEST_JOINS} where r.id = $1`, [id])).rows[0] as (AdminRequest & { created_at: Date }) | undefined;
  if (!r) notFound();

  const here = `/admin/requests/${id}`;
  const open = r.status !== "completed" && r.status !== "cancelled";
  const mem = r.membership_status ?? "free";
  const ref = `#${id.slice(0, 8).toUpperCase()}`;
  const dateLong = formatDate(r.requested_date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const asg = (await pool.query("select regular_cleaner_id, backup_cleaner_id from public.customer_assignments where waitlist_id = $1", [r.customer_id])).rows[0] as { regular_cleaner_id: string; backup_cleaner_id: string | null } | undefined;
  const backup = asg?.backup_cleaner_id ? (await pool.query("select id, full_name from public.cleaner_applications where id = $1 and status = 'approved'", [asg.backup_cleaner_id])).rows[0] as { id: string; full_name: string } | undefined : undefined;
  const showPanel = panel === "reassign" && open;
  const candidates = showPanel ? await candidatesFor(r.r_postcode ?? r.postcode) : [];
  const hidden = (status: string) => ({ id, status, adminNotes: r.admin_notes ?? "", returnTo: here });

  return (
    <>
      <PageHeader title={`Cleaning for ${r.name}`} breadcrumbs={[{ label: "Requests", href: "/admin/requests" }, { label: `${r.name} · ${formatDate(r.requested_date, { day: "numeric", month: "short" })}` }]}
        badge={<RequestBadge status={r.status} />} description={`${dateLong} at ${r.start_time}, ${formatHours(r.hours)}`} meta={<>Reference <span className="font-mono">{ref}</span> · requested {new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Europe/Amsterdam" }).format(r.created_at)}</>}
        actions={open && (
          <>
            {r.status !== "confirmed" && <ConfirmForm action={updateRequest} fields={hidden("confirmed")} trigger={<><Check size={16} aria-hidden="true" />Confirm booking</>} triggerVariant="primary" triggerSize="md" title="Confirm this booking?" confirmLabel="Confirm booking"
              body={<>The booking for <b>{r.name}</b> on {dateLong} will be confirmed. This only works when the customer has paid and the cleaner has accepted.</>} />}
            {r.status === "confirmed" && <ConfirmForm action={updateRequest} fields={hidden("completed")} trigger={<><Check size={16} aria-hidden="true" />Complete cleaning</>} triggerVariant="primary" triggerSize="md" title="Mark this cleaning as completed?" confirmLabel="Complete cleaning"
              body={<>The cleaning for <b>{r.name}</b> on {dateLong} will be marked as completed, and the customer is charged {formatHours(r.hours)} × €15 (test mode).</>} />}
            <ConfirmForm action={updateRequest} fields={hidden("cancelled")} trigger="Cancel request" triggerVariant="secondary" triggerSize="md" tone="danger" title="Cancel this request?" confirmLabel="Cancel request"
              body={<>The cleaning for <b>{r.name}</b> on {dateLong} will be cancelled. The customer can make a new request afterwards.</>} />
          </>
        )} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          <Section title="Cleaning details">
            <DetailList items={[
              { label: "Date", value: dateLong }, { label: "Time", value: `${r.start_time}, ${formatHours(r.hours)}` },
              { label: "Cleaning at", value: addressLine({ street: r.r_street, house_number: r.r_house_number, house_number_addition: r.r_house_number_addition, postcode: r.r_postcode, city: r.r_city }) || "Same as the customer's address" },
              { label: "Job", value: r.property_type || r.tasks.length ? summarise(r) : "" },
              { label: "Pets", value: r.has_pets === null ? "" : r.has_pets ? "Pets at home" : "No pets" },
              { label: "Cleaning supplies", value: r.supplies_at_home === null ? "" : r.supplies_at_home ? "At home" : "Not at home" },
              { label: "Customer note", value: r.notes ?? "" },
              { label: "Created by", value: r.created_by && r.created_by !== "customer" ? `Admin (${r.created_by})` : "Customer" },
            ]} />
          </Section>

          <Section title="Customer" tone="ivory" action={<Button href={`/admin/customers/${r.customer_id}`} size="sm">Open customer</Button>}>
            <DetailList items={[
              { label: "Name", value: r.name },
              { label: "Email", value: <a className="text-primary-deep hover:underline" href={`mailto:${r.email}`}>{r.email}</a> },
              { label: "Phone", value: r.phone ? <a className="text-primary-deep hover:underline" href={`tel:${r.phone}`}>{r.phone}</a> : "" },
              { label: "Home address", value: addressLine(r) },
              { label: "Regular cleaner", value: r.regular_name ?? "" },
              { label: "Membership", value: <MembershipBadge status={mem} /> },
            ]} />
          </Section>

          <Section title="Status and internal notes" description="Notes are only visible to admins.">
            <form action={updateRequest} className="grid gap-3">
              <input type="hidden" name="id" value={id} /><input type="hidden" name="returnTo" value={here} />
              <label className="grid gap-1 text-[13px] font-medium sm:max-w-xs">Status
                <select name="status" defaultValue={r.status} className={`${field} h-10`}>{STATUSES.map(s => <option key={s} value={s}>{requestLabel[s]}</option>)}</select>
              </label>
              <label className="grid gap-1 text-[13px] font-medium">Internal notes
                <textarea name="adminNotes" defaultValue={r.admin_notes ?? ""} rows={3} className={`${field} py-2`} />
              </label>
              <div><Button type="submit" variant="primary">Save</Button></div>
            </form>
          </Section>
        </div>

        <div className="grid content-start gap-6">
          <Section title="Cleaner" tone="sage" action={open && <Button href={`${here}?panel=reassign`} size="sm" icon={UserRoundCog}>{r.cleaner_id ? "Reassign" : "Assign"}</Button>}>
            {r.cleaner_id && r.cleaner_response ? (
              <div className="grid gap-3">
                <div><Link href={`/admin/cleaners/${r.cleaner_id}`} className="font-semibold text-primary-deep hover:underline">{r.cleaner_name}</Link><div className="mt-1.5"><ResponseBadge response={r.cleaner_response} /></div></div>
                {r.cleaner_response === "declined" && <p className="rounded-lg bg-tone-red-bg px-3 py-2 text-[13px] text-tone-red-fg">Declined{r.decline_reason ? `: ${r.decline_reason}` : "."} Choose another cleaner with Reassign{backup && backup.id !== r.cleaner_id ? `, or offer it to the customer's backup, ${backup.full_name}` : ""}.</p>}
                {open && r.cleaner_response === "declined" && backup && backup.id !== r.cleaner_id && (
                  <ConfirmForm action={assignRequestCleaner} fields={{ id, cleanerId: backup.id, returnTo: here }} trigger={`Offer to backup (${backup.full_name.split(" ")[0]})`} triggerVariant="primary" title={`Offer this cleaning to ${backup.full_name}?`} confirmLabel="Offer to backup"
                    body={<>{backup.full_name}, the customer&apos;s backup cleaner, will be asked to accept the cleaning on {dateLong} at {r.start_time}.</>} />
                )}
                <div className="flex flex-wrap gap-2">
                  {r.cleaner_phone && <Button href={`tel:${r.cleaner_phone}`} size="sm" icon={Phone}>Call cleaner</Button>}
                  <Button href={`/admin/cleaners/${r.cleaner_id}/view`} size="sm" icon={Eye}>View as cleaner</Button>
                </div>
                {open && r.cleaner_response === "pending" && (
                  <div className="grid gap-2 border-t border-adm-line pt-3">
                    <p className="text-[13px] text-adm-text-2">Spoke to the cleaner by phone?</p>
                    <div className="flex flex-wrap gap-2">
                      <ConfirmForm action={setCleanerResponse} fields={{ id, answer: "accept", returnTo: here }} trigger="Cleaner agreed" title="Record that the cleaner agreed?" confirmLabel="Record agreement" body={<>You are recording that <b>{r.cleaner_name}</b> accepted this cleaning by phone.</>} />
                      <ConfirmForm action={setCleanerResponse} fields={{ id, answer: "decline", returnTo: here }} trigger="Cleaner declined" tone="danger" title="Record that the cleaner declined?" confirmLabel="Record decline" body={<>You are recording that <b>{r.cleaner_name}</b> declined this cleaning by phone. You can then reassign it.</>} />
                    </div>
                  </div>
                )}
              </div>
            ) : <div className="grid gap-2"><StatusBadge tone="amber">No cleaner yet</StatusBadge><p className="text-[13px] text-adm-text-2">{open ? "Choose an approved cleaner. They are asked to accept this cleaning." : "This request is closed."}</p></div>}
          </Section>

          <Section title="Payment" tone="ivory">
            <div className="grid gap-3">
              <div><MembershipBadge status={mem} /></div>
              {mem !== "active" && open ? (
                <>
                  <p className="text-[13px] text-adm-text-2">The first payment of €15 has not been received. Customers pay with a test card on their Payments screen. Use this to record a payment taken outside the app.</p>
                  <ConfirmForm action={activateMembership} fields={{ waitlistId: r.customer_id, returnTo: here }} trigger="Record payment received" triggerVariant="primary" title="Record the €15 membership payment?" confirmLabel="Record €15 payment"
                    body={<>This records <b>€15</b> received from <b>{r.name}</b> and activates their membership. The next payment is due 30 days from today. Requests waiting for payment are released.</>} />
                </>
              ) : <p className="text-[13px] text-adm-text-2">Membership payments are up to date.</p>}
              <p className="text-xs text-adm-text-2"><b>Test mode:</b> payments use a fake provider. No real money moves.</p>
              <Link className="text-[13px] font-semibold text-primary-deep hover:underline" href={`/admin/customers/${r.customer_id}/view/pay`}>See the customer&apos;s payments</Link>
            </div>
          </Section>
        </div>
      </div>

      {showPanel && (
        <SlideOver title={r.cleaner_id ? "Reassign the cleaner" : "Assign a cleaner"} description={`${r.name} · ${dateLong}. Closest postcode area first.`} closeHref={here}>
          <CandidateList candidates={candidates}
            tags={c => <>{asg?.backup_cleaner_id === c.id && <StatusBadge tone="blue">Customer&apos;s backup</StatusBadge>}{asg?.regular_cleaner_id === c.id && <StatusBadge tone="blue">Customer&apos;s regular</StatusBadge>}{r.cleaner_id === c.id && <StatusBadge tone="green">Assigned now</StatusBadge>}</>}
            actions={c => r.cleaner_id === c.id ? <span className="text-[13px] text-adm-text-2">Already assigned to this cleaning.</span> : (
              <ConfirmForm action={assignRequestCleaner} fields={{ id, cleanerId: c.id, returnTo: here }} trigger={r.cleaner_id ? "Reassign to this cleaner" : "Assign this cleaner"} triggerVariant="primary"
                title={`${r.cleaner_id ? "Reassign to" : "Assign"} ${c.full_name}?`} confirmLabel={r.cleaner_id ? "Reassign" : "Assign cleaner"}
                body={<>{c.full_name} will be asked to accept the cleaning on {dateLong} at {r.start_time}. A confirmed cleaning goes back to waiting until they accept.</>}>
                {asg?.regular_cleaner_id !== c.id && <label className="flex items-start gap-2 text-sm text-ink"><input type="checkbox" name="makeRegular" className="mt-0.5 accent-primary-deep" />Also make them the regular cleaner for future requests</label>}
              </ConfirmForm>
            )} />
        </SlideOver>
      )}
    </>
  );
}
