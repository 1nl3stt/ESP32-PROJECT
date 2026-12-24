import json
import os
import re
import time
import urllib.request
from datetime import datetime

import requests

from aa import OUT_DIR, Session, esp_note_line, process_session, render_markdown

VERCEL_URL = os.environ["VERCEL_URL"].rstrip("/")
NOT_TOKEN = os.environ["NOT_TOKEN"].strip()
HEADERS = {"Authorization": f"Bearer {NOT_TOKEN}"}


def slug(s: str) -> str:
    s = re.sub(r"[^\w\-]+", "_", (s or "Genel").strip(), flags=re.UNICODE)
    return s.strip("_") or "Genel"


def poll_once() -> bool:
    r = requests.get(f"{VERCEL_URL}/api/queue/next", headers=HEADERS, timeout=20)
    r.raise_for_status()
    job = r.json().get("job")
    if not job:
        return False

    job_id = job["id"]
    course = slug(job.get("course"))
    topic = slug(job.get("topic"))
    audio_path = job["audio_path"]
    download_url = job["download_url"]

    stamp = datetime.now().strftime("%Y-%m-%d_%H%M%S")
    sdir = OUT_DIR / course / topic / stamp
    sdir.mkdir(parents=True, exist_ok=True)
    wav_path = sdir / "ses.wav"

    with urllib.request.urlopen(download_url, timeout=120) as resp:
        wav_path.write_bytes(resp.read())

    session = Session(
        dir=sdir,
        wav_path=wav_path,
        started=datetime.now(),
        pcm_bytes=max(0, wav_path.stat().st_size - 44),
    )

    try:
        process_session(session)
        transcript_p = sdir / "transkript.txt"
        notes_p = sdir / "notlar.json"

        transcript = transcript_p.read_text(encoding="utf-8") if transcript_p.exists() else ""
        notes = json.loads(notes_p.read_text(encoding="utf-8")) if notes_p.exists() else None
        note_line = esp_note_line(notes) if notes else None

        if notes:
            (sdir / "notlar.md").write_text(render_markdown(notes, session), encoding="utf-8")

        requests.post(
            f"{VERCEL_URL}/api/queue/complete",
            headers=HEADERS,
            json={
                "id": job_id,
                "status": "done",
                "audio_path": audio_path,
                "transcript": transcript,
                "notes_json": notes,
                "note_line": note_line,
            },
            timeout=30,
        ).raise_for_status()
        print(f"[OK] {course}/{topic}/{stamp}")
    except Exception as e:
        requests.post(
            f"{VERCEL_URL}/api/queue/complete",
            headers=HEADERS,
            json={
                "id": job_id,
                "status": "error",
                "audio_path": audio_path,
                "error_msg": str(e)[:500],
            },
            timeout=30,
        )
        print(f"[ERR] {job_id}: {e}")
    return True


def main():
    print(f"Worker başladı -> {VERCEL_URL} | Depo: {OUT_DIR.resolve()}")
    while True:
        try:
            if not poll_once():
                time.sleep(4)
        except Exception as e:
            print(f"[POLL ERR] {e}")
            time.sleep(6)


if __name__ == "__main__":
    main()