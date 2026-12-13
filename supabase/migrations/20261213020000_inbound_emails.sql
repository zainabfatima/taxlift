create table if not exists public.inbound_emails (
  id uuid primary key default gen_random_uuid(),
  message_id text not null unique,
  from_email text,
  subject text,
  body_text text,
  received_at text,
  created_at timestamptz not null default now()
);

alter table public.inbound_emails enable row level security;

create policy admin_read_inbound_emails on public.inbound_emails
  for select using (public.is_admin());
