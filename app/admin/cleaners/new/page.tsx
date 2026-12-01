import Link from "next/link";
import { Container } from "@/components/ui";
import { AddCleanerForm } from "@/components/add-cleaner-form";
import { WrongPortal } from "@/components/wrong-portal";
import { requirePortal } from "@/lib/admin";
export const metadata = { title: "Add a cleaner", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewCleanerPage() {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  return (
    <main className="min-h-[70vh] bg-sand/60 py-10"><Container narrow>
      <Link href="/admin?tab=applications" className="text-sm font-semibold text-primary-dark underline underline-offset-4">Back to cleaner applications</Link>
      <h1 className="mb-2 mt-3 text-3xl font-bold">Add a cleaner</h1>
      <p className="mb-6 text-muted">Add a cleaner yourself, for example after meeting them or a phone call. Choose Approved if they are ready to be assigned to customers.</p>
      <AddCleanerForm />
    </Container></main>
  );
}
