import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export type KpiTone = "sage" | "ivory" | "green" | "butter";
const tones: Record<KpiTone, { box: string; chip: string }> = {
  sage: { box: "bg-adm-sage border-adm-sage-line", chip: "bg-white/70 text-primary-deep" },
  ivory: { box: "bg-adm-surface-2 border-adm-line", chip: "bg-adm-sage text-primary-deep" },
  green: { box: "bg-[#dcebd9] border-[#c6dcc1]", chip: "bg-white/70 text-tone-green-fg" },
  butter: { box: "bg-adm-butter border-adm-yellow-line", chip: "bg-adm-yellow text-tone-amber-fg" },
};

/** A compact number with a label, in one of four restrained tints. Optional link and a hint line. */
export function KpiTile({ label, value, icon: Icon, hint, href, tone = "ivory" }: { label: string; value: React.ReactNode; icon?: LucideIcon; hint?: string; href?: string; tone?: KpiTone }) {
  const t = tones[tone];
  const body = (
    <>
      <div className="flex items-center justify-between gap-2 text-[13px] font-medium text-adm-text-2">{label}{Icon && <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${t.chip}`}><Icon size={16} aria-hidden="true" /></span>}</div>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-adm-text-2">{hint}</p>}
    </>
  );
  const cls = `block rounded-xl border px-4 py-3.5 shadow-adm ${t.box}`;
  return href ? <Link href={href} className={`${cls} transition-shadow hover:shadow-md`}>{body}</Link> : <div className={cls}>{body}</div>;
}
