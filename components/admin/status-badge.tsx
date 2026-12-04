import type { CleanerResponse, MembershipStatus, RequestStatus } from "@/lib/customer";

/**
 * One colour language for the whole admin:
 * grey = new, draft or inactive · blue = in progress or assigned · amber = needs attention or pending
 * green = completed, paid or accepted · red = declined, failed or overdue
 */
export type Tone = "grey" | "blue" | "amber" | "green" | "red";
const tones: Record<Tone, string> = {
  grey: "bg-tone-grey-bg text-tone-grey-fg",
  blue: "bg-tone-blue-bg text-tone-blue-fg",
  amber: "bg-tone-amber-bg text-tone-amber-fg",
  green: "bg-tone-green-bg text-tone-green-fg",
  red: "bg-tone-red-bg text-tone-red-fg",
};
const dots: Record<Tone, string> = { grey: "bg-tone-grey-fg/60", blue: "bg-tone-blue-fg", amber: "bg-tone-amber-fg", green: "bg-tone-green-fg", red: "bg-tone-red-fg" };

export function StatusBadge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dots[tone]}`} aria-hidden="true" />{children}
    </span>
  );
}

const requestTone: Record<RequestStatus, Tone> = { requested: "grey", awaiting_payment: "amber", confirmed: "blue", completed: "green", cancelled: "grey" };
const requestText: Record<RequestStatus, string> = { requested: "New", awaiting_payment: "Awaiting payment", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" };
export const RequestBadge = ({ status }: { status: RequestStatus }) => <StatusBadge tone={requestTone[status]}>{requestText[status]}</StatusBadge>;

const memTone: Record<MembershipStatus, Tone> = { free: "grey", pending_payment: "amber", active: "green", past_due: "red", cancelled: "grey" };
const memText: Record<MembershipStatus, string> = { free: "Free account", pending_payment: "Awaiting first payment", active: "Active", past_due: "Overdue", cancelled: "Cancelled" };
export const MembershipBadge = ({ status }: { status: MembershipStatus | null }) => <StatusBadge tone={memTone[status ?? "free"]}>{memText[status ?? "free"]}</StatusBadge>;

const respTone: Record<CleanerResponse, Tone> = { pending: "amber", accepted: "green", declined: "red" };
const respText: Record<CleanerResponse, string> = { pending: "Waiting for cleaner", accepted: "Accepted", declined: "Declined" };
export const ResponseBadge = ({ response }: { response: CleanerResponse }) => <StatusBadge tone={respTone[response]}>{respText[response]}</StatusBadge>;

const appTone: Record<string, Tone> = { new: "grey", contacted: "blue", interview_scheduled: "blue", documents_requested: "amber", approved: "green", rejected: "red" };
export const applicationLabel = (s: string) => ({ new: "New", contacted: "Contacted", interview_scheduled: "Interview booked", documents_requested: "Documents requested", approved: "Approved", rejected: "Rejected" } as Record<string, string>)[s] ?? s;
export const ApplicationBadge = ({ status }: { status: string }) => <StatusBadge tone={appTone[status] ?? "grey"}>{applicationLabel(status)}</StatusBadge>;

export const PaymentBadge = ({ status, children }: { status: string; children?: React.ReactNode }) =>
  <StatusBadge tone={status === "succeeded" ? "green" : status === "failed" ? "red" : "amber"}>{children ?? (status === "succeeded" ? "Paid" : status === "failed" ? "Failed" : "Due")}</StatusBadge>;
