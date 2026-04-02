-- ============================================
-- PRODUCT LAUNCH AI - COMPLETE DATABASE SCHEMA
-- Run this in Supabase SQL Editor
-- ============================================

-- USERS
create table public.users (
  id uuid references auth.users(id) primary key,
  email text unique not null,
  full_name text,
  username text unique,
  avatar_url text,
  role text default 'founder' check (role in ('founder','investor','admin')),
  company_name text,
  bio text,
  linkedin_url text,
  created_at timestamptz default now()
);

-- PROJECTS
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  idea_title text not null,
  idea_description text,
  industry text,
  target_market text,
  budget_range text,
  status text default 'pending' check (status in ('pending','running','completed','failed')),
  is_public boolean default false,
  score numeric default 0,
  created_at timestamptz default now()
);

-- AGENT OUTPUTS
create table public.agent_outputs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  agent_name text not null,
  agent_display_name text,
  phase text,
  output_json jsonb,
  confidence numeric default 80,
  created_at timestamptz default now(),
  unique(project_id, agent_name)
);

-- CONVERSATIONS (agent debates)
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  from_agent text,
  to_agent text,
  message text,
  type text default 'normal' check (type in ('normal','debate','resolution','stress_test')),
  round integer default 1,
  created_at timestamptz default now()
);

-- REPORTS
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  pdf_url text,
  excel_url text,
  summary text,
  success_score numeric,
  vc_score numeric,
  created_at timestamptz default now()
);

-- SAVED STARTUPS (investors)
create table public.saved_startups (
  id uuid primary key default gen_random_uuid(),
  investor_id uuid references public.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  created_at timestamptz default now(),
  unique(investor_id, project_id)
);

-- MESSAGES (founder ↔ investor)
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.users(id) on delete cascade,
  receiver_id uuid references public.users(id) on delete cascade,
  project_id uuid references public.projects(id),
  content text not null,
  read boolean default false,
  created_at timestamptz default now()
);

-- BATTLE ARENA
create table public.battle_arena (
  id uuid primary key default gen_random_uuid(),
  project_a_id uuid references public.projects(id),
  project_b_id uuid references public.projects(id),
  votes_a integer default 0,
  votes_b integer default 0,
  winner_id uuid references public.projects(id),
  ends_at timestamptz,
  created_at timestamptz default now()
);

-- IDEA FEED
create table public.idea_feed (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade unique,
  likes integer default 0,
  comments_count integer default 0,
  is_featured boolean default false,
  created_at timestamptz default now()
);

-- FEED COMMENTS
create table public.feed_comments (
  id uuid primary key default gen_random_uuid(),
  feed_id uuid references public.idea_feed(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);

-- AI CO-FOUNDER MEMORY
create table public.cofounder_memory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade unique,
  project_id uuid references public.projects(id),
  memory_json jsonb default '{}',
  updated_at timestamptz default now()
);

-- CHECKLISTS
create table public.checklists (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade unique,
  items_json jsonb default '[]',
  completed_count integer default 0,
  created_at timestamptz default now()
);

-- NOTIFICATIONS
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  type text,
  message text,
  read boolean default false,
  link text,
  created_at timestamptz default now()
);

-- BADGES
create table public.badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  badge_type text,
  earned_at timestamptz default now()
);

-- TEAM MEMBERS
create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  role text default 'member',
  accepted boolean default false,
  invited_at timestamptz default now(),
  unique(project_id, user_id)
);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
alter table public.users enable row level security;
alter table public.projects enable row level security;
alter table public.agent_outputs enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

create policy "Users read own" on public.users for select using (auth.uid() = id);
create policy "Users update own" on public.users for update using (auth.uid() = id);
create policy "Projects owner" on public.projects for all using (auth.uid() = user_id);
create policy "Projects public read" on public.projects for select using (is_public = true);
create policy "Agent outputs owner" on public.agent_outputs for select
  using (project_id in (select id from public.projects where user_id = auth.uid()));
create policy "Messages own" on public.messages for select
  using (sender_id = auth.uid() or receiver_id = auth.uid());
create policy "Notifications own" on public.notifications for select using (user_id = auth.uid());
