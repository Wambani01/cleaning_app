import { timingSafeEqual } from "node:crypto";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Daily keep-alive. Vercel Cron calls this (see vercel.json). The query keeps the Supabase project active, because
 * free projects are paused after about a week with no activity. It needs the CRON_SECRET that Vercel sends as a bearer token.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("authorization") ?? "";
  const want = `Bearer ${secret ?? ""}`;
  const same = secret && given.length === want.length && timingSafeEqual(Buffer.from(given), Buffer.from(want));
  if (!same) return new Response("Unauthorized", { status: 401 });
  try {
    await pool.query("select 1");
    return Response.json({ ok: true, at: new Date().toISOString() });
  } catch (e) {
    console.error("keepalive failed", e instanceof Error ? e.message : e);
    return Response.json({ ok: false }, { status: 503 });
  }
}
