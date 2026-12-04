import "server-only";
import { pool } from "@/lib/db";
import { PAGE_SIZE, likePattern, offsetFor, clampPage, type ListParams } from "@/lib/admin-list";
import type { CleanerResponse, MembershipStatus, RequestStatus } from "@/lib/customer";

const OPEN = "('requested','awaiting_payment','confirmed')";
const LIVE = "('requested','confirmed')";

// ───────────────────────────── Requests ─────────────────────────────
export const REQUEST_FILTERS = ["open", "no_cleaner", "cleaner_pending", "cleaner_declined", "awaiting_payment", "completed", "cancelled", "all"] as const;
export const REQUEST_FILTER_LABEL: Record<string, string> = { open: "Open", no_cleaner: "No cleaner", cleaner_pending: "Waiting for cleaner", cleaner_declined: "Declined", awaiting_payment: "Awaiting payment", completed: "Completed", cancelled: "Cancelled", all: "All" };
const requestWhere: Record<string, string> = {
  open: `r.status in ${OPEN}`,
  no_cleaner: `r.cleaner_id is null and r.status in ${OPEN}`,
  cleaner_pending: `r.cleaner_response = 'pending' and r.cleaner_id is not null and r.status in ${LIVE}`,
  cleaner_declined: `r.cleaner_response = 'declined' and r.status in ${LIVE}`,
  awaiting_payment: "r.status = 'awaiting_payment'",
  completed: "r.status = 'completed'",
  cancelled: "r.status = 'cancelled'",
  all: "true",
};
const requestSort: Record<string, string> = {
  date: "r.requested_date {d}, r.start_time {d}", customer: "lower(w.name) {d}", status: "r.status {d}, r.requested_date asc", created: "r.created_at {d}", cleaner: "lower(cl.full_name) {d} nulls last",
};

export type RequestRow = { id: string; date: string; time: string; hours: number; status: RequestStatus; customer_id: string; name: string; cleaner_id: string | null; cleaner_name: string | null; cleaner_response: CleanerResponse | null; membership: MembershipStatus | null };

export async function listRequests(p: ListParams) {
  const vals: unknown[] = []; let where = requestWhere[p.filter] ?? "true";
  if (p.q) { vals.push(likePattern(p.q)); where += ` and (w.name ilike $1 or w.email ilike $1 or coalesce(w.phone,'') ilike $1 or r.id::text ilike $1 or coalesce(cl.full_name,'') ilike $1)`; }
  const from = `from public.cleaning_requests r join public.customer_waitlist w on w.id = r.waitlist_id left join public.customer_memberships m on m.waitlist_id = w.id left join public.cleaner_applications cl on cl.id = r.cleaner_id`;
  const total = (await pool.query(`select count(*)::int as n ${from} where ${where}`, vals)).rows[0].n as number;
  const page = clampPage(p.page, total);
  const order = (requestSort[p.sort] ?? requestSort.date).replaceAll("{d}", p.dir);
  const rows = (await pool.query(
    `select r.id, to_char(r.requested_date,'YYYY-MM-DD') as date, to_char(r.start_time,'HH24:MI') as time, r.hours::float8 as hours, r.status, w.id as customer_id, w.name,
            r.cleaner_id, cl.full_name as cleaner_name, r.cleaner_response, m.status as membership
       ${from} where ${where} order by ${order}, r.id limit ${PAGE_SIZE} offset ${offsetFor(page)}`, vals)).rows as RequestRow[];
  const c = (await pool.query(
    `select count(*) filter (where ${requestWhere.open})::int as open, count(*) filter (where ${requestWhere.no_cleaner})::int as no_cleaner,
            count(*) filter (where ${requestWhere.cleaner_pending})::int as cleaner_pending, count(*) filter (where ${requestWhere.cleaner_declined})::int as cleaner_declined,
            count(*) filter (where r.status = 'awaiting_payment')::int as awaiting_payment, count(*) filter (where r.status = 'completed')::int as completed,
            count(*) filter (where r.status = 'cancelled')::int as cancelled, count(*)::int as all from public.cleaning_requests r`)).rows[0] as Record<string, number>;
  return { rows, total, page, counts: c };
}

