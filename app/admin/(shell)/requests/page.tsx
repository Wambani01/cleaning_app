import { CalendarCheck } from "lucide-react";
import { requirePortal } from "@/lib/admin";
import { WrongPortal } from "@/components/wrong-portal";
import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/admin/card";
import { DataTable } from "@/components/admin/data-table";
import { FilterChips, Pagination, SearchInput } from "@/components/admin/list-controls";
import { EmptyState } from "@/components/admin/empty-state";
import { Button } from "@/components/admin/button";
import { MembershipBadge, RequestBadge, ResponseBadge, StatusBadge } from "@/components/admin/status-badge";
import { REQUEST_FILTERS, REQUEST_FILTER_LABEL, listRequests } from "@/lib/admin-queries";
import { listHref, parseList, type ListConfig } from "@/lib/admin-list";
import { formatDate, formatHours } from "@/lib/scheduling";

export const metadata = { title: "Requests", robots: { index: false } };
export const dynamic = "force-dynamic";

const cfg: ListConfig = { sorts: ["date", "customer", "status", "cleaner", "created"], sort: "date", dir: "asc", filters: [...REQUEST_FILTERS], filter: "open" };
const BASE = "/admin/requests";

export default async function RequestsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  const sp = await searchParams;
  // "Open" shows what is coming up first; every other view shows the newest first.
  const c: ListConfig = { ...cfg, dir: !sp.filter || sp.filter === "open" ? "asc" : "desc" };
  const p = parseList(sp, c);
  const { rows, total, page, counts } = await listRequests(p);
  const href = (over: Partial<typeof p>) => listHref(BASE, p, c, over);
  const filtered = p.filter !== "open" || !!p.q;

  return (
    <>
      <PageHeader title="Requests" description="Every cleaning customers have asked for. Open one to assign a cleaner, record a payment or update the status." />
      <Card padded={false}>
        <div className="grid gap-3 rounded-t-xl border-b border-adm-line bg-adm-surface-2 p-4">
          <SearchInput action={BASE} q={p.q} placeholder="Search customer, email or cleaner" keep={p.filter !== "open" ? { filter: p.filter } : {}} />
          <FilterChips active={p.filter} filtered={filtered} clearHref={BASE}
            chips={REQUEST_FILTERS.map(f => ({ value: f, label: REQUEST_FILTER_LABEL[f], count: counts[f], href: href({ filter: f, page: 1 }) }))} />
        </div>
        <DataTable caption="Cleaning requests" rows={rows} rowKey={r => r.id} rowHref={r => `/admin/requests/${r.id}`} sort={p.sort} dir={p.dir}
          sortHref={s => href({ sort: s, dir: p.sort === s && p.dir === "asc" ? "desc" : "asc", page: 1 })}
          empty={p.q || p.filter !== "all" ? <EmptyState icon={CalendarCheck} title="No requests match these filters" description="Try adjusting your search or clearing the filters." action={<Button href={BASE} size="sm">Clear filters</Button>} /> : <EmptyState icon={CalendarCheck} title="No requests yet" description="Cleaning requests will appear here when customers make them." />}
          columns={[
            { key: "date", header: "Date", sort: "date", className: "whitespace-nowrap", cell: r => formatDate(r.date, { weekday: "short", day: "numeric", month: "short" }) },
            { key: "time", header: "Time", className: "whitespace-nowrap", cell: r => <span className="tabular-nums">{r.time} <span className="text-adm-text-2">· {formatHours(r.hours)}</span></span> },
            { key: "customer", header: "Customer", sort: "customer", cell: r => r.name },
            { key: "cleaner", header: "Cleaner", sort: "cleaner", hideBelow: "lg", cell: r => r.cleaner_name ? <span className="flex flex-wrap items-center gap-2">{r.cleaner_name}{r.cleaner_response && r.cleaner_response !== "accepted" && r.status !== "completed" && r.status !== "cancelled" && <ResponseBadge response={r.cleaner_response} />}</span> : r.status === "completed" || r.status === "cancelled" ? <span className="text-adm-text-2">None</span> : <StatusBadge tone="amber">No cleaner</StatusBadge> },
            { key: "membership", header: "Membership", hideBelow: "xl", cell: r => <MembershipBadge status={r.membership} /> },
            { key: "status", header: "Status", sort: "status", cell: r => <RequestBadge status={r.status} /> },
          ]}
          mobile={r => ({ title: `${formatDate(r.date, { weekday: "short", day: "numeric", month: "short" })} · ${r.time}`, subtitle: r.name, badge: <RequestBadge status={r.status} />, meta: r.cleaner_name ? `Cleaner: ${r.cleaner_name}` : r.status === "completed" || r.status === "cancelled" ? undefined : "No cleaner yet" })} />
        <Pagination page={page} total={total} hrefFor={n => href({ page: n })} />
      </Card>
    </>
  );
}
