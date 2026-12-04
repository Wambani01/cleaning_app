import { redirect } from "next/navigation";

/** The old reassign page now lives in a slide-over on the request page. Keeps old links and bookmarks working. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/admin/requests/${id}?panel=reassign`);
}
