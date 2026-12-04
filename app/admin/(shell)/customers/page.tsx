import { Users } from "lucide-react";
import { requirePortal } from "@/lib/admin";
import { WrongPortal } from "@/components/wrong-portal";
import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/admin/card";
import { DataTable } from "@/components/admin/data-table";
import { FilterChips, Pagination, SearchInput } from "@/components/admin/list-controls";
import { EmptyState } from "@/components/admin/empty-state";
import { Button } from "@/components/admin/button";
import { MembershipBadge, StatusBadge } from "@/components/admin/status-badge";
import { CUSTOMER_FILTERS, CUSTOMER_FILTER_LABEL, listCustomers } from "@/lib/admin-queries";
import { listHref, parseList, type ListConfig } from "@/lib/admin-list";

export const metadata = { title: "Customers", robots: { index: false } };
export const dynamic = "force-dynamic";

const cfg: ListConfig = { sorts: ["joined", "name", "membership", "postcode"], sort: "joined", dir: "desc", filters: [...CUSTOMER_FILTERS], filter: "all" };
const BASE = "/admin/customers";
const joined = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Amsterdam" }).format(d);

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  const p = parseList(await searchParams, cfg);
  const { rows, total, page, counts } = await listCustomers(p);
  const href = (over: Partial<typeof p>) => listHref(BASE, p, cfg, over);
  const filtered = p.filter !== "all" || !!p.q;

  return (
    <>
      <PageHeader title="Customers" description="Everyone with an account, their membership and which cleaner looks after their home." />
      <Card padded={false}>
        <div className="grid gap-3 rounded-t-xl border-b border-adm-line bg-adm-surface-2 p-4">
          <SearchInput action={BASE} q={p.q} placeholder="Search name, email, phone or postcode" keep={p.filter !== "all" ? { filter: p.filter } : {}} />
          <FilterChips active={p.filter} filtered={filtered} clearHref={BASE} chips={CUSTOMER_FILTERS.map(f => ({ value: f, label: CUSTOMER_FILTER_LABEL[f], count: counts[f], href: href({ filter: f, page: 1 }) }))} />
        </div>
        <DataTable caption="Customers" rows={rows} rowKey={r => r.id} rowHref={r => `/admin/customers/${r.id}`} sort={p.sort} dir={p.dir}
          sortHref={s => href({ sort: s, dir: p.sort === s && p.dir === "asc" ? "desc" : "asc", page: 1 })}
          empty={filtered ? <EmptyState icon={Users} title="No customers match these filters" description="Try adjusting your search or clearing the filters." action={<Button href={BASE} size="sm">Clear filters</Button>} /> : <EmptyState icon={Users} title="No customers yet" description="Your customers will appear here when they register." />}
          columns={[
            { key: "name", header: "Customer", sort: "name", cell: r => <span>{r.name}<span className="block text-xs font-normal text-adm-text-2">{r.email}</span></span> },
            { key: "phone", header: "Phone", hideBelow: "lg", className: "whitespace-nowrap", cell: r => r.phone ?? <span className="text-adm-text-2">-</span> },
            { key: "postcode", header: "Postcode", sort: "postcode", hideBelow: "lg", cell: r => r.postcode ?? <span className="text-adm-text-2">-</span> },
            { key: "membership", header: "Membership", sort: "membership", cell: r => <MembershipBadge status={r.membership} /> },
            { key: "cleaner", header: "Cleaner", cell: r => r.regular_name ? <span>{r.regular_name}{r.backup_name ? <span className="text-adm-text-2"> + {r.backup_name}</span> : <span className="block text-xs text-tone-amber-fg">No backup</span>}</span> : <StatusBadge tone="amber">Not assigned</StatusBadge> },
            { key: "joined", header: "Joined", sort: "joined", hideBelow: "lg", cell: r => <span className="whitespace-nowrap text-adm-text-2">{joined(r.created_at)}</span> },
          ]}
          mobile={r => ({ title: r.name, subtitle: r.email, badge: <MembershipBadge status={r.membership} />, meta: r.regular_name ? `Cleaner: ${r.regular_name}${r.backup_name ? ` + ${r.backup_name}` : " (no backup)"}` : "No cleaner assigned" })} />
        <Pagination page={page} total={total} hrefFor={n => href({ page: n })} />
      </Card>
    </>
  );
}
