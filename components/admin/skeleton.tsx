/** Grey placeholder blocks that mirror the final layout while a page loads. */
export const Skeleton = ({ className = "" }: { className?: string }) => <div aria-hidden="true" className={`animate-pulse rounded-md bg-adm-line/70 ${className}`} />;

export function PageSkeleton({ kpis = false, rows = 8 }: { kpis?: boolean; rows?: number }) {
  return (
    <div role="status" aria-label="Loading">
      <span className="sr-only">Loading…</span>
      <Skeleton className="mb-2 h-4 w-40" /><Skeleton className="mb-2 h-9 w-72" /><Skeleton className="mb-6 h-4 w-96 max-w-full" />
      {kpis && <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>}
      <div className="rounded-xl border border-adm-line bg-white p-4 shadow-adm">
        <Skeleton className="mb-4 h-10 w-full max-w-sm" />
        {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="mb-2 h-11 w-full" />)}
      </div>
    </div>
  );
}
