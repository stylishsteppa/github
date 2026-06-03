-- Enable pgcrypto extension for gen_random_bytes
create extension if not exists pgcrypto;

-- Users profile table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  avatar_url text,
  openai_api_key text,
  created_at timestamptz default now()
);

-- Clients table
create table public.clients (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  business_name text not null,
  industry text,
  website text,
  instagram_handle text,
  facebook_page text,
  tiktok_handle text,
  linkedin_page text,
  brand_voice text,
  target_audience text,
  monthly_goal text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Content items table
create table public.content_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  client_id uuid references public.clients(id) on delete cascade,
  file_url text,
  file_type text,
  notes text,
  caption text,
  hook text,
  cta text,
  hashtags text,
  status text default 'Draft' check (status in ('Draft','Needs Edit','Approved','Scheduled','Posted')),
  scheduled_date timestamptz,
  platform text check (platform in ('Instagram','Facebook','TikTok','LinkedIn')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Reports table
create table public.reports (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  client_id uuid references public.clients(id) on delete cascade,
  month int not null,
  year int not null,
  ai_summary text,
  what_worked text,
  what_didnt_work text,
  best_performing_content text,
  audience_insights text,
  recommendations text,
  content_ideas text,
  share_token text unique default encode(gen_random_bytes(16), 'hex'),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Report metrics table
create table public.report_metrics (
  id uuid default gen_random_uuid() primary key,
  report_id uuid references public.reports(id) on delete cascade,
  followers_start int default 0,
  followers_end int default 0,
  reach int default 0,
  impressions int default 0,
  likes int default 0,
  comments int default 0,
  shares int default 0,
  saves int default 0,
  link_clicks int default 0,
  leads int default 0,
  sales int default 0,
  top_post_title text,
  top_post_reach int default 0,
  top_post_engagement int default 0
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.content_items enable row level security;
alter table public.reports enable row level security;
alter table public.report_metrics enable row level security;

-- Profiles RLS policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Clients RLS policies
create policy "Users can view own clients"
  on public.clients for select
  using (auth.uid() = user_id);

create policy "Users can insert own clients"
  on public.clients for insert
  with check (auth.uid() = user_id);

create policy "Users can update own clients"
  on public.clients for update
  using (auth.uid() = user_id);

create policy "Users can delete own clients"
  on public.clients for delete
  using (auth.uid() = user_id);

-- Content items RLS policies
create policy "Users can view own content"
  on public.content_items for select
  using (auth.uid() = user_id);

create policy "Users can insert own content"
  on public.content_items for insert
  with check (auth.uid() = user_id);

create policy "Users can update own content"
  on public.content_items for update
  using (auth.uid() = user_id);

create policy "Users can delete own content"
  on public.content_items for delete
  using (auth.uid() = user_id);

-- Reports RLS policies
create policy "Users can view own reports"
  on public.reports for select
  using (auth.uid() = user_id);

create policy "Users can insert own reports"
  on public.reports for insert
  with check (auth.uid() = user_id);

create policy "Users can update own reports"
  on public.reports for update
  using (auth.uid() = user_id);

create policy "Users can delete own reports"
  on public.reports for delete
  using (auth.uid() = user_id);

-- Public access to reports by share token (client portal)
create policy "Public can view reports by share token"
  on public.reports for select
  using (share_token is not null);

-- Report metrics RLS policies
create policy "Users can view own report metrics"
  on public.report_metrics for select
  using (
    exists (
      select 1 from public.reports
      where reports.id = report_metrics.report_id
      and reports.user_id = auth.uid()
    )
  );

create policy "Users can insert own report metrics"
  on public.report_metrics for insert
  with check (
    exists (
      select 1 from public.reports
      where reports.id = report_metrics.report_id
      and reports.user_id = auth.uid()
    )
  );

create policy "Users can update own report metrics"
  on public.report_metrics for update
  using (
    exists (
      select 1 from public.reports
      where reports.id = report_metrics.report_id
      and reports.user_id = auth.uid()
    )
  );

-- Public can view report metrics via share token
create policy "Public can view report metrics by share token"
  on public.report_metrics for select
  using (
    exists (
      select 1 from public.reports
      where reports.id = report_metrics.report_id
      and reports.share_token is not null
    )
  );

-- Function to handle new user profile creation
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Storage bucket for content files
insert into storage.buckets (id, name, public) values ('content', 'content', true);

-- Storage RLS policies
create policy "Users can upload content"
  on storage.objects for insert
  with check (bucket_id = 'content' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can view own content files"
  on storage.objects for select
  using (bucket_id = 'content' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Public can view content files"
  on storage.objects for select
  using (bucket_id = 'content');

create policy "Users can delete own content files"
  on storage.objects for delete
  using (bucket_id = 'content' and auth.uid()::text = (storage.foldername(name))[1]);
