"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { registerCustomerInterest, validateCustomerDetails } from "@/app/actions";
import { Field, Input } from "@/components/ui";

/** Phone and address for a customer whose account was created with Google. */
export function CustomerDetailsForm() {
  const router = useRouter();
  const [error, setError] = useState(""); const [pending, setPending] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setPending(true);
    const f = new FormData(e.currentTarget); const g = (k: string) => String(f.get(k) ?? "");
    const d = { phone: g("phone"), street: g("street"), houseNumber: g("houseNumber"), houseNumberAddition: g("houseNumberAddition"), postcode: g("postcode"), city: g("city") };
    const problem = await validateCustomerDetails(d);
    if (problem) { setPending(false); return setError(problem); }
    try { await registerCustomerInterest(d); } catch { setPending(false); return setError("Something went wrong on our side. Please try again."); }
    router.push("/customer"); router.refresh();
  }
  return (
    <form onSubmit={onSubmit} className="grid max-w-md gap-4" aria-label="Your details">
      <Field label="Phone number"><Input type="tel" name="phone" required placeholder="06 12345678" pattern="[+0-9()\s\-]{8,20}" autoComplete="tel" /></Field>
      <p className="-mb-1 text-sm font-semibold">Address where you need cleaning</p>
      <div className="grid grid-cols-[minmax(0,1fr)_5rem_5rem] gap-3">
        <Field label="Street"><Input name="street" required maxLength={120} autoComplete="address-line1" /></Field>
        <Field label="No."><Input name="houseNumber" required inputMode="numeric" pattern="[0-9]{1,5}" maxLength={5} /></Field>
        <Field label="Add."><Input name="houseNumberAddition" maxLength={10} placeholder="A, 2" /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Postcode"><Input name="postcode" required placeholder="1011 AB" pattern="[1-9][0-9]{3}\s?[A-Za-z]{2}" maxLength={7} autoComplete="postal-code" /></Field>
        <Field label="City"><Input name="city" required defaultValue="Amsterdam" maxLength={80} autoComplete="address-level2" /></Field>
      </div>
      <label className="flex items-start gap-2 text-sm font-normal"><input type="checkbox" name="consent" required className="mt-1" /><span>I agree to the <Link href="/privacy" className="text-primary-dark underline">privacy policy</Link>.</span></label>
      {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <button disabled={pending} className="rounded-lg bg-primary px-6 py-3 font-bold text-ink hover:bg-mint disabled:opacity-60">{pending ? "Saving…" : "Save and continue"}</button>
    </form>
  );
}
