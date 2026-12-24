import { NextResponse } from "next/server";
import { supabaseAdmin, checkToken } from "@/lib/supabase";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("sessions")
    .select("id,course,topic,status,duration_sec,notes_json,transcript,created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ sessions: data || [] });
}

export async function POST(req: Request) {
  if (!checkToken(req)) {
    return NextResponse.json({ error: "AUTH" }, { status: 401 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const course = String(body.course || "Genel").trim().slice(0, 120) || "Genel";
  const topic = String(body.topic || "Konu").trim().slice(0, 160) || "Konu";
  const transcript = typeof body.transcript === "string" ? body.transcript : "";
  const notes = body.notes_json && typeof body.notes_json === "object" ? body.notes_json : null;
  const noteLine = typeof body.note_line === "string" ? body.note_line.slice(0, 1800) : null;
  const duration = Number(body.duration_sec || 0);

  if (!notes || !noteLine) {
    return NextResponse.json({ error: "MISSING_NOTES" }, { status: 400 });
  }

  const localId = String(body.local_id || crypto.randomUUID()).slice(0, 160);
  const { data, error } = await supabaseAdmin
    .from("sessions")
    .insert({
      course,
      topic,
      status: "done",
      audio_path: `local:${localId}`,
      duration_sec: Number.isFinite(duration) && duration > 0 ? duration : 0,
      transcript,
      notes_json: notes,
      note_line: noteLine,
    })
    .select("id,created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, session: data });
}
