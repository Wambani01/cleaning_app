import { AddCleanerForm } from "@/components/add-cleaner-form";
import { WrongPortal } from "@/components/wrong-portal";
import { PageHeader } from "@/components/admin/page-header";
import { requirePortal } from "@/lib/admin";
export const metadata = { title: "Add a cleaner", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewCleanerPage() {
  const { session, wrongRole } = await requirePortal("admin");
  if (wrongRole) return <WrongPortal role={session.user.role} wanted="admin" />;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Add a cleaner" breadcrumbs={[{ label: "Cleaners", href: "/admin/cleaners" }, { label: "Add a cleaner" }]} description="Add a cleaner yourself, for example after meeting them or a phone call." />
      <AddCleanerForm />
    </div>
  );
}
