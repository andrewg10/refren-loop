-- Idempotent schema, applied at every worker startup (no migration tool: hackathon).
-- Changing a column later = add `alter table ... add column if not exists` below.
create table if not exists songs (
  id text primary key,
  title text not null,
  artist text not null,
  duration_s int not null,
  audio_path text not null,
  video_path text,
  shots jsonb                      -- cached PySceneDetect cut list [[start,end],...]
);
create table if not exists hooks (
  id text primary key,
  song_id text not null references songs on delete cascade,
  start_s real not null, end_s real not null, score real not null, reason_ro text not null,
  pos int not null
);
create table if not exists clips (
  id text primary key,
  hook_id text not null references hooks on delete cascade,
  batch int not null,
  format text not null check (format in ('pov_text','lyric_slideshow','fan_edit','song_when')),
  moment_ro text not null,
  status text not null default 'queued' check (status in ('queued','rendering','ready','failed')),
  shots jsonb,                     -- picked source-video segments for the renderer
  seq bigserial
);
create table if not exists votes (
  clip_id text not null references clips on delete cascade,
  voter_id text not null,
  created_at timestamptz not null default now(),
  primary key (clip_id, voter_id)  -- 1 vote per clip per voter; also the index for count(*) by clip
);
create table if not exists learnings (
  song_id text not null references songs on delete cascade,
  batch int not null,
  ranked_clip_ids jsonb not null,
  text_ro text not null,
  primary key (song_id, batch)
);
create table if not exists app_state (
  id int primary key default 1 check (id = 1),
  phase text not null default 'idle' check (phase in ('idle','rendering','voting','learning','batch2')),
  song_id text references songs on delete set null,
  vote_url text
);
insert into app_state (id) values (1) on conflict do nothing;
alter table app_state add column if not exists run_id text not null default '0';  -- new on every start (phones reset local votes)
alter table app_state add column if not exists captions boolean not null default false;  -- AI moment text burned into the video
alter table clips add column if not exists rev int not null default 0;
alter table clips drop constraint if exists clips_format_check;
alter table clips add constraint clips_format_check check (format in ('pov_text','lyric_slideshow','fan_edit','song_when','festival'));
alter table clips add column if not exists beats_s jsonb not null default '[]';  -- beat times in the clip (s from its start), for the web caption overlay  -- bumped on every re-render (busts the edge cache)
