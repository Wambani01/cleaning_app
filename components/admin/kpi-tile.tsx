import Link from "next/link";
import type { LucideIcon } from "lucide-react";

/** A compact number with a label. Optional link and a hint line. */
export function KpiTile({ label, value, icon: Icon, hint, href }: { label: string; value: React.ReactNode; icon?: LucideIcon; hint?: string; href?: string }) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2 text-[13px] font-medium text-adm-text-2">{label}{Icon && <Icon size={16} aria-hidden="true" className="text-primary-dark" />}</div>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-adm-text-2">{hint}</p>}
    </>
  );
  const cls = "block rounded-xl border border-adm-line bg-white px-4 py-3.5 shadow-adm";
  return href ? <Link href={href} className={`${cls} transition-colors hover:border-adm-line-strong hover:bg-adm-hover`}>{body}</Link> : <div className={cls}>{body}</div>;
}
