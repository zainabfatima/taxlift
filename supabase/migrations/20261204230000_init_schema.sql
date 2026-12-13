-- HRTaxAppeal.com initial schema, RLS, and seed data

create extension if not exists "pgcrypto";

create type public.user_role as enum ('client', 'admin');
create type public.property_type as enum ('residential', 'commercial', 'multifamily', 'bpp');
create type public.data_source as enum ('rentcast', 'county_import', 'manual');
create type public.lead_status as enum ('new', 'contacted', 'qualified', 'converted', 'closed');
create type public.appeal_status as enum (
  'new',
  'evidence_requested',
  'appeal_filed',
  'under_review',
  'hearing_scheduled',
  'settled',
  'further_appeal',
  'closed_reduced',
  'closed_no_change'
);
create type public.tax_rate_type as enum ('millage', 'percent');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique not null,
  full_name text,
  phone text,
  role public.user_role not null default 'client',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles (id) on delete set null,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text,
  business_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete set null,
  normalized_address text not null,
  street text,
  unit text,
  city text,
  state_code char(2) not null,
  zip text,
  county text,
  parcel_id text,
  property_type public.property_type not null default 'residential',
  lat double precision,
  lng double precision,
  sqft integer,
  year_built integer,
  lot_size_sqft numeric,
  market_value numeric,
  assessed_value numeric,
  land_value numeric,
  improvement_value numeric,
  last_sale_price numeric,
  last_sale_date date,
  tax_rate numeric,
  source public.data_source not null default 'manual',
  raw jsonb,
  fetched_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index properties_normalized_address_idx on public.properties (normalized_address);
create index properties_state_county_idx on public.properties (state_code, county);
create index properties_lat_lng_idx on public.properties (lat, lng);

