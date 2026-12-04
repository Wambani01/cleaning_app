import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { PAGE_SIZE } from "@/lib/admin-list";

/** A plain GET form, so search works without client JavaScript. Keeps the current filter and sort. */
export function SearchInput({ action, q, placeholder, keep = {} }: { action: string; q: string; placeholder: string; keep?: Record<string, string> }) {
  return (
    <form action={action} role="search" className="relative w-full sm:max-w-sm">
      {Object.entries(keep).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <label htmlFor="adm-search" className="sr-only">{placeholder}</label>
      <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-adm-text-2" />
      <input id="adm-search" type="search" name="q" defaultValue={q} placeholder={placeholder} autoComplete="off"
        className="h-10 w-full rounded-lg border border-adm-line-strong bg-white pl-9 pr-3 text-sm shadow-adm placeholder:text-adm-text-2/80 max-md:h-11" />
    </form>
  );
}

export type Chip = { value: string; label: string; count?: number; href: string };

/** Compact filter chips. The active one is filled; "Clear filters" appears when anything is narrowing the list. */
export function FilterChips({ chips, active, clearHref, filtered }: { chips: Chip[]; active: string; clearHref: string; filtered: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter">
      {chips.map(c => (
        <Link key={c.value} href={c.href} aria-current={active === c.value ? "true" : undefined}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors max-md:h-10 ${active === c.value ? "border-primary-deep bg-primary-deep text-white" : "border-adm-line-strong bg-white text-ink hover:bg-adm-hover"}`}>
          {c.label}{c.count !== undefined && <span className={`tabular-nums ${active === c.value ? "text-white/80" : "text-adm-text-2"}`}>{c.count}</span>}
        </Link>
      ))}
      {filtered && <Link href={clearHref} className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold text-primary-deep hover:underline max-md:h-10"><X size={14} aria-hidden="true" />Clear filters</Link>}
    </div>
  );
}

export function Pagination({ page, total, hrefFor }: { page: number; total: number; hrefFor: (page: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1, to = Math.min(total, page * PAGE_SIZE);
  const btn = "inline-flex h-9 items-center gap-1 rounded-lg border border-adm-line-strong bg-white px-3 text-[13px] font-semibold shadow-adm max-md:h-11";
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-adm-line px-4 py-3 text-[13px] text-adm-text-2">
      <p>{total === 0 ? "No records" : <>Showing <b className="text-ink">{from}–{to}</b> of <b className="text-ink">{total}</b></>}</p>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          {page > 1 ? <Link href={hrefFor(page - 1)} rel="prev" className={`${btn} hover:bg-adm-hover`}><ChevronLeft size={14} aria-hidden="true" />Previous</Link> : <span aria-disabled="true" className={`${btn} opacity-40`}><ChevronLeft size={14} aria-hidden="true" />Previous</span>}
          <span aria-current="page">Page <b className="text-ink">{page}</b> of {pages}</span>
          {page < pages ? <Link href={hrefFor(page + 1)} rel="next" className={`${btn} hover:bg-adm-hover`}>Next<ChevronRight size={14} aria-hidden="true" /></Link> : <span aria-disabled="true" className={`${btn} opacity-40`}>Next<ChevronRight size={14} aria-hidden="true" /></span>}
        </div>
      )}
    </nav>
  );
}
