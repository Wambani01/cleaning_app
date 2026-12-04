import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock, Banknote, CalendarCheck, CheckCircle2, Sparkles, UserPlus, Users, CreditCard, ClipboardList } from "lucide-react";
import { requirePortal } from "@/lib/admin";
import { WrongPortal } from "@/components/wrong-portal";
import { overview } from "@/lib/admin-queries";
import { euro } from "@/lib/fake-payments";
import { formatDate, formatHours } from "@/lib/scheduling";
import { PageHeader } from "@/components/admin/page-header";
import { KpiTile } from "@/components/admin/kpi-tile";
import { Section } from "@/components/admin/card";
import { Button } from "@/components/admin/button";
import { EmptyState } from "@/components/admin/empty-state";
import { DataTable } from "@/components/admin/data-table";
import { RequestBadge, ResponseBadge, StatusBadge, type Tone } from "@/components/admin/status-badge";

export const metadata = { title: "Overview", robots: { index: false } };
export const dynamic = "force-dynamic";

type SP = { tab?: string; status?: string; rstatus?: string; msg?: string };

/** Old bookmarks and links used /admin?tab=…. Send them to the matching page. */
function legacyRedirect(sp: SP): never | void {
  const msg = sp.msg ? `msg=${encodeURIComponent(sp.msg)}` : "";
  const join = (base: string, q: string[]) => redirect(`${base}${[...q, msg].filter(Boolean).length ? "?" + [...q, msg].filter(Boolean).join("&") : ""}`);
  const known = ["cleaner_declined", "cleaner_pending", "no_cleaner", "awaiting_payment", "completed", "cancelled", "all"];
  if (sp.tab === "requests") join("/admin/requests", sp.rstatus && known.includes(sp.rstatus) ? [`filter=${sp.rstatus}`] : []);
  if (sp.tab === "applications") join("/admin/cleaners", sp.status && sp.status !== "all" ? [`filter=${encodeURIComponent(sp.status)}`] : []);
  if (sp.tab === "waitlist") join("/admin/customers", []);
  if (sp.tab === "payments") join("/admin/payments", []);
}

const prio: Record<"high" | "medium" | "low", { label: string; tone: Tone }> = { high: { label: "High", tone: "red" }, medium: { label: "Medium", tone: "amber" }, low: { label: "Low", tone: "grey" } };