// ───────────────────────────── Customers ─────────────────────────────
export const CUSTOMER_FILTERS = ["all", "no_cleaner", "past_due", "pending_payment", "active", "free"] as const;
export const CUSTOMER_FILTER_LABEL: Record<string, string> = { all: "All", no_cleaner: "No cleaner", past_due: "Overdue", pending_payment: "Awaiting payment", active: "Active", free: "Free account" };
const customerWhere: Record<string, string> = {
  all: "true", no_cleaner: "a.id is null", past_due: "m.status = 'past_due'", pending_payment: "m.status = 'pending_payment'", active: "m.status = 'active'", free: "m.status is null or m.status = 'free'",
};
const customerSort: Record<string, string> = { joined: "w.created_at {d}", name: "lower(w.name) {d}", membership: "m.status {d} nulls last, lower(w.name)", postcode: "w.postcode {d} nulls last" };
export type CustomerRow = { id: string; name: string; email: string; phone: string | null; postcode: string | null; city: string | null; created_at: Date; membership: MembershipStatus | null; regular_name: string | null; backup_name: string | null };

export async function listCustomers(p: ListParams) {
  const vals: unknown[] = []; let where = customerWhere[p.filter] ?? "true";
  if (p.q) { vals.push(likePattern(p.q)); where += ` and (w.name ilike $1 or w.email ilike $1 or coalesce(w.phone,'') ilike $1 or coalesce(w.postcode,'') ilike $1 or coalesce(w.street,'') ilike $1)`; }
  const from = `from public.customer_waitlist w left join public.customer_memberships m on m.waitlist_id = w.id left join public.customer_assignments a on a.waitlist_id = w.id
    left join public.cleaner_applications reg on reg.id = a.regular_cleaner_id left join public.cleaner_applications bk on bk.id = a.backup_cleaner_id`;
  const total = (await pool.query(`select count(*)::int as n ${from} where ${where}`, vals)).rows[0].n as number;
  const page = clampPage(p.page, total);
  const order = (customerSort[p.sort] ?? customerSort.joined).replaceAll("{d}", p.dir);
  const rows = (await pool.query(
    `select w.id, w.name, w.email, w.phone, w.postcode, w.city, w.created_at, m.status as membership, reg.full_name as regular_name, bk.full_name as backup_name
       ${from} where ${where} order by ${order}, w.id limit ${PAGE_SIZE} offset ${offsetFor(page)}`, vals)).rows as CustomerRow[];
  const counts = (await pool.query(
    `select count(*)::int as all, count(*) filter (where a.id is null)::int as no_cleaner, count(*) filter (where m.status = 'past_due')::int as past_due,
            count(*) filter (where m.status = 'pending_payment')::int as pending_payment, count(*) filter (where m.status = 'active')::int as active,
            count(*) filter (where m.status is null or m.status = 'free')::int as free
       from public.customer_waitlist w left join public.customer_memberships m on m.waitlist_id = w.id left join public.customer_assignments a on a.waitlist_id = w.id`)).rows[0] as Record<string, number>;
  return { rows, total, page, counts };
}

// ───────────────────────────── Cleaners ─────────────────────────────
export const CLEANER_FILTERS = ["all", "new", "contacted", "interview_scheduled", "documents_requested", "approved", "rejected"] as const;
const cleanerSort: Record<string, string> = { applied: "a.created_at {d}", name: "lower(a.full_name) {d}", status: "a.status {d}, a.created_at desc", area: "lower(a.area) {d}", customers: "customers {d}, lower(a.full_name)" };
export type CleanerRow = { id: string; full_name: string; email: string; phone: string; area: string; status: string; created_at: Date; customers: number };

