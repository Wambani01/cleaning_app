import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "node:crypto";
import { pool } from "@/lib/db";

/**
 * Recovery for the owner: makes `email` an admin with the given password. It runs at server start, and only while the
 * ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD environment variables are filled in (in Vercel). With them empty
 * it does nothing. Empty them again after signing in.
 */
export async function bootstrapAdmin(email: string, password: string) {
  const e = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || password.length < 10) throw new Error("bootstrap admin: invalid email or password (min 10 characters)");
  const hash = await hashPassword(password);
  const client = await pool.connect();
  try {
    await client.query("begin");
    const id = randomUUID();
    const u = (await client.query(
      `insert into public."user" (id, name, email, "emailVerified", role) values ($1, 'Admin', $2, true, 'admin')
       on conflict (email) do update set role = 'admin', "emailVerified" = true, "updatedAt" = now() returning id`, [id, e])).rows[0] as { id: string };
    const upd = await client.query(`update public."account" set password = $2, "updatedAt" = now() where "providerId" = 'credential' and "userId" = $1`, [u.id, hash]);
    if (!upd.rowCount) await client.query(
      `insert into public."account" (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt") values ($1, $2, 'credential', $2, $3, now(), now())`,
      [`${u.id}-cred`, u.id, hash]);
    await client.query("commit");
    console.log(`bootstrap admin ready: ${e}`);
  } catch (err) { await client.query("rollback").catch(() => {}); throw err; } finally { client.release(); }
}
