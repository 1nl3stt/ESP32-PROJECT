import { createClient } from "@supabase/supabase-js";

export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

export function checkToken(req: Request): boolean {
  const expected = process.env.NOT_TOKEN || "";
  if (!expected) return false;
  const auth = req.headers.get("authorization") || "";
  const xTok = req.headers.get("x-not-token") || "";
  return auth === `Bearer ${expected}` || xTok === expected;
}