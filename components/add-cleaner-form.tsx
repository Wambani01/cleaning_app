"use client";
import { startTransition, useActionState } from "react";
import { addCleaner, type AddCleanerState } from "@/app/admin/actions";
import { Field, Input, inputClass } from "@/components/ui";
import { STATUSES } from "@/lib/statuses";

const initial: AddCleanerState = { ok: false, message: "" };
const label = (s: string) => s.replace(/_/g, " ").replace(/^./, c => c.toUpperCase());

/** Admin form to add a cleaner by hand. Validated again on the server. */
export function AddCleanerForm() {
  const [state, action, pending] = useActionState(addCleaner, initial);
  const v = (k: string, d = "") => state.values?.[k] ?? d;
  return (
    <form onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }} className="grid gap-5 rounded-3xl border border-line bg-white p-6 shadow-card" aria-label="Add a cleaner">
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-bold">Who</legend>
        <Field label="Full name"><Input name="name" defaultValue={v("name")} required maxLength={120} autoComplete="off" /></Field>
        <Field label="Email"><Input name="email" defaultValue={v("email")} type="email" required maxLength={200} autoComplete="off" /></Field>
        <Field label="Phone"><Input name="phone" defaultValue={v("phone")} type="tel" required maxLength={40} placeholder="06 12345678" /></Field>
        <Field label="Status">
          <select name="status" defaultValue={v("status", "approved")} className={inputClass}>{STATUSES.map(s => <option key={s} value={s}>{label(s)}</option>)}</select>
        </Field>
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-bold">Home address (used to match nearby customers)</legend>
        <Field label="Street"><Input name="street" defaultValue={v("street")} required maxLength={120} /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="House number"><Input name="houseNumber" defaultValue={v("houseNumber")} required inputMode="numeric" maxLength={5} /></Field>
          <Field label="Addition"><Input name="houseNumberAddition" defaultValue={v("houseNumberAddition")} maxLength={10} placeholder="A, 2, H" /></Field>
        </div>
        <Field label="Postcode"><Input name="postcode" defaultValue={v("postcode")} required maxLength={7} placeholder="1011 AB" /></Field>
        <Field label="City"><Input name="city" defaultValue={v("city", "Amsterdam")} required maxLength={80} /></Field>
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-bold">Work</legend>
        <Field label="Area they work in"><Input name="area" defaultValue={v("area")} required maxLength={80} placeholder="Centrum, Zuid, West..." /></Field>
        <Field label="Availability"><Input name="availability" defaultValue={v("availability")} maxLength={500} placeholder="Mon-Fri mornings" /></Field>
        <div className="sm:col-span-2"><Field label="Experience"><textarea name="exp" defaultValue={v("exp")} rows={2} maxLength={2000} className={inputClass} /></Field></div>
        <div className="sm:col-span-2"><Field label="Internal notes"><textarea name="notes" defaultValue={v("notes")} rows={2} maxLength={4000} className={inputClass} /></Field></div>
      </fieldset>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="permission" className="mt-1" required /> The cleaner has agreed that Amsta Clean stores these details.</label>
      <p className="text-sm text-muted">When this person later creates a cleaner account with the same email address, the account is linked to this record automatically.</p>
      {state.message && <p role="status" className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{state.message}</p>}
      <button disabled={pending} className="justify-self-start rounded-full bg-primary px-7 py-3 font-bold text-ink-deep transition hover:bg-mint disabled:opacity-60">{pending ? "Adding..." : "Add cleaner"}</button>
    </form>
  );
}
