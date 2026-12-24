create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  course text not null default 'Genel',
  topic text not null default 'Konu',
  status text not null default 'queued', -- queued | processing | done | error
  audio_path text not null,
  duration_sec real not null default 0,
  transcript text,
  notes_json jsonb,
  note_line text,
  error_msg text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sessions_status_created_idx
  on public.sessions (status, created_at);
