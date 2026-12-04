import { Banknote, Info } from "lucide-react";
import { requirePortal } from "@/lib/admin";
import { WrongPortal } from "@/components/wrong-portal";
import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/admin/card";
import { KpiTile } from "@/components/admin/kpi-tile";
import { DataTable } from "@/components/admin/data-table";
import { FilterChips, Pagination, SearchInput } from "@/components/admin/list-controls";
import { EmptyState } from "@/components/admin/empty-state";
import { Button } from "@/components/admin/button";
import { ConfirmForm } from "@/components/admin/dialog";
import { PaymentBadge } from "@/components/admin/status-badge";
import { PAYMENT_FILTERS, PAYMENT_FILTER_LABEL, listPayments } from "@/lib/admin-queries";
import { listHref, parseList, type ListConfig } from "@/lib/admin-list";
import { euro } from "@/lib/fake-payments";
import { processDue } from "../../actions";

export const metadata = { title: "Payments", robots: { index: false } };
export const dynamic = "force-dynamic";

const cfg: ListConfig = { sorts: ["date", "amount", "customer", "status"], sort: "date", dir: "desc", filters: [...PAYMENT_FILTERS], filter: "all" };
const BASE = "/admin/payments";
const fmt = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" }).format(d);

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  const p = parseList(await searchParams, cfg);
  const { rows, total, page, totals, counts } = await listPayments(p);
  const href = (over: Partial<typeof p>) => listHref(BASE, p, cfg, over);
  const filtered = p.filter !== "all" || !!p.q;
  const how = (r: (typeof rows)[number]) => r.status === "succeeded" ? (r.provider === "manual" ? "Recorded by admin" : r.card_last4 ? `Card ending ${r.card_last4}` : "Card") : r.status === "failed" ? r.failure_reason ?? "Failed" : "Not paid yet";

  return (
    <>
      <PageHeader title="Payments" description="Memberships and cleaning hours charged to customers."
        actions={<ConfirmForm action={processDue} fields={{}} trigger="Process due payments (test)" triggerSize="md" title="Process due payments?"
          confirmLabel="Process payments" body="This charges every customer who has a saved test card and a payment that is due. No real money moves in test mode. Customers without a saved card are skipped." />} />
      <p role="note" className="mb-6 flex items-start gap-2 rounded-xl border border-adm-yellow-line bg-adm-butter px-4 py-3 text-sm text-tone-amber-fg"><Info size={18} aria-hidden="true" className="mt-0.5 shrink-0" /><span><b>TEST MODE.</b> Payments use a fake provider. No real money moves. Stripe replaces it later.</span></p>
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiTile label="Collected" value={euro(totals.paid)} icon={Banknote} tone="butter" />
        <KpiTile label="Due" value={euro(totals.due)} hint="Not yet paid" tone="ivory" />
        <KpiTile label="Failed attempts" value={totals.failed} tone="sage" />
      </div>
      <Card padded={false}>
        <div className="grid gap-3 rounded-t-xl border-b border-adm-line bg-adm-surface-2 p-4">
          <SearchInput action={BASE} q={p.q} placeholder="Search customer, receipt or description" keep={p.filter !== "all" ? { filter: p.filter } : {}} />
          <FilterChips active={p.filter} filtered={filtered} clearHref={BASE} chips={PAYMENT_FILTERS.map(f => ({ value: f, label: PAYMENT_FILTER_LABEL[f], count: counts[f], href: href({ filter: f, page: 1 }) }))} />
        </div>
        <DataTable caption="Payments" rows={rows} rowKey={r => r.id} rowHref={r => `/admin/customers/${r.wid}`} sort={p.sort} dir={p.dir}
          sortHref={s => href({ sort: s, dir: p.sort === s && p.dir === "desc" ? "asc" : "desc", page: 1 })}
          empty={filtered ? <EmptyState icon={Banknote} title="No payments match these filters" description="Try adjusting your search or clearing the filters." action={<Button href={BASE} size="sm">Clear filters</Button>} /> : <EmptyState icon={Banknote} title="No payments yet" description="Payments appear here once customers pay their membership or their cleaning." />}
          columns={[
            { key: "date", header: "Date", sort: "date", cell: r => <span className="whitespace-nowrap">{fmt(r.created_at)}</span> },
            { key: "customer", header: "Customer", sort: "customer", cell: r => r.name },
            { key: "for", header: "For", hideBelow: "lg", cell: r => r.description },
            { key: "amount", header: "Amount", sort: "amount", className: "text-right tabular-nums", cell: r => euro(r.amount_cents) },
            { key: "status", header: "Status", sort: "status", cell: r => <PaymentBadge status={r.status} /> },
            { key: "how", header: "Details", hideBelow: "lg", cell: r => <span className="text-adm-text-2">{how(r)}{r.receipt_no ? ` · ${r.receipt_no}` : ""}</span> },
          ]}
          mobile={r => ({ title: `${euro(r.amount_cents)} · ${r.name}`, subtitle: r.description, badge: <PaymentBadge status={r.status} />, meta: `${fmt(r.created_at)}${r.receipt_no ? ` · ${r.receipt_no}` : ""}` })} />
        <Pagination page={page} total={total} hrefFor={n => href({ page: n })} />
      </Card>
    </>
  );
}