create table public.valuations (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  assessment_year integer not null,
  market_value numeric,
  assessed_value numeric,
  indicated_value numeric,
  over_assessment numeric,
  estimated_tax_savings numeric,
  source public.data_source not null default 'manual',
  raw jsonb,
  fetched_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.comps (
  id uuid primary key default gen_random_uuid(),
  subject_property_id uuid not null references public.properties (id) on delete cascade,
  address text not null,
  market_value numeric,
  year_built integer,
  assessment_year integer,
  building_sqft integer,
  value_per_sqft numeric,
  ratio numeric,
  lat double precision,
  lng double precision,
  source public.data_source not null default 'manual',
  raw jsonb,
  fetched_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.market_stats (
  id uuid primary key default gen_random_uuid(),
  state_code char(2) not null,
  county text,
  zip text,
  median_value_per_sqft numeric,
  sample_size integer,
  source public.data_source not null default 'manual',
  raw jsonb,
  fetched_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.api_usage_log (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  endpoint text not null,
  params_hash text not null,
  status integer,
  cache_hit boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.calculator_runs (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties (id) on delete set null,
  input jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  first_name text,
  last_name text,
  email text,
  phone text,
  address text,
  status public.lead_status not null default 'new',
  notes text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  referrer text,
  landing_page text,
  gclid text,
  fbclid text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.callbacks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  status public.lead_status not null default 'new',
  created_at timestamptz not null default now()
);

create table public.cost_seg_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  address text,
  property_type text,
  purchase_price numeric,
  year_placed_in_service integer,
  estimated_benefit numeric,
  status public.lead_status not null default 'new',
  created_at timestamptz not null default now()
);

create table public.offer_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  property_id uuid not null references public.properties (id) on delete cascade,
  appeal_year integer not null,
  offer_code text,
  consent_accepted boolean not null default false,
  authorization_accepted boolean not null default false,
  status text not null default 'pending_signature',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.authorization_templates (
  id uuid primary key default gen_random_uuid(),
  state_code char(2),
  name text not null,
  body_html text not null,
  is_fallback boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.authorizations (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments (id) on delete cascade,
  template_id uuid references public.authorization_templates (id) on delete set null,
  signature_data text,
  signed_name text,
  signed_at timestamptz,
  ip_address text,
  user_agent text,
  pdf_path text,
  created_at timestamptz not null default now()
);

create table public.appeals (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  enrollment_id uuid references public.enrollments (id) on delete set null,
  appeal_year integer not null,
  status public.appeal_status not null default 'new',
  estimated_savings numeric,
  actual_savings numeric,
  fee_amount numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.appeal_events (
  id uuid primary key default gen_random_uuid(),
  appeal_id uuid not null references public.appeals (id) on delete cascade,
  event_type text not null,
  note text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete set null,
  property_id uuid references public.properties (id) on delete set null,
  appeal_id uuid references public.appeals (id) on delete set null,
  doc_type text not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  appeal_id uuid references public.appeals (id) on delete set null,
  amount numeric not null,
  status text not null default 'draft',
  pdf_path text,
  created_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text,
  quote text not null,
  rating integer check (rating between 1 and 5),
  is_sample boolean not null default true,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.video_faqs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  youtube_url text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text,
  body_md text not null,
  category text,
  author_name text,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text,
  bio text,
  photo_url text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.checklist_progress (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles (id) on delete cascade,
  state_code char(2) not null,
  item_key text not null,
  checked boolean not null default false,
  notes text,
  updated_at timestamptz not null default now(),
  unique (profile_id, state_code, item_key)
);

create table public.state_rules (
  state_code char(2) primary key,
  state_name text not null,
  service_available boolean not null default false,
  waitlist_enabled boolean not null default true,
  assessment_ratio numeric,
  tax_rate_type public.tax_rate_type not null default 'millage',
  valuation_date text,
  reassessment_cycle text,
  notice_name text,
  notice_mailing_window text,
  appeal_deadline_rule jsonb not null default '{}'::jsonb,
  appeal_form_name text,
  appeal_form_url text,
  appeal_bodies jsonb not null default '[]'::jsonb,
  caps_and_freezes text,
  exemptions text,
  comps_sale_window text,
  agent_requirements text,
  agent_requirements_url text,
  official_links jsonb not null default '[]'::jsonb,
  verified boolean not null default false,
  last_verified_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.counties (
  id uuid primary key default gen_random_uuid(),
  state_code char(2) not null references public.state_rules (state_code) on delete cascade,
  name text not null,
  fips text unique not null,
  slug text not null,
  default_tax_rate numeric,
  assessor_url text,
  parcel_portal_url text,
  appeal_board_contact text,
  created_at timestamptz not null default now(),
  unique (state_code, slug)
);

create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  state_code char(2) not null,
  created_at timestamptz not null default now()
);

create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    case
      when lower(new.email) = 'zainab.ned2@gmail.com' then 'admin'::public.user_role
      else 'client'::public.user_role
    end
  )
  on conflict (id) do update
    set email = excluded.email,
        role = case
          when lower(excluded.email) = 'zainab.ned2@gmail.com' then 'admin'::public.user_role
          else public.profiles.role
        end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.properties enable row level security;
alter table public.valuations enable row level security;
alter table public.comps enable row level security;
alter table public.market_stats enable row level security;
alter table public.api_usage_log enable row level security;
alter table public.calculator_runs enable row level security;
alter table public.leads enable row level security;
alter table public.callbacks enable row level security;
alter table public.cost_seg_requests enable row level security;
alter table public.offer_codes enable row level security;
alter table public.enrollments enable row level security;
alter table public.authorization_templates enable row level security;
alter table public.authorizations enable row level security;
alter table public.appeals enable row level security;
alter table public.appeal_events enable row level security;
alter table public.documents enable row level security;
alter table public.invoices enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.video_faqs enable row level security;
alter table public.blog_posts enable row level security;
alter table public.team_members enable row level security;
alter table public.checklist_progress enable row level security;
alter table public.state_rules enable row level security;
alter table public.counties enable row level security;
alter table public.waitlist enable row level security;
alter table public.app_settings enable row level security;

create policy profiles_select_own_or_admin on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy profiles_update_own_or_admin on public.profiles
  for update using (auth.uid() = id or public.is_admin());

create policy clients_owner_or_admin on public.clients
  for all using (profile_id = auth.uid() or public.is_admin())
  with check (profile_id = auth.uid() or public.is_admin());

create policy enrollments_owner_or_admin on public.enrollments
  for all using (
    public.is_admin()
    or exists (
      select 1 from public.clients c
      where c.id = enrollments.client_id and c.profile_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.clients c
      where c.id = enrollments.client_id and c.profile_id = auth.uid()
    )
  );

create policy appeals_owner_or_admin on public.appeals
  for select using (
    public.is_admin()
    or exists (
      select 1
      from public.properties p
      join public.clients c on c.id = p.client_id
      where p.id = appeals.property_id and c.profile_id = auth.uid()
    )
  );

create policy documents_owner_or_admin on public.documents
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.clients c
      where c.id = documents.client_id and c.profile_id = auth.uid()
    )
  );

create policy invoices_owner_or_admin on public.invoices
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.clients c
      where c.id = invoices.client_id and c.profile_id = auth.uid()
    )
  );

create policy checklist_owner_or_admin on public.checklist_progress
  for all using (profile_id = auth.uid() or public.is_admin())
  with check (profile_id = auth.uid() or public.is_admin());

create policy admin_all_leads on public.leads for all using (public.is_admin()) with check (public.is_admin());
create policy admin_all_callbacks on public.callbacks for all using (public.is_admin()) with check (public.is_admin());
create policy admin_all_cost_seg on public.cost_seg_requests for all using (public.is_admin()) with check (public.is_admin());
create policy admin_all_offer_codes on public.offer_codes for all using (public.is_admin()) with check (public.is_admin());
create policy admin_all_api_usage on public.api_usage_log for select using (public.is_admin());
create policy admin_all_app_settings on public.app_settings for all using (public.is_admin()) with check (public.is_admin());

create policy public_read_testimonials on public.testimonials for select using (published = true);
create policy public_read_faqs on public.faqs for select using (published = true);
create policy public_read_video_faqs on public.video_faqs for select using (published = true);
create policy public_read_blog on public.blog_posts for select using (published = true);
create policy public_read_team on public.team_members for select using (published = true);
create policy public_read_state_rules on public.state_rules for select using (true);
create policy public_read_counties on public.counties for select using (true);
create policy public_read_auth_templates on public.authorization_templates for select using (true);

create policy public_insert_leads on public.leads for insert with check (true);
create policy public_insert_callbacks on public.callbacks for insert with check (true);
create policy public_insert_cost_seg on public.cost_seg_requests for insert with check (true);
create policy public_insert_waitlist on public.waitlist for insert with check (true);

insert into public.state_rules (
  state_code, state_name, service_available, waitlist_enabled, assessment_ratio, tax_rate_type,
  valuation_date, reassessment_cycle, notice_name, notice_mailing_window, appeal_deadline_rule,
  appeal_form_name, appeal_form_url, appeal_bodies, caps_and_freezes, exemptions, comps_sale_window,
  agent_requirements, official_links, verified, last_verified_date
) values (
  'GA', 'Georgia', true, false, 0.40, 'millage',
  'January 1', 'Annual', 'Annual Assessment Notice', 'Varies by county',
  '{"type":"days_from_notice","days":45,"note":"45 days from the date on the notice"}'::jsonb,
  'PT-311A', 'https://dor.georgia.gov',
  '["Board of Assessors","Board of Equalization / hearing officer / arbitration","Superior Court"]'::jsonb,
  'O.C.G.A. 48-5-299(c) three-year value freeze after successful appeal.',
  'Homestead and other exemptions vary by county.',
  'Recent arms-length sales preferred',
  'Agent authorization / LOA typically required for representation.',
  '[{"label":"Georgia DOR","url":"https://dor.georgia.gov"}]'::jsonb,
  true, current_date
)
on conflict (state_code) do nothing;

insert into public.state_rules (state_code, state_name, service_available, waitlist_enabled, verified)
select s.code, s.name, false, true, false
from (values
  ('AL','Alabama'),('AK','Alaska'),('AZ','Arizona'),('AR','Arkansas'),('CA','California'),
  ('CO','Colorado'),('CT','Connecticut'),('DE','Delaware'),('DC','District of Columbia'),
  ('FL','Florida'),('HI','Hawaii'),('ID','Idaho'),('IL','Illinois'),('IN','Indiana'),
  ('IA','Iowa'),('KS','Kansas'),('KY','Kentucky'),('LA','Louisiana'),('ME','Maine'),
  ('MD','Maryland'),('MA','Massachusetts'),('MI','Michigan'),('MN','Minnesota'),('MS','Mississippi'),
  ('MO','Missouri'),('MT','Montana'),('NE','Nebraska'),('NV','Nevada'),('NH','New Hampshire'),
  ('NJ','New Jersey'),('NM','New Mexico'),('NY','New York'),('NC','North Carolina'),('ND','North Dakota'),
  ('OH','Ohio'),('OK','Oklahoma'),('OR','Oregon'),('PA','Pennsylvania'),('RI','Rhode Island'),
  ('SC','South Carolina'),('SD','South Dakota'),('TN','Tennessee'),('TX','Texas'),('UT','Utah'),
  ('VT','Vermont'),('VA','Virginia'),('WA','Washington'),('WV','West Virginia'),('WI','Wisconsin'),
  ('WY','Wyoming')
) as s(code, name)
on conflict (state_code) do nothing;

insert into public.counties (state_code, name, fips, slug, default_tax_rate)
values
  ('GA', 'Fulton', '13121', 'fulton', 30.0),
  ('GA', 'DeKalb', '13089', 'dekalb', 32.0),
  ('GA', 'Gwinnett', '13135', 'gwinnett', 31.0),
  ('GA', 'Cobb', '13067', 'cobb', 29.5)
on conflict (fips) do nothing;

insert into public.app_settings (key, value) values
  ('fee_percent', '35'::jsonb),
  ('rentcast_monthly_limit', '500'::jsonb),
  ('cache_ttl_days', '{"property":180,"valuation":30,"comps":30,"market_stats":30}'::jsonb)
on conflict (key) do nothing;

insert into public.testimonials (name, location, quote, rating, is_sample, published, sort_order) values
  ('Sample Client A', 'Atlanta, GA', 'Placeholder testimonial until real client quotes are added.', 5, true, true, 1),
  ('Sample Client B', 'Marietta, GA', 'Placeholder testimonial until real client quotes are added.', 5, true, true, 2);

insert into public.faqs (question, answer, category, sort_order) values
  ('What is a property tax appeal?', 'A property tax appeal asks the assessor to reconsider your valuation when evidence suggests it is too high.', 'general', 1),
  ('Is there any risk to appealing?', 'In most jurisdictions there is little downside; HRTaxAppeal.com only earns a fee if taxes are reduced.', 'general', 2),
  ('Do I need to re-enroll every year?', 'No. The HRTaxAppeal.com Annual Appeal Program is designed to review your property each year automatically while you remain enrolled.', 'program', 3);

insert into public.authorization_templates (state_code, name, body_html, is_fallback)
values
  ('GA', 'Georgia Agent Authorization', '<p>I authorize HRTaxAppeal.com to file and pursue a property tax appeal on my behalf for the listed property.</p>', false),
  (null, 'Generic Authorization Fallback', '<p>I authorize HRTaxAppeal.com to represent me in property tax appeal matters for the enrolled property.</p>', true);
