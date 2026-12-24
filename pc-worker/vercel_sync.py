"""Pushes locally processed TCP-recorder sessions to the Vercel web UI."""
from __future__ import annotations

import logging
import os
from typing import Any

import requests

log = logging.getLogger("not.vercel")

def publish_session(session: Any, transcript: str, notes: dict, note_line: str) -> bool:
    base = os.getenv("VERCEL_URL", "").strip().rstrip("/")
    token = os.getenv("NOT_TOKEN", "").strip()
    if not base:
        log.info("VERCEL_URL ayarlı değil; sonuç yalnızca yerel diskte tutuldu.")
        return False
    if not base.startswith(("https://", "http://")):
        base = "https://" + base
    if not token:
        log.error("NOT_TOKEN yok; Vercel'e not gönderilmedi.")
        return False

    payload = {
        "local_id": session.dir.name,
        "course": os.getenv("NOT_COURSE", "Genel").strip() or "Genel",
        "topic": os.getenv("NOT_TOPIC", "Konu").strip() or "Konu",
        "duration_sec": session.duration,
        "transcript": transcript,
        "notes_json": notes,
        "note_line": note_line,
    }
    response = requests.post(
        f"{base}/api/sessions",
        json=payload,
        headers={"Authorization": f"Bearer {token}"},
        timeout=(10, 45),
    )
    response.raise_for_status()
    log.info("Vercel arayüzüne not gönderildi: %s", response.json().get("session", {}).get("id"))
    return True
