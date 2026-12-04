import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export type ButtonSize = "sm" | "md";

const base = "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-semibold transition-colors focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-50";
const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary-deep text-white shadow-adm hover:bg-ink-deep",
  secondary: "border border-adm-line-strong bg-white text-ink shadow-adm hover:bg-adm-hover",
  danger: "bg-red-700 text-white shadow-adm hover:bg-red-800",
  ghost: "text-ink hover:bg-adm-hover",
};
// 44px touch targets on phones, compact on larger screens.
const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-[13px] max-md:h-10",
  md: "h-10 px-4 text-sm max-md:h-11",
};
export const buttonClass = (variant: ButtonVariant = "secondary", size: ButtonSize = "md", extra = "") => `${base} ${variants[variant]} ${sizes[size]} ${extra}`;

type Common = { variant?: ButtonVariant; size?: ButtonSize; icon?: LucideIcon; children: ReactNode; className?: string };

/** One button for the whole admin. Renders a link when `href` is given. */
export function Button({ variant = "secondary", size = "md", icon: Icon, children, className = "", href, ...rest }: Common & { href?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = buttonClass(variant, size, className);
  const inner = <>{Icon && <Icon size={size === "sm" ? 14 : 16} aria-hidden="true" />}{children}</>;
  if (href) return <Link href={href} className={cls}>{inner}</Link>;
  return <button type="button" {...rest} className={cls}>{inner}</button>;
}

export function IconButton({ icon: Icon, label, variant = "ghost", className = "", href, ...rest }: { icon: LucideIcon; label: string; variant?: ButtonVariant; className?: string; href?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = `${base} ${variants[variant]} h-10 w-10 max-md:h-11 max-md:w-11 ${className}`;
  if (href) return <Link href={href} aria-label={label} title={label} className={cls}><Icon size={18} aria-hidden="true" /></Link>;
  return <button type="button" aria-label={label} title={label} {...rest} className={cls}><Icon size={18} aria-hidden="true" /></button>;
}
