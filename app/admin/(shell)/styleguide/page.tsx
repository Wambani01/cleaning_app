import { CalendarCheck, Users } from "lucide-react";
import { requirePortal } from "@/lib/admin";
import { WrongPortal } from "@/components/wrong-portal";
import { PageHeader } from "@/components/admin/page-header";
import { Card, DetailList, Section } from "@/components/admin/card";
import { Button, IconButton } from "@/components/admin/button";
import { KpiTile } from "@/components/admin/kpi-tile";
import { StatusBadge, type Tone } from "@/components/admin/status-badge";
import { DataTable } from "@/components/admin/data-table";
import { EmptyState } from "@/components/admin/empty-state";
import { FormField, inputCls, textareaCls } from "@/components/admin/form";
import { Skeleton } from "@/components/admin/skeleton";
import { StyleguideDemos } from "@/components/admin/styleguide-demos";
import { Search } from "lucide-react";

export const metadata = { title: "Style guide", robots: { index: false } };
export const dynamic = "force-dynamic";

const colours: [string, string, string][] = [
  ["primary-deep", "#076170", "Primary buttons, active chips, active icons"], ["primary", "#10b1c7", "Brand teal, focus ring"], ["ink / ink-deep", "#10201f", "Text"], ["adm-text-2", "#4f5f59", "Secondary text"],
  ["adm-bg", "#f5f6ee", "Page background (warm ivory)"], ["adm-surface-2", "#fafaf5", "Secondary surfaces, toolbars"], ["white", "#ffffff", "Data-heavy surfaces: tables, forms"], ["adm-line", "#e3e6dd", "Borders and dividers"],
  ["adm-sage", "#e5efe5", "Sidebar, selected summary panels"], ["adm-sage-2", "#f0f5ee", "Table headers, pale green panels"], ["adm-active", "#cfe1ca", "Active navigation item"], ["adm-sage-accent", "#b9d0b5", "Accents and highlights"],
  ["adm-butter", "#faf5e5", "Attention panels, pale butter tiles"], ["adm-yellow", "#f5ebcb", "Attention accents, count chips"], ["adm-hover", "#edf3ea", "Hover on rows and secondary buttons"], ["adm-yellow-line", "#eadfb6", "Borders on yellow surfaces"],
];
const tones: [Tone, string, string][] = [["grey", "New, draft, inactive", "New"], ["blue", "In progress, assigned", "Confirmed"], ["amber", "Needs attention, pending", "Awaiting payment"], ["green", "Completed, paid, accepted", "Completed"], ["red", "Declined, failed, overdue", "Overdue"]];

export default async function StyleGuide() {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  const rows = [{ id: "1", a: "Emma de Boer", b: "Tue 12 Mar", c: "blue" as Tone }, { id: "2", a: "Jan Visser", b: "Wed 13 Mar", c: "amber" as Tone }];
  return (
    <>
      <PageHeader title="Style guide" breadcrumbs={[{ label: "Overview", href: "/admin" }, { label: "Style guide" }]} description="The building blocks of the admin. Every page uses these, so new screens look the same." />
      <div className="grid gap-6">
        <Section title="Colour">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {colours.map(([n, hex, use]) => <div key={n}><div className="h-14 rounded-lg border border-adm-line" style={{ background: hex }} /><p className="mt-1.5 text-[13px] font-semibold">{n}</p><p className="text-xs text-adm-text-2">{hex} · {use}</p></div>)}
          </div>
        </Section>
        <Section title="Surfaces" description="White for data, sage for summaries, ivory for secondary sections, yellow for attention.">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(["white", "ivory", "sage", "yellow"] as const).map(t => <Card key={t} tone={t} className="text-sm"><b className="capitalize">{t}</b><p className="mt-1 text-[13px] text-adm-text-2">{t === "white" ? "Tables, forms, data" : t === "ivory" ? "Secondary sections" : t === "sage" ? "Summary panels" : "Needs attention"}</p></Card>)}
          </div>
        </Section>
        <Section title="Typography" description="Fraunces for page titles only. Inter for everything else.">
          <p className="font-heading text-[28px] font-semibold">Page title, 28px Fraunces</p>
          <p className="mt-2 text-base font-semibold">Section heading, 16px Inter semibold</p>
          <p className="mt-2 text-sm">Body text, 14px Inter. Used for tables, forms and descriptions.</p>
          <p className="mt-2 text-xs text-adm-text-2">Small label, 12px Inter. Used for hints and metadata.</p>
        </Section>
        <Section title="Buttons" description="Four variants, two sizes. Heights are 40px and 32px (44px and 40px on phones).">
          <div className="grid gap-3">
            {(["md", "sm"] as const).map(s => <div key={s} className="flex flex-wrap items-center gap-2">{(["primary", "secondary", "danger", "ghost"] as const).map(v => <Button key={v} variant={v} size={s}>{v[0].toUpperCase() + v.slice(1)}</Button>)}<Button size={s} disabled>Disabled</Button><IconButton icon={Search} label="Search" variant="secondary" /></div>)}
          </div>
        </Section>
        <Section title="Status badges" description="The same colour always means the same thing.">
          <div className="grid gap-2">{tones.map(([t, m, ex]) => <div key={t} className="flex flex-wrap items-center gap-3"><span className="w-24"><StatusBadge tone={t}>{ex}</StatusBadge></span><span className="text-[13px] text-adm-text-2">{t[0].toUpperCase() + t.slice(1)}: {m}</span></div>)}</div>
        </Section>
        <Section title="Form inputs">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Text input" hint="Helper text sits below the field."><input className={inputCls} placeholder="Placeholder" /></FormField>
            <FormField label="Select"><select className={inputCls}><option>Option one</option><option>Option two</option></select></FormField>
            <FormField label="Text area" className="sm:col-span-2"><textarea rows={2} className={textareaCls} /></FormField>
          </div>
        </Section>
        <Section title="Cards and KPI tiles">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><KpiTile label="Open requests" value={12} icon={CalendarCheck} tone="sage" /><KpiTile label="Customers" value={48} icon={Users} tone="ivory" hint="Optional hint" /><KpiTile label="Approved cleaners" value={6} icon={Users} tone="green" /><KpiTile label="Collected" value="€30" icon={Users} tone="butter" /></div>
          <div className="mt-4"><DetailList items={[{ label: "Label", value: "Value" }, { label: "Empty value", value: "" }]} /></div>
        </Section>
        <Section title="Table" description="Compact rows, sticky headers, clickable rows. Stacked rows on phones." flush>
          <DataTable caption="Example" rows={rows} rowKey={r => r.id} rowHref={() => "/admin/styleguide"} empty={null}
            columns={[{ key: "a", header: "Customer", cell: r => r.a }, { key: "b", header: "Date", cell: r => r.b }, { key: "c", header: "Status", cell: r => <StatusBadge tone={r.c}>{r.c === "blue" ? "Confirmed" : "Awaiting payment"}</StatusBadge> }]}
            mobile={r => ({ title: r.a, subtitle: r.b, badge: <StatusBadge tone={r.c}>{r.c === "blue" ? "Confirmed" : "Awaiting payment"}</StatusBadge> })} />
        </Section>
        <Section title="Dialogs, slide-overs and toasts"><StyleguideDemos /></Section>
        <Section title="Empty state and loading" flush>
          <EmptyState icon={Users} title="No customers yet" description="Your customers will appear here when they register." action={<Button size="sm">Optional action</Button>} />
          <div className="grid gap-2 border-t border-adm-line p-5"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-11 w-full" /><Skeleton className="h-11 w-full" /></div>
        </Section>
      </div>
    </>
  );
}
