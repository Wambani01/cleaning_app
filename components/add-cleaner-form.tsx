"use client";
import { startTransition, useActionState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { addCleaner, type AddCleanerState } from "@/app/admin/actions";
import { STATUSES } from "@/lib/statuses";
import { Section } from "@/components/admin/card";
import { Button } from "@/components/admin/button";
import { FormField, inputCls, textareaCls } from "@/components/admin/form";
import { applicationLabel } from "@/components/admin/status-badge";

const initial: AddCleanerState = { ok: false, message: "" };

/** Admin form to add a cleaner by hand. Validated again on the server. */
export function AddCleanerForm() {
  const [state, action, pending] = useActionState(addCleaner, initial);
  const v = (k: string, d = "") => state.values?.[k] ?? d;
  return (
    <form onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }} className="grid gap-6" aria-label="Add a cleaner">
      <Section title="Who">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Full name"><input className={inputCls} name="name" defaultValue={v("name")} required maxLength={120} autoComplete="off" /></FormField>
          <FormField label="Email"><input className={inputCls} name="email" defaultValue={v("email")} type="email" required maxLength={200} autoComplete="off" /></FormField>
          <FormField label="Phone"><input className={inputCls} name="phone" defaultValue={v("phone")} type="tel" required maxLength={40} placeholder="06 12345678" /></FormField>
          <FormField label="Status" hint="Choose Approved if they are ready to be assigned to customers.">
            <select name="status" defaultValue={v("status", "approved")} className={inputCls}>{STATUSES.map(s => <option key={s} value={s}>{applicationLabel(s)}</option>)}</select>
          </FormField>
        </div>
      </Section>
      <Section title="Home address" description="Used to match the cleaner with nearby customers.">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Street"><input className={inputCls} name="street" defaultValue={v("street")} required maxLength={120} /></FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="House number"><input className={inputCls} name="houseNumber" defaultValue={v("houseNumber")} required inputMode="numeric" maxLength={5} /></FormField>
            <FormField label="Addition"><input className={inputCls} name="houseNumberAddition" defaultValue={v("houseNumberAddition")} maxLength={10} placeholder="A, 2, H" /></FormField>
          </div>
          <FormField label="Postcode"><input className={inputCls} name="postcode" defaultValue={v("postcode")} required maxLength={7} placeholder="1011 AB" /></FormField>
          <FormField label="City"><input className={inputCls} name="city" defaultValue={v("city", "Amsterdam")} required maxLength={80} /></FormField>
        </div>
      </Section>
      <Section title="Work">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Area they work in"><input className={inputCls} name="area" defaultValue={v("area")} required maxLength={80} placeholder="Centrum, Zuid, West..." /></FormField>
          <FormField label="Availability"><input className={inputCls} name="availability" defaultValue={v("availability")} maxLength={500} placeholder="Mon-Fri mornings" /></FormField>
          <FormField label="Experience" className="sm:col-span-2"><textarea name="exp" defaultValue={v("exp")} rows={2} maxLength={2000} className={textareaCls} /></FormField>
          <FormField label="Internal notes" className="sm:col-span-2"><textarea name="notes" defaultValue={v("notes")} rows={2} maxLength={4000} className={textareaCls} /></FormField>
        </div>
      </Section>
      <div className="grid gap-4">
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="permission" className="mt-1 accent-primary-deep" required />The cleaner has agreed that Amsta Clean stores these details.</label>
        <p className="text-[13px] text-adm-text-2">When this person later creates a cleaner account with the same email address, the account is linked to this record automatically.</p>
        {state.message && <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-tone-red-bg px-4 py-3 text-sm text-tone-red-fg"><AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />{state.message}</p>}
        <div><Button type="submit" variant="primary" disabled={pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}{pending ? "Adding…" : "Add cleaner"}</Button></div>
      </div>
    </form>
  );
}
