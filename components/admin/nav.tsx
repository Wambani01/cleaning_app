"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Banknote, CalendarCheck, LayoutDashboard, LogOut, Menu, Sparkles, Users, X, type LucideIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { IconButton } from "./button";

export type NavCounts = { requests: number; customers: number; cleaners: number };
const items: { href: string; label: string; icon: LucideIcon; count?: keyof NavCounts; countLabel?: string }[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/requests", label: "Requests", icon: CalendarCheck, count: "requests", countLabel: "waiting for a cleaner to answer" },
  { href: "/admin/customers", label: "Customers", icon: Users, count: "customers", countLabel: "overdue memberships" },
  { href: "/admin/cleaners", label: "Cleaners", icon: Sparkles, count: "cleaners", countLabel: "new applications" },
  { href: "/admin/payments", label: "Payments", icon: Banknote },
];

function NavList({ counts, onNavigate, label = "Admin" }: { counts: NavCounts; onNavigate?: () => void; label?: string }) {
  const path = usePathname();
  const active = (h: string) => (h === "/admin" ? path === "/admin" : path === h || path.startsWith(h + "/"));
  return (
    <nav aria-label={label} className="grid gap-0.5">
      <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">Workspace</p>
      {items.map(i => {
        const on = active(i.href), n = i.count ? counts[i.count] : 0;
        return (
          <Link key={i.href} href={i.href} onClick={onNavigate} aria-current={on ? "page" : undefined}
            className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors max-lg:h-12 ${on ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/8 hover:text-white"}`}>
            <i.icon size={18} aria-hidden="true" className={on ? "text-mint" : ""} />
            <span className="flex-1">{i.label}</span>
            {n > 0 && <span className="rounded-full bg-amber-400 px-1.5 text-[11px] font-bold tabular-nums leading-5 text-ink-deep" title={`${n} ${i.countLabel}`}>{n}<span className="sr-only"> {i.countLabel}</span></span>}
          </Link>
        );
      })}
    </nav>
  );
}

function Account({ email }: { email: string }) {
  const router = useRouter();
  return (
    <div className="border-t border-white/10 p-3">
      <p className="truncate px-1 text-xs text-white/60" title={email}>{email}</p>
      <button type="button" onClick={async () => { await authClient.signOut(); router.push("/admin/sign-in"); router.refresh(); }}
        className="mt-1 flex h-10 w-full items-center gap-2 rounded-lg px-2 text-sm font-medium text-white/80 hover:bg-white/8 hover:text-white max-lg:h-12"><LogOut size={16} aria-hidden="true" />Sign out</button>
    </div>
  );
}

const Brand = () => <Link href="/admin" className="flex items-center gap-2.5 px-3 font-heading text-lg font-semibold text-white"><Image src="/logo.svg" alt="" width={28} height={28} />Amsta Clean<span className="rounded bg-white/15 px-1.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wider text-mint">Admin</span></Link>;

/** Left sidebar on large screens. */
export function AdminSidebar({ counts, email }: { counts: NavCounts; email: string }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col bg-ink-deep lg:flex">
      <div className="flex h-16 items-center"><Brand /></div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3"><NavList counts={counts} /></div>
      <Account email={email} />
    </aside>
  );
}

/** Compact top bar with a menu drawer on phones and tablets. */
export function AdminMobileNav({ counts, email }: { counts: NavCounts; email: string }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  const total = counts.requests + counts.customers + counts.cleaners;
  return (
    <div className="sticky top-0 z-40 flex h-14 items-center justify-between bg-ink-deep px-3 lg:hidden">
      <Brand />
      <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="admin-drawer" onClick={() => setOpen(true)}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10"><Menu size={22} aria-hidden="true" />{total > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-amber-400" aria-hidden="true" />}</button>
      <dialog ref={ref} id="admin-drawer" aria-label="Admin menu" onClose={() => setOpen(false)} onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}
        className="m-0 ml-auto h-dvh max-h-none w-72 max-w-[85vw] bg-ink-deep p-0 text-white">
        <div className="adm-slide flex h-full flex-col">
          <div className="flex h-14 items-center justify-between pr-2"><Brand /><IconButton icon={X} label="Close menu" onClick={() => setOpen(false)} className="text-white hover:bg-white/10" /></div>
          <div className="min-h-0 flex-1 overflow-y-auto px-3"><NavList counts={counts} label="Admin mobile" onNavigate={() => setOpen(false)} /></div>
          <Account email={email} />
        </div>
      </dialog>
    </div>
  );
}
