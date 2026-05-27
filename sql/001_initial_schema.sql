create table accounts (
  id text primary key,
  name text not null,
  status text not null check (status in ('onboarding', 'active', 'paused', 'canceled')),
  automation_paused boolean not null default false,
  timezone text not null,
  average_job_value numeric(12, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table users (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  email text not null unique,
  password_hash text not null,
  role text not null check (role in ('owner', 'manager', 'operator', 'admin')),
  status text not null check (status in ('active', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sessions (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table locations (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  name text not null,
  phone text not null unique,
  status text not null check (status in ('active', 'paused')),
  timezone text not null,
  service_area_postal_codes text[] not null default '{}',
  services_offered text[] not null default '{}',
  escalation_phone text,
  quiet_hours jsonb not null default '{"enabled": false, "start": "21:00", "end": "07:00"}',
  templates jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table contacts (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  phone text not null,
  email text not null default '',
  address text not null default '',
  postal_code text not null default '',
  consent_status text not null default 'unknown',
  sms_opt_out boolean not null default false,
  do_not_contact boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (account_id, phone)
);

create table leads (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  location_id text not null references locations(id) on delete cascade,
  contact_id text not null references contacts(id) on delete cascade,
  source text not null,
  status text not null,
  service_type text not null default 'unknown',
  urgency text not null default 'unknown',
  service_address text not null default '',
  requested_time text not null default '',
  qualification_summary text not null default '',
  disqualification_reason text not null default '',
  estimated_value numeric(12, 2) not null default 0,
  attribution_status text not null default 'captured',
  automation_paused boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table conversations (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  lead_id text not null references leads(id) on delete cascade,
  contact_id text not null references contacts(id) on delete cascade,
  channel text not null,
  status text not null,
  last_message_at timestamptz not null,
  summary text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table messages (
  id text primary key,
  conversation_id text not null references conversations(id) on delete cascade,
  direction text not null check (direction in ('inbound', 'outbound', 'internal')),
  channel text not null,
  provider text not null,
  provider_message_id text not null default '',
  body text not null default '',
  delivery_status text not null,
  sent_by text not null,
  error text not null default '',
  created_at timestamptz not null default now()
);

create table calls (
  id text primary key,
  conversation_id text not null references conversations(id) on delete cascade,
  lead_id text not null references leads(id) on delete cascade,
  direction text not null,
  provider text not null,
  provider_call_id text not null,
  from_number text not null,
  to_number text not null,
  status text not null,
  started_at timestamptz not null,
  ended_at timestamptz,
  duration_seconds integer not null default 0,
  recording_url text not null default '',
  transcript text not null default '',
  summary text not null default '',
  outcome text not null default ''
);

create table bookings (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  lead_id text not null references leads(id) on delete cascade,
  contact_id text not null references contacts(id) on delete cascade,
  calendar_provider text not null,
  calendar_event_id text not null default '',
  start_time timestamptz,
  end_time timestamptz,
  appointment_window text not null default '',
  status text not null,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table recovery_events (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  lead_id text not null references leads(id) on delete cascade,
  type text not null,
  value_estimate numeric(12, 2) not null default 0,
  attribution_level text not null,
  evidence jsonb not null default '{}',
  occurred_at timestamptz not null
);

create table provider_events (
  id text primary key,
  provider text not null,
  type text not null,
  provider_event_id text not null,
  raw jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table agent_runs (
  id text primary key,
  account_id text not null references accounts(id) on delete cascade,
  lead_id text references leads(id) on delete set null,
  conversation_id text references conversations(id) on delete set null,
  task_type text not null,
  model text not null,
  input_ref text not null default '',
  output jsonb not null default '{}',
  confidence numeric(5, 4),
  status text not null,
  error text not null default '',
  created_at timestamptz not null default now()
);

create table audit_events (
  id text primary key,
  account_id text references accounts(id) on delete cascade,
  actor_type text not null,
  actor_id text not null default '',
  entity_type text not null,
  entity_id text not null,
  action text not null,
  before_json jsonb,
  after_json jsonb,
  created_at timestamptz not null default now()
);

create table jobs (
  id text primary key,
  type text not null,
  status text not null check (status in ('queued', 'running', 'retry', 'completed', 'failed')),
  payload jsonb not null default '{}',
  attempts integer not null default 0,
  max_attempts integer not null default 3,
  last_error text not null default '',
  run_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create index idx_locations_phone on locations(phone);
create index idx_contacts_account_phone on contacts(account_id, phone);
create index idx_leads_account_status_updated on leads(account_id, status, updated_at desc);
create index idx_conversations_lead on conversations(lead_id);
create index idx_messages_conversation_created on messages(conversation_id, created_at);
create index idx_calls_lead on calls(lead_id);
create index idx_bookings_lead on bookings(lead_id);
create index idx_recovery_events_account_occurred on recovery_events(account_id, occurred_at desc);
create index idx_audit_events_account_created on audit_events(account_id, created_at desc);
create index idx_jobs_status_run_at on jobs(status, run_at);
