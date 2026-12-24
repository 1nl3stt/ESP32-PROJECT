import { NextResponse } from "next/server";
import { supabaseAdmin, checkToken } from "@/lib/supabase";

export async function POST(req: Request) {
  if (!checkToken(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, status, transcript, notes_json, note_line, error_msg, audio_path } = body;

  const upd = await supabaseAdmin
    .from("sessions")
    .update({
      status: status || "done",
      transcript: transcript ?? null,
      notes_json: notes_json ?? null,
      note_line: note_line ?? null,
      error_msg: error_msg ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (upd.error) {
    return NextResponse.json({ error: upd.error.message }, { status: 500 });
  }

  if (audio_path) {
    await supabaseAdmin.storage.from("audio-queue").remove([audio_path]);
  }

  return NextResponse.json({ ok: true });
}