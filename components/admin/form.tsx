import type { ReactNode } from "react";

export const inputCls = "h-10 w-full rounded-lg border border-adm-line-strong bg-white px-3 text-sm shadow-adm placeholder:text-adm-text-2/70 max-md:h-11";
export const textareaCls = "w-full rounded-lg border border-adm-line-strong bg-white px-3 py-2 text-sm shadow-adm";

export function FormField({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return <label className={`grid content-start gap-1 text-[13px] font-medium text-ink ${className}`}>{label}{children}{hint && <span className="text-xs font-normal text-adm-text-2">{hint}</span>}</label>;
}