export async function listCleaners(p: ListParams) {
  const vals: unknown[] = []; let where = p.filter === "all" ? "true" : (vals.push(p.filter), "a.status = $1");
  if (p.q) { vals.push(likePattern(p.q)); where += ` and (a.full_name ilike $${vals.length} or a.email ilike $${vals.length} or a.phone ilike $${vals.length} or a.area ilike $${vals.length})`; }
  const total = (await pool.query(`select count(*)::int as n from public.cleaner_applications a where ${where}`, vals)).rows[0].n as number;
  const page = clampPage(p.page, total);
  const order = (cleanerSort[p.sort] ?? cleanerSort.applied).replaceAll("{d}", p.dir);
  const rows = (await pool.query(
    `select a.id, a.full_name, a.email, a.phone, a.area, a.status, a.created_at,
            (select count(*)::int from public.customer_assignments x where x.regular_cleaner_id = a.id or x.backup_cleaner_id = a.id) as customers
       from public.cleaner_applications a where ${where} order by ${order}, a.id limit ${PAGE_SIZE} offset ${offsetFor(page)}`, vals)).rows as CleanerRow[];
  const counts = Object.fromEntries((await pool.query("select status, count(*)::int as n from public.cleaner_applications group by status")).rows.map(r => [r.status, r.n as number])) as Record<string, number>;
  counts.all = Object.values(counts).reduce((a, b) => a + b, 0);
  return { rows, total, page, counts };
}

// ───────────────────────────── Payments ─────────────────────────────
export const PAYMENT_FILTERS = ["all", "succeeded", "due", "failed"] as const;
export const PAYMENT_FILTER_LABEL: Record<string, string> = { all: "All", succeeded: "Paid", due: "Due", failed: "Failed" };
const paymentSort: Record<string, string> = { date: "p.created_at {d}", amount: "p.amount_cents {d}, p.created_at desc", customer: "lower(w.name) {d}", status: "p.status {d}, p.created_at desc" };
export type PaymentRow = { id: string; created_at: Date; wid: string; name: string; description: string; amount_cents: number; status: string; provider: string | null; card_last4: string | null; failure_reason: string | null; receipt_no: string | null };

export async function listPayments(p: ListParams) {
  const vals: unknown[] = []; let where = p.filter === "all" ? "true" : (vals.push(p.filter), "p.status = $1");
  if (p.q) { vals.push(likePattern(p.q)); where += ` and (w.name ilike $${vals.length} or coalesce(p.receipt_no,'') ilike $${vals.length} or p.description ilike $${vals.length})`; }
  const from = "from public.payments p join public.customer_waitlist w on w.id = p.waitlist_id";
  const total = (await pool.query(`select count(*)::int as n ${from} where ${where}`, vals)).rows[0].n as number;
  const page = clampPage(p.page, total);
  const order = (paymentSort[p.sort] ?? paymentSort.date).replaceAll("{d}", p.dir);
  const rows = (await pool.query(
    `select p.id, p.created_at, w.id as wid, w.name, p.description, p.amount_cents, p.status, p.provider, p.card_last4, p.failure_reason, p.receipt_no
       ${from} where ${where} order by ${order}, p.id limit ${PAGE_SIZE} offset ${offsetFor(page)}`, vals)).rows as PaymentRow[];
  const t = (await pool.query(
    `select coalesce(sum(amount_cents) filter (where status='succeeded'),0)::int as paid, coalesce(sum(amount_cents) filter (where status='due'),0)::int as due,
            count(*) filter (where status='failed')::int as failed, count(*)::int as all,
            count(*) filter (where status='succeeded')::int as succeeded, count(*) filter (where status='due')::int as due_n from public.payments`)).rows[0];
  return { rows, total, page, totals: t as { paid: number; due: number; failed: number }, counts: { all: t.all, succeeded: t.succeeded, due: t.due_n, failed: t.failed } as Record<string, number> };
}