export default async function Overview({ searchParams }: { searchParams: Promise<SP> }) {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  legacyRedirect(await searchParams);

  const { k, n, upcoming, activity } = await overview();
  const tasks = [
    { n: n.no_cleaner, text: "upcoming requests have no cleaner", p: "high", action: "Assign a cleaner", href: "/admin/requests?filter=no_cleaner" },
    { n: n.declined, text: "requests were declined by the cleaner", p: "high", action: "Reassign", href: "/admin/requests?filter=cleaner_declined" },
    { n: n.past_due, text: "memberships are overdue", p: "high", action: "View customers", href: "/admin/customers?filter=past_due" },
    { n: n.failed, text: "payments failed in the last 14 days", p: "high", action: "View payments", href: "/admin/payments?filter=failed" },
    { n: n.unanswered, text: "requests are waiting for the cleaner to answer", p: "medium", action: "Follow up", href: "/admin/requests?filter=cleaner_pending" },
    { n: n.unpaid, text: "requests are waiting for the first payment", p: "medium", action: "See who has not paid", href: "/admin/requests?filter=awaiting_payment" },
    { n: n.new_apps, text: "new cleaner applications are awaiting review", p: "low", action: "Review applications", href: "/admin/cleaners?filter=new" },
  ].filter(t => t.n > 0) as { n: number; text: string; p: "high" | "medium" | "low"; action: string; href: string }[];

  const fmtAt = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" }).format(d);
  const act: Record<string, { icon: typeof Users; text: (a: { who: string; detail: string | null }) => string }> = {
    customer: { icon: UserPlus, text: a => `${a.who} created a customer account` },
    request: { icon: CalendarCheck, text: a => `${a.who} requested a cleaning for ${a.detail}` },
    completed: { icon: CheckCircle2, text: a => `Cleaning for ${a.who} on ${a.detail} was completed` },
    application: { icon: Sparkles, text: a => `${a.who} applied to be a cleaner` },
    payment: { icon: CreditCard, text: a => `${a.who} paid ${euro(Math.round(Number(a.detail) * 100))}` },
  };

  return (
    <>
      <PageHeader title="Overview" description="What is happening, what needs you, and what is coming up this week." actions={<><Button href="/admin/cleaners/new" icon={UserPlus} variant="secondary">Add a cleaner</Button></>} />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiTile label="Open requests" value={k.open_requests} icon={CalendarCheck} href="/admin/requests" tone="sage" />
        <KpiTile label="Customers" value={k.customers} icon={Users} href="/admin/customers" tone="ivory" />
        <KpiTile label="Approved cleaners" value={k.cleaners} icon={Sparkles} href="/admin/cleaners?filter=approved" tone="green" />
        <KpiTile label="Collected this month" value={euro(k.collected)} icon={Banknote} href="/admin/payments" tone="butter" hint={k.collected_prev > 0 ? `${euro(k.collected_prev)} last month · test mode` : "Test mode"} />
      </div>

      <Section title="Needs attention" description={tasks.length ? `${tasks.length} thing${tasks.length === 1 ? "" : "s"} waiting for you` : undefined} flush tone="yellow" className="mb-6">
        {tasks.length === 0 ? <EmptyState icon={CheckCircle2} title="All clear" description="Nothing is waiting for you right now." /> : (
          <ul className="divide-y divide-adm-line">
            {tasks.map(t => (
              <li key={t.text} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-adm-yellow text-tone-amber-fg"><Clock size={16} aria-hidden="true" /></span>
                <span className="min-w-9 shrink-0 rounded-full bg-white/80 px-2 py-0.5 text-center text-sm font-bold tabular-nums text-tone-amber-fg ring-1 ring-adm-yellow-line">{t.n}</span>
                <p className="min-w-0 flex-1 basis-56 text-sm text-ink">{t.text}</p>
                <StatusBadge tone={prio[t.p].tone}>{prio[t.p].label}</StatusBadge>
                <Button href={t.href} size="sm" variant="secondary">{t.action}</Button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <div className="grid gap-6 2xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Section title="Today and the next 7 days" description={upcoming.length > 12 ? `Showing 12 of ${upcoming.length} upcoming cleanings` : "Cleanings that are not yet completed or cancelled"} flush
          action={<Link href="/admin/requests" className="text-[13px] font-semibold text-primary-deep hover:underline">All requests</Link>}>
          <DataTable caption="Upcoming cleanings" rows={upcoming.slice(0, 12)} rowKey={r => r.id} rowHref={r => `/admin/requests/${r.id}`} empty={<EmptyState icon={CalendarCheck} title="No cleanings in the next 7 days" description="Requests that customers make will show up here." action={<Button href="/admin/requests?filter=all" size="sm">See all requests</Button>} />}
            columns={[
              { key: "date", header: "Date", className: "whitespace-nowrap", cell: r => <>{r.today ? <b>Today</b> : formatDate(r.date, { weekday: "short", day: "numeric", month: "short" })}</> },
              { key: "time", header: "Time", className: "whitespace-nowrap", cell: r => <span className="tabular-nums">{r.time} <span className="text-adm-text-2">· {formatHours(r.hours)}</span></span> },
              { key: "customer", header: "Customer", cell: r => r.name },
              { key: "cleaner", header: "Cleaner", hideBelow: "lg", cell: r => r.cleaner_name ? <span className="flex items-center gap-2">{r.cleaner_name}{r.cleaner_response && r.cleaner_response !== "accepted" && <ResponseBadge response={r.cleaner_response} />}</span> : <StatusBadge tone="amber">No cleaner</StatusBadge> },
              { key: "status", header: "Status", cell: r => <RequestBadge status={r.status} /> },
            ]}
            mobile={r => ({ title: `${r.today ? "Today" : formatDate(r.date, { weekday: "short", day: "numeric", month: "short" })} · ${r.time}`, subtitle: `${r.name} · ${r.cleaner_name ?? "No cleaner yet"}`, badge: <RequestBadge status={r.status} /> })} />
        </Section>

        <Section title="Recent activity" description="Latest 10 events" flush tone="ivory">
          {activity.length === 0 ? <EmptyState icon={ClipboardList} title="No activity yet" description="New customers, requests and payments will appear here." /> : (
            <ol className="divide-y divide-adm-line">
              {activity.map((a, i) => {
                const m = act[a.kind]; const Icon = m.icon;
                return (
                  <li key={i}>
                    <Link href={a.href} className="flex min-h-12 items-start gap-3 px-5 py-2.5 hover:bg-adm-hover">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-adm-sage text-primary-deep"><Icon size={14} aria-hidden="true" /></span>
                      <span className="min-w-0"><span className="block text-sm text-ink">{m.text(a)}</span><span className="block text-xs text-adm-text-2">{fmtAt(a.at)}</span></span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </Section>
      </div>
    </>
  );
}
