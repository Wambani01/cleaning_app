import Link from "next/link";
import { Page, brandName, company } from "@/components/ui";
export const metadata = {
  title: "Privacy policy",
  description: `How ${brandName} collects, uses and protects your personal data, including when you sign in with Google.`,
  alternates: { canonical: "/privacy" },
};
export default function Privacy() {
  return (
    <Page title="Privacy policy">
      <p><em>Last updated: 7 December 2026</em></p>
      <p>{brandName} (“we”, “us”) helps households in Amsterdam find regular cleaners and gives independent cleaners customers close to home. This policy explains what personal data we collect, why, and what your rights are under the General Data Protection Regulation (GDPR / AVG).</p>
      <h2>Who is responsible</h2>
      <p>{company.legalName} is responsible for your personal data. You can reach us through our <Link className="text-primary-dark underline" href="/contact">contact page</Link>.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Account data:</strong> your name, email address and password (stored only as a secure hash), or your Google account details if you sign in with Google.</li>
        <li><strong>Customers:</strong> phone number, home address, details of your home and regular cleaning schedule, cleaning requests, membership and payment status.</li>
        <li><strong>Cleaners:</strong> contact details, address, area, experience, availability, interview notes, and identity and work documents.</li>
        <li><strong>Requests and claims:</strong> the dates, times and notes you give us, and descriptions or photos you send about damage.</li>
        <li><strong>Technical data:</strong> a session cookie that keeps you signed in, and basic logs needed to keep the service secure.</li>
      </ul>
      <h2>Signing in with Google</h2>
      <p>You can sign up or sign in with your Google account. When you do, Google shares with us only your <strong>name, email address and profile picture</strong>. We use this solely to create and secure your {brandName} account and to identify you when you sign in. We do not receive your Google password, and we do not access your Gmail, Google Drive, contacts, calendar or any other Google data.</p>
      <p>{brandName}’s use of information received from Google APIs adheres to the <a className="text-primary-dark underline" href="https://developers.google.com/terms/api-services-user-data-policy#limited-use-requirements" rel="noopener noreferrer" target="_blank">Google API Services User Data Policy</a>, including the Limited Use requirements. We do not sell this data, use it for advertising, or share it with third parties other than the providers that host our service. You can remove {brandName}’s access at any time in your <a className="text-primary-dark underline" href="https://myaccount.google.com/permissions" rel="noopener noreferrer" target="_blank">Google account permissions</a>, and you can ask us to delete your account (see “Your rights”).</p>
      <h2>Why we use it</h2>
      <ul>
        <li>To provide the service, create your account and match customers with cleaners.</li>
        <li>To vet cleaners before they start.</li>
        <li>To handle membership, payments, receipts and breakage claims.</li>
        <li>To keep the service secure and prevent misuse.</li>
        <li>To meet legal obligations.</li>
      </ul>
      <h2>Identity documents</h2>
      <p>Identity documents are used only to verify cleaners. They are stored securely, only authorised staff can see them, and they are deleted when we no longer need them.</p>
      <h2>Sharing</h2>
      <p>We share data only with providers who help us run the service (hosting, database, payments, identity checks, insurance) and when the law requires it. A customer’s name and address are shared with the cleaner assigned to them, and a cleaner’s name and contact details with the customer they are matched with. We do not sell personal data.</p>
      <h2>How long we keep it</h2>
      <p>We keep personal data only as long as we need it for the purposes above or the law requires it. When you ask us to delete your account we delete your data, except what we must keep, for example payment records for tax purposes.</p>
      <h2>Cookies</h2>
      <p>We use only the cookies needed to keep you signed in and the service secure. We do not use advertising or tracking cookies.</p>
      <h2>Your rights</h2>
      <p>You can ask to see, correct, export or delete your data, or object to how it is used, through our <Link className="text-primary-dark underline" href="/contact">contact page</Link>. You can also complain to the Dutch Data Protection Authority (Autoriteit Persoonsgegevens).</p>
      <h2>Changes to this policy</h2>
      <p>If we change this policy we will update the date at the top of this page.</p>
    </Page>
  );
}