// ───────────────────────────── Overview ─────────────────────────────
export async function overview() {
  const k = (await pool.query(`select
      (select count(*) from public.cleaning_requests where status in ${OPEN})::int as open_requests,
      (select count(*) from public.customer_waitlist)::int as customers,
      (select count(*) from public.cleaner_applications where status = 'approved')::int as cleaners,
      (select coalesce(sum(amount_cents),0) from public.payments where status = 'succeeded' and created_at >= date_trunc('month', now() at time zone 'Europe/Amsterdam') at time zone 'Europe/Amsterdam')::int as collected,
      (select coalesce(sum(amount_cents),0) from public.payments where status = 'succeeded'
          and created_at >= date_trunc('month', now() at time zone 'Europe/Amsterdam') at time zone 'Europe/Amsterdam' - interval '1 month'
          and created_at <  date_trunc('month', now() at time zone 'Europe/Amsterdam') at time zone 'Europe/Amsterdam')::int as collected_prev`)).rows[0];
  const n = (await pool.query(`select
      (select count(*) from public.cleaning_requests where cleaner_id is null and status in ${OPEN} and requested_date >= current_date)::int as no_cleaner,
      (select count(*) from public.cleaning_requests where cleaner_response = 'declined' and status in ${LIVE} and requested_date >= current_date)::int as declined,
      (select count(*) from public.cleaning_requests where cleaner_response = 'pending' and cleaner_id is not null and status in ${LIVE} and requested_date >= current_date)::int as unanswered,
      (select count(*) from public.cleaning_requests where status = 'awaiting_payment' and requested_date >= current_date)::int as unpaid,
      (select count(*) from public.customer_memberships where status = 'past_due')::int as past_due,
      (select count(*) from public.payments where status = 'failed' and created_at > now() - interval '14 days')::int as failed,
      (select count(*) from public.cleaner_applications where status = 'new')::int as new_apps`)).rows[0] as Record<string, number>;
  const upcoming = (await pool.query(
    `select r.id, to_char(r.requested_date,'YYYY-MM-DD') as date, to_char(r.start_time,'HH24:MI') as time, r.hours::float8 as hours, r.status, w.name, w.id as customer_id, cl.full_name as cleaner_name, r.cleaner_response,
            (r.requested_date = current_date) as today
       from public.cleaning_requests r join public.customer_waitlist w on w.id = r.waitlist_id left join public.cleaner_applications cl on cl.id = r.cleaner_id
      where r.status in ${OPEN} and r.requested_date between current_date and current_date + 7 order by r.requested_date, r.start_time limit 30`)).rows as { id: string; date: string; time: string; hours: number; status: RequestStatus; name: string; customer_id: string; cleaner_name: string | null; cleaner_response: CleanerResponse | null; today: boolean }[];
  const activity = (await pool.query(
    `select * from (
       select w.created_at as at, 'customer' as kind, w.name as who, null::text as detail, '/admin/customers/' || w.id as href from public.customer_waitlist w
       union all select r.created_at, 'request', w.name, to_char(r.requested_date,'DD Mon'), '/admin/requests/' || r.id from public.cleaning_requests r join public.customer_waitlist w on w.id = r.waitlist_id
       union all select r.updated_at, 'completed', w.name, to_char(r.requested_date,'DD Mon'), '/admin/requests/' || r.id from public.cleaning_requests r join public.customer_waitlist w on w.id = r.waitlist_id where r.status = 'completed'
       union all select c.created_at, 'application', c.full_name, null, '/admin/cleaners/' || c.id from public.cleaner_applications c
       union all select p.created_at, 'payment', w.name, (p.amount_cents / 100.0)::text, '/admin/customers/' || w.id from public.payments p join public.customer_waitlist w on w.id = p.waitlist_id where p.status = 'succeeded'
     ) a order by at desc limit 10`)).rows as { at: Date; kind: string; who: string; detail: string | null; href: string }[];
  return { k, n, upcoming, activity };
}
