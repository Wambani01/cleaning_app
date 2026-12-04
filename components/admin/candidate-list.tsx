import Link from "next/link";
import { Phone } from "lucide-react";
import type { ReactNode } from "react";
import { closeness, type Candidate } from "@/lib/matching";
import { StatusBadge, type Tone } from "./status-badge";
import { EmptyState } from "./empty-state";
import { Sparkles } from "lucide-react";

const nearTone: Record<ReturnType<typeof closeness>["tone"], Tone> = { best: "green", near: "blue", far: "grey", unknown: "amber" };

/** Approved cleaners, closest first, with one place to put the action buttons. Used by every assignment panel. */
export function CandidateList({ candidates, tags = () => null, actions }: { candidates: Candidate[]; tags?: (c: Candidate) => ReactNode; actions: (c: Candidate) => ReactNode }) {
  if (candidates.length === 0) return <EmptyState icon={Sparkles} title="No approved cleaners yet" description="Approve a cleaner application first, then you can assign them." />;
  return (
    <ul className="grid gap-3">
      {candidates.map(c => {
        const near = closeness(c.distance);
        return (
          <li key={c.id} className="rounded-xl border border-adm-line p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-ink">{c.full_name}</p>
                <p className="text-[13px] text-adm-text-2">Works in {c.area}{c.postcode ? ` · ${c.postcode}` : ""} · {c.customers} customer{c.customers === 1 ? "" : "s"}</p>
              </div>
              <div className="flex flex-wrap gap-1.5"><StatusBadge tone={nearTone[near.tone]}>{near.label}</StatusBadge>{tags(c)}</div>
            </div>
            {c.availability && <p className="mt-2 text-[13px]"><span className="font-medium">Availability:</span> {c.availability}</p>}
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
              <Link className="font-semibold text-primary-deep hover:underline" href={`/admin/cleaners/${c.id}`}>View profile</Link>
              <a className="inline-flex items-center gap-1 text-adm-text-2 hover:underline" href={`tel:${c.phone}`}><Phone size={12} aria-hidden="true" />{c.phone}</a>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">{actions(c)}</div>
          </li>
        );
      })}
    </ul>
  );
}
