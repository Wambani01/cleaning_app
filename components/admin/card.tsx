import type { ReactNode } from "react";

/** The one surface used for everything: white, subtle border, one shared shadow. */
export function Card({ children, className = "", padded = true }: { children: ReactNode; className?: string; padded?: boolean }) {
  return <div className={`rounded-xl border border-adm-line bg-white shadow-adm ${padded ? "p-5" : ""} ${className}`}>{children}</div>;
}

/** A titled block inside a page. Title row on top, content below. */
export function Section({ title, description, action, children, className = "", flush = false, id }: { title: string; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; flush?: boolean; id?: string }) {
  return (
    <section aria-label={title} id={id} className={`rounded-xl border border-adm-line bg-white shadow-adm ${className}`}>
      <header className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-adm-line px-5 py-3">
        <div>
          <h2 className="text-base font-semibold text-ink">{title}</h2>
          {description && <p className="text-[13px] text-adm-text-2">{description}</p>}
        </div>
        {action}
      </header>
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

/** Label/value pairs, the standard way to show record details. */
export function DetailList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {items.map(i => (
        <div key={i.label} className="min-w-0">
          <dt className="text-xs font-medium text-adm-text-2">{i.label}</dt>
          <dd className="mt-0.5 break-words text-sm text-ink">{i.value || <span className="text-adm-text-2">Not provided</span>}</dd>
        </div>
      ))}
    </dl>
  );
}
