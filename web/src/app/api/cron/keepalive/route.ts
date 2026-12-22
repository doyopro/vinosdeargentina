import { timingSafeEqual } from "node:crypto";
import { supabase } from "@/lib/supabase";

// Daily heartbeat so the free Supabase project is never paused for inactivity.
// Vercel Cron calls this with `Authorization: Bearer ${CRON_SECRET}` (see vercel.json).

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false; // never fall back to "Bearer undefined"
  const sent = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(sent);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  // Real, cheap query: row count only, no rows transferred.
  const { count, error } = await supabase.from("products").select("id", { count: "exact", head: true });
  if (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
  return Response.json({ ok: true, table: "products", count, at: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
