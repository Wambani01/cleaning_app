import { redirect } from "next/navigation";
import { Container } from "@/components/ui";
import { CustomerDetailsForm } from "@/components/customer-details-form";
import { WrongPortal } from "@/components/wrong-portal";
import { requirePortal } from "@/lib/admin";
import { loadCustomerByEmail } from "@/lib/customer";
export const metadata = { title: "Your details", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Customers who signed up with Google still need to tell us their phone number and address. */
export default async function Page() {
  const { session, wrongRole } = await requirePortal("customer");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="customer" />;
  if (await loadCustomerByEmail(session.user.email)) redirect("/customer");
  return (
    <main className="py-14"><Container>
      <p className="mb-1 text-sm font-bold uppercase tracking-wide text-primary-dark">Customer portal</p>
      <h1 className="mb-2 text-3xl font-bold">One more step, {session.user.name.split(" ")[0]}</h1>
      <p className="mb-6 max-w-md text-muted">Tell us where you need cleaning and how to reach you. It is free, and you pay nothing until your first cleaning request.</p>
      <CustomerDetailsForm />
    </Container></main>
  );
}
