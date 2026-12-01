export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL, password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!email || !password) return; // inert unless the owner fills both in
  try {
    const { bootstrapAdmin } = await import("@/lib/bootstrap-admin");
    await bootstrapAdmin(email, password);
  } catch (e) { console.error("bootstrap admin failed:", e instanceof Error ? e.message : e); }
}
