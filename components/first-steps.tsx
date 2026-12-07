import Link from "next/link";
import { BadgeCheck, CalendarDays, ShieldCheck, Users } from "lucide-react";
import { Card, hourlyRate, price } from "@/components/ui";
import { PayForm } from "@/components/pay-form";
import { TestBanner } from "@/components/pay-body";
import { addressLine } from "@/components/request-list";
import { BILLING_PERIOD_DAYS, formatDate, formatHours } from "@/lib/scheduling";
import { euro } from "@/lib/fake-payments";
import type { CleaningRequest } from "@/lib/customer";
import type { DueItem, PaymentRow } from "@/lib/payments";

const STEPS = ["Free account", "Cleaning request sent", `Pay the ${price} membership`, "Your cleaner confirms"];

/** The four steps of getting started. `current` is the step the customer is on (1-4); earlier steps show as done. */
export function StepTracker({ current }: { current: 3 | 4 }) {
  return (
    <ol aria-label="Your steps" className="mb-8 grid gap-2 rounded-3xl border border-line bg-white p-4 text-sm sm:grid-cols-4">
      {STEPS.map((label, i) => {
        const n = i + 1, done = n < current, on = n === current;
        return (
          <li key={label} aria-current={on ? "step" : undefined} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${on ? "bg-primary/15 font-semibold" : done ? "text-green-800" : "text-muted"}`}>
            <span className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-xs font-bold ${done ? "bg-green-600 text-white" : on ? "bg-primary text-ink-deep" : "border border-line"}`}>{done ? "✓" : n}</span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

const Next = ({ items }: { items: { icon: typeof Users; title: string; text: string }[] }) => (
  <ul className="grid gap-4">
    {items.map(x => { const Icon = x.icon; return (
      <li key={x.title} className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 flex-none items-center justify-center rounded-full bg-primary/15 text-primary-deep"><Icon size={18} aria-hidden="true" /></span>
        <span><b className="block">{x.title}</b><span className="text-sm text-muted">{x.text}</span></span>
      </li>
    ); })}
  </ul>
);

const AFTER_PAYING = [
  { icon: Users, title: "We match your cleaners", text: "A regular cleaner and a backup near your home, usually within a short time." },
  { icon: CalendarDays, title: "Your cleaner accepts", text: "Your booking is confirmed once your cleaner accepts it. You will see it on your overview." },
  { icon: ShieldCheck, title: "Short orientation call", text: "A short call comes before the first visit, so everyone knows what to expect." },
];

/** Shown after the first cleaning request, until the first payment is made. */
export function FirstPayment({ request, due, name }: { request: CleaningRequest | undefined; due: DueItem[]; name: string }) {
  const total = due.reduce((s, i) => s + i.cents, 0);
  return (
    <>
      <StepTracker current={3} />
      <div className="mb-6">
        <h2 className="text-3xl font-medium">{request ? "Your request is saved. One more step." : "One more step."}</h2>
        <p className="mt-1 max-w-2xl text-muted">Pay your {price} membership to get a cleaner assigned and confirm the booking. Nothing is booked until you pay.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="grid content-start gap-6">
          {request && (
            <Card hover={false}>
              <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold"><BadgeCheck size={20} className="text-green-700" aria-hidden="true" />Your cleaning request</h3>
              <p className="font-semibold">{formatDate(request.requested_date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
              <p className="text-sm text-muted">{request.start_time} · {formatHours(request.hours)}</p>
              {addressLine(request) && <p className="mt-1 text-sm text-muted">{addressLine(request)}</p>}
              <p className="mt-3 text-sm"><Link className="font-semibold text-primary-dark underline underline-offset-4" href="/customer">Change or cancel this request</Link></p>
            </Card>
          )}
          <Card hover={false}>
            <h3 className="mb-4 text-lg font-semibold">What happens after you pay</h3>
            <Next items={AFTER_PAYING} />
          </Card>
        </div>
        <Card hover={false} className="lg:sticky lg:top-24 lg:self-start">
          <h3 className="mb-3 text-xl font-semibold">Pay to confirm</h3>
          <TestBanner />
          <ul className="mb-3 divide-y divide-line text-sm">{due.map(i => <li key={i.key} className="flex justify-between gap-4 py-2"><span>{i.description}</span><b>{euro(i.cents)}</b></li>)}</ul>
          <p className="mb-2 flex justify-between text-lg font-bold"><span>Total today</span><span>{euro(total)}</span></p>
          <p className="mb-5 text-xs text-muted">The membership includes a regular cleaner, a backup cleaner and breakage cover, and renews every {BILLING_PERIOD_DAYS} days. The cleaning itself is {hourlyRate} per hour.</p>
          <PayForm total={euro(total)} name={name} redirectTo="/customer/pay?paid=1" />
        </Card>
      </div>
    </>
  );
}

/** Shown right after the first payment went through. */
export function PaymentDone({ receipt, request }: { receipt: PaymentRow | undefined; request: CleaningRequest | undefined }) {
  return (
    <>
      <StepTracker current={4} />
      <div className="rounded-3xl border border-green-300 bg-green-50 p-6">
        <h2 className="text-3xl font-medium">Payment received. Thank you.</h2>
        <p className="mt-1 max-w-2xl text-green-900">{receipt?.receipt_no ? `Receipt ${receipt.receipt_no}. ` : ""}Your membership is active. We are now matching your cleaners{request ? ` for ${formatDate(request.requested_date, { weekday: "long", day: "numeric", month: "long" })}` : ""}.</p>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card hover={false}>
          <h3 className="mb-4 text-lg font-semibold">What happens next</h3>
          <Next items={AFTER_PAYING.map((x, i) => i === 0 ? { ...x, title: "We are matching your cleaners" } : x)} />
        </Card>
        <Card hover={false}>
          <h3 className="mb-2 text-lg font-semibold">While you wait</h3>
          <p className="mb-4 text-sm text-muted">You can follow your cleaner&apos;s answer on your overview, and set a regular schedule if you want the same slot each time.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/customer" className="rounded-full bg-primary px-6 py-3 font-bold text-ink-deep transition hover:bg-mint">Go to my overview</Link>
            <Link href="/customer/schedule" className="rounded-full border border-line px-6 py-3 font-semibold transition hover:border-primary">Set a regular schedule</Link>
          </div>
        </Card>
      </div>
    </>
  );
}
