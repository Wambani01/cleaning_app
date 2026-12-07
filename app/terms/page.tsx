import Link from "next/link";
import { Page, brandName, company, hourlyRate, price } from "@/components/ui";
export const metadata = {
  title: "Terms of service",
  description: `The terms for using ${brandName}: membership, prices, cleaning requests, cancellation and breakage cover.`,
  alternates: { canonical: "/terms" },
};
export default function Terms() {
  return (
    <Page title="Terms of service">
      <p><em>Last updated: 7 December 2026</em></p>
      <p>These terms apply when you create an account or use the {brandName} website and service. By creating an account you agree to them.</p>
      <h2>The service</h2>
      <p>{company.legalName} gives members access to vetted regular cleaners, a backup cleaner when the regular cleaner is unavailable, and breakage cover. Cleaners are independent professionals, not employees of {brandName}.</p>
      <h2>Your account</h2>
      <p>Creating an account is free. You can sign up with an email and password or with your Google account. You are responsible for keeping your sign-in details safe and for the information you give us being correct.</p>
      <h2>Prices</h2>
      <ul><li>Creating an account is free.</li><li>Membership: {price} per 30 days. The first payment is due when you make your first cleaning request.</li><li>Cleaning: {hourlyRate} per hour, charged for the hours booked.</li></ul>
      <p>Prices include VAT where applicable. We show the total before you confirm.</p>
      <h2>Membership and cancellation</h2>
      <p>The membership starts with your first payment and renews every 30 days. The fee is due 30 days after the day of each payment. You can ask us to cancel your membership at any time through our <Link className="text-primary-dark underline" href="/contact">contact page</Link>, and it ends at the end of the paid 30-day period.</p>
      <h2>Cleaning requests</h2>
      <p>You can request a cleaning for any date from tomorrow, up to six months ahead. A request is confirmed by us once your first payment has been received. You can cancel an open request.</p>
      <h2>Backup cleaner</h2>
      <p>If your regular cleaner cannot attend we will offer your backup cleaner. If no cleaner is available we will tell you as early as possible and reschedule or refund the affected visit.</p>
      <h2>Breakage cover</h2>
      <p>Cover applies to accidental damage caused by a cleaner during a visit, under the cover conditions we provide to members. Tell us about damage as soon as you notice it, with a description and photos if you can.</p>
      <h2>Acceptable use</h2>
      <p>Do not misuse the service or give false information.</p>
      <h2>Complaints</h2>
      <p>Tell us through our <Link className="text-primary-dark underline" href="/contact">contact page</Link>. We aim to respond within two working days.</p>
      <h2>Privacy</h2>
      <p>How we handle your personal data is explained in our <Link className="text-primary-dark underline" href="/privacy">privacy policy</Link>.</p>
      <h2>Changes</h2>
      <p>We may update these terms. If we do, we will change the date at the top of this page. Dutch law applies.</p>
    </Page>
  );
}
