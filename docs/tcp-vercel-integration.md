# TCP recorder -> Vercel UI integration

ESP32 TCP protocol and ngrok tunnel remain unchanged. The PC continues running `aa.py`, writing WAV files locally, transcribing them, and sending NOTE lines to the ESP32. Vercel is only the web UI/data display layer.

## Apply two edits to the supplied `aa.py`

1. After the existing imports (for example after `from groq import Groq`), add:

```python
from vercel_sync import publish_session
```

2. In `process_session(s)`, find:

```python
hub.send_note(esp_note_line(notes))
```

Replace it with:

```python
note_line = esp_note_line(notes)
try:
    publish_session(s, raw, notes, note_line)
except Exception as e:
    log.error("Vercel'e gönderilemedi (yerel notlar korundu): %s", e)
hub.send_note(note_line)
```

Vercel failure must not stop local saving or delivery of the note to the ESP32.

## PC environment variables

- `GROQ_API_KEY`: existing Groq key.
- `NOT_TOKEN`: same token as the web project's `NOT_TOKEN`.
- `VERCEL_URL`: deployed web app origin, e.g. `https://your-project.vercel.app`, without an API path.
- `NOT_COURSE`: optional course name, defaults to `Genel`.
- `NOT_TOPIC`: optional topic name, defaults to `Konu`.

The helper sends transcript, notes, duration, course/topic and the compact ESP32 note line. Audio remains on the PC in `kayitlar/`; no WAV is uploaded to Vercel or Supabase.

`requests` is already listed in `pc-worker/requirements.txt`.

## Privacy

The current public GET endpoint for the web page returns session data. Protect the web UI and GET endpoint with user authentication if notes should be private.
