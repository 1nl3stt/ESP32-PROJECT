import { NextResponse } from "next/server";
import { supabaseAdmin, checkToken } from "@/lib/supabase";

export async function GET(req: Request) {
  if (!checkToken(req)) {
    return new NextResponse("ERR:AUTH", { status: 401 });
  }

  const course = new URL(req.url).searchParams.get("course");
  let q = supabaseAdmin
    .from("sessions")
    .select("note_line")
    .eq("status", "done")
    .not("note_line", "is", null)
    .order("created_at", { ascending: false })
    .limit(1);

  if (course) q = q.eq("course", course);

  const { data } = await q.maybeSingle();
  return new NextResponse(data?.note_line || "NOTE:Bekleniyor|Henuz not yok", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}