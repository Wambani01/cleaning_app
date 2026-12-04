import { Sparkles, UserPlus } from "lucide-react";
import { requirePortal } from "@/lib/admin";
import { WrongPortal } from "@/components/wrong-portal";
import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/admin/card";
import { DataTable } from "@/components/admin/data-table";
import { FilterChips, Pagination, SearchInput } from "@/components/admin/list-controls";
import { EmptyState } from "@/components/admin/empty-state";
import { Button } from "@/components/admin/button";
import { ApplicationBadge, applicationLabel } from "@/components/admin/status-badge";
import { CLEANER_FILTERS, listCleaners } from "@/lib/admin-queries";
import { listHref, parseList, type ListConfig } from "@/lib/admin-list";

export const metadata = { title: "Cleaners", robots: { index: false } };
export const dynamic = "force-dynamic";

const cfg: ListConfig = { sorts: ["applied", "name", "status", "area", "customers"], sort: "applied", dir: "desc", filters: [...CLEANER_FILTERS], filter: "all" };
const BASE = "/admin/cleaners";
const fmt = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Amsterdam" }).format(d);

export default async function CleanersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  const p = parseList(await searchParams, cfg);
  const { rows, total, page, counts } = await listCleaners(p);
  const href = (over: Partial<typeof p>) => listHref(BASE, p, cfg, over);
  const filtered = p.filter !== "all" || !!p.q;

  return (
    <>
      <PageHeader title="Cleaners" description="Applications and approved cleaners. Only approved cleaners can be assigned to customers." actions={<Button href="/admin/cleaners/new" variant="primary" icon={UserPlus}>Add a cleaner</Button>} />
      <Card padded={false}>
        <div className="grid gap-3 rounded-t-xl border-b border-adm-line bg-adm-surface-2 p-4">
          <SearchInput action={BASE} q={p.q} placeholder="Search name, email, phone or area" keep={p.filter !== "all" ? { filter: p.filter } : {}} />
          <FilterChips active={p.filter} filtered={filtered} clearHref={BASE} chips={CLEANER_FILTERS.map(f => ({ value: f, label: f === "all" ? "All" : applicationLabel(f), count: counts[f] ?? 0, href: href({ filter: f, page: 1 }) }))} />
        </div>
        <DataTable caption="Cleaners and applications" rows={rows} rowKey={r => r.id} rowHref={r => `/admin/cleaners/${r.id}`} sort={p.sort} dir={p.dir}
          sortHref={s => href({ sort: s, dir: p.sort === s && p.dir === "asc" ? "desc" : "asc", page: 1 })}
          empty={filtered ? <EmptyState icon={Sparkles} title="No cleaners match these filters" description="Try adjusting your search or clearing the filters." action={<Button href={BASE} size="sm">Clear filters</Button>} /> : <EmptyState icon={Sparkles} title="No cleaners yet" description="Applications from the website will appear here, or you can add a cleaner yourself." action={<Button href="/admin/cleaners/new" size="sm" variant="primary" icon={UserPlus}>Add a cleaner</Button>} />}
          columns={[
            { key: "name", header: "Cleaner", sort: "name", cell: r => <span>{r.full_name}<span className="block text-xs font-normal text-adm-text-2">{r.email}</span></span> },
            { key: "phone", header: "Phone", hideBelow: "lg", cell: r => <span className="whitespace-nowrap">{r.phone}</span> },
            { key: "area", header: "Area", sort: "area", cell: r => r.area },
            { key: "status", header: "Status", sort: "status", cell: r => <ApplicationBadge status={r.status} /> },
            { key: "customers", header: "Customers", sort: "customers", className: "tabular-nums", cell: r => r.status === "approved" ? r.customers : <span className="text-adm-text-2">-</span> },
            { key: "applied", header: "Applied", sort: "applied", hideBelow: "lg", cell: r => <span className="whitespace-nowrap text-adm-text-2">{fmt(r.created_at)}</span> },
          ]}
          mobile={r => ({ title: r.full_name, subtitle: `${r.area} · ${r.phone}`, badge: <ApplicationBadge status={r.status} />, meta: `Applied ${fmt(r.created_at)}${r.status === "approved" ? ` · ${r.customers} customer${r.customers === 1 ? "" : "s"}` : ""}` })} />
        <Pagination page={page} total={total} hrefFor={n => href({ page: n })} />
      </Card>
    </>
  );
}
