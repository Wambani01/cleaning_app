import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export type Column<T> = {
  key: string; header: string; cell: (row: T) => ReactNode;
  /** Sort key sent to the list; omit for columns that cannot be sorted. */
  sort?: string;
  /** Extra classes for the cells in this column (width, alignment). */
  className?: string;
  /** Hidden below the "lg" breakpoint on tablets; always summarised in the stacked mobile row. */
  hideBelow?: "lg" | "xl";
};

/**
 * Compact table on desktop, stacked rows on phones. The first column links to the record, and the whole row is clickable through it.
 * Rows never contain forms: edit on the detail page or in a slide-over.
 */
export function DataTable<T>({ columns, rows, rowKey, rowHref, mobile, sort, dir, sortHref, empty, caption }: {
  columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string; rowHref: (r: T) => string;
  mobile: (r: T) => { title: ReactNode; subtitle?: ReactNode; badge?: ReactNode; meta?: ReactNode };
  sort?: string; dir?: "asc" | "desc"; sortHref?: (sortKey: string) => string; empty: ReactNode; caption: string;
}) {
  if (rows.length === 0) return <>{empty}</>;
  return (
    <>
      <div className="hidden md:block">
        <table className="adm-clamp-sticky w-full border-separate border-spacing-0 text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map(c => {
                const on = c.sort && c.sort === sort;
                return (
                  <th key={c.key} scope="col" aria-sort={on ? (dir === "asc" ? "ascending" : "descending") : undefined}
                    className={`h-10 border-b border-adm-line bg-adm-sage-2 px-4 text-xs font-semibold uppercase tracking-wide text-adm-text-2 first:pl-5 ${c.hideBelow === "xl" ? "max-xl:hidden" : c.hideBelow ? "max-lg:hidden" : ""} ${c.className ?? ""}`}>
                    {c.sort && sortHref ? (
                      <Link href={sortHref(c.sort)} className="inline-flex items-center gap-1 rounded hover:text-ink">
                        {c.header}{on ? (dir === "asc" ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />) : null}
                      </Link>
                    ) : c.header}
                  </th>
                );
              })}
              <th scope="col" className="h-10 w-10 border-b border-adm-line bg-adm-sage-2"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={rowKey(r)} className="group relative cursor-pointer hover:bg-adm-hover">
                {columns.map((c, i) => (
                  <td key={c.key} className={`h-11 border-b border-adm-line px-4 py-2 align-middle first:pl-5 ${c.hideBelow === "xl" ? "max-xl:hidden" : c.hideBelow ? "max-lg:hidden" : ""} ${c.className ?? ""}`}>
                    {i === 0 ? <Link href={rowHref(r)} prefetch={false} className="font-medium text-ink after:absolute after:inset-0 after:content-[''] hover:text-primary-deep">{c.cell(r)}</Link> : c.cell(r)}
                  </td>
                ))}
                <td className="border-b border-adm-line pr-3 text-adm-text-2"><ChevronRight size={16} aria-hidden="true" className="group-hover:text-ink" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-y divide-adm-line md:hidden">
        {rows.map(r => {
          const m = mobile(r);
          return (
            <li key={rowKey(r)}>
              <Link href={rowHref(r)} prefetch={false} className="flex min-h-14 items-center gap-3 px-4 py-3 active:bg-adm-hover">
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2"><span className="min-w-0 break-words font-medium text-ink">{m.title}</span>{m.badge}</span>
                  {m.subtitle && <span className="mt-0.5 block text-[13px] text-adm-text-2">{m.subtitle}</span>}
                  {m.meta && <span className="mt-1 block text-[13px] text-adm-text-2">{m.meta}</span>}
                </span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-adm-text-2" />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
