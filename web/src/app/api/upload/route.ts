import { NextResponse } from "next/server";
import { supabaseAdmin, checkToken } from "@/lib/supabase";

export async function POST(req: Request) {
  if (!checkToken(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const course = (url.searchParams.get("course") || "Genel").trim().slice(0, 80);
  const topic = (url.searchParams.get("topic") || "Konu").trim().slice(0, 80);
  const durationSec = Number(url.searchParams.get("duration_sec") || "0");

  const bytes = Buffer.from(await req.arrayBuffer());
  if (bytes.byteLength < 64) {
    return NextResponse.json({ error: "empty audio" }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const audioPath = `${course}/${topic}/${id}.wav`;

  const up = await supabaseAdmin.storage
    .from("audio-queue")
    .upload(audioPath, bytes, { contentType: "audio/wav", upsert: false });

  if (up.error) {
    return NextResponse.json({ error: up.error.message }, { status: 500 });
  }

  const ins = await supabaseAdmin
    .from("sessions")
    .insert({
      id,
      course,
      topic,
      status: "queued",
      audio_path: audioPath,
      duration_sec: Number.isFinite(durationSec) ? durationSec : 0,
    })
    .select()
    .single();

  if (ins.error) {
    return NextResponse.json({ error: ins.error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id, status: "queued" });
}