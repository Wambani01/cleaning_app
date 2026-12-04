import type { ReactNode } from "react";

export type SurfaceTone = "white" | "ivory" | "sage" | "yellow";
/** White for data-heavy surfaces, sage for summaries, ivory for secondary sections, yellow for things that need attention. */
const surface: Record<SurfaceTone, { box: string; line: string }> = {
  white: { box: "bg-white border-adm-line", line: "border-adm-line" },
  ivory: { box: "bg-adm-surface-2 border-adm-line", line: "border-adm-line" },
  sage: { box: "bg-adm-sage-2 border-adm-sage-line", line: "border-adm-sage-line" },
  yellow: { box: "bg-adm-butter border-adm-yellow-line", line: "border-adm-yellow-line" },
};

/** The one surface used for everything: white, subtle border, one shared shadow. */
export function Card({ children, className = "", padded = true, tone = "white" }: { children: ReactNode; className?: string; padded?: boolean; tone?: SurfaceTone }) {
  return <div className={`rounded-xl border ${surface[tone].box} shadow-adm ${padded ? "p-5" : ""} ${className}`}>{children}</div>;
}

/** A titled block inside a page. Title row on top, content below. */
export function Section({ title, description, action, children, className = "", flush = false, id, tone = "white" }: { tone?: SurfaceTone; title: string; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; flush?: boolean; id?: string }) {
  return (
    <section aria-label={title} id={id} className={`rounded-xl border ${surface[tone].box} shadow-adm ${className}`}>
      <header className={`flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b ${surface[tone].line} px-5 py-3`}>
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
