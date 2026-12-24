import { NextResponse } from "next/server";
import { supabaseAdmin, checkToken } from "@/lib/supabase";

export async function GET(req: Request) {
  if (!checkToken(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("sessions")
    .select("*")
    .eq("status", "queued")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ job: null });

  await supabaseAdmin
    .from("sessions")
    .update({ status: "processing", updated_at: new Date().toISOString() })
    .eq("id", data.id)
    .eq("status", "queued");

  const signed = await supabaseAdmin.storage
    .from("audio-queue")
    .createSignedUrl(data.audio_path, 600);

  if (signed.error) {
    return NextResponse.json({ error: signed.error.message }, { status: 500 });
  }

  return NextResponse.json({
    job: { ...data, download_url: signed.data.signedUrl },
  });
}