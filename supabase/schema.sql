-- ============================================================================
-- PrepForge AI — Supabase Schema, Triggers, Indexes & Row-Level Security (RLS)
-- Run this entire script in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

grant usage on schema public to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  headline text not null default 'Technical Interview Candidate',
  location text not null default '',
  target_role text not null default 'Software Engineer',
  github text not null default '',
  bio text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_email on public.profiles (email);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, 'user'), '@', 1)),
    coalesce(new.email, '')
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. INTERVIEWS & ANSWERS
-- ----------------------------------------------------------------------------
create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  overall_score integer not null check (overall_score >= 0 and overall_score <= 100),
  duration_label text not null default '10 mins',
  question_count integer not null default 1 check (question_count >= 1),
  created_at timestamptz not null default now()
);

create index if not exists idx_interviews_user_created
  on public.interviews (user_id, created_at desc);

alter table public.interviews enable row level security;

drop policy if exists "interviews_select_own" on public.interviews;
create policy "interviews_select_own"
  on public.interviews for select
  using (auth.uid() = user_id);

drop policy if exists "interviews_insert_own" on public.interviews;
create policy "interviews_insert_own"
  on public.interviews for insert
  with check (auth.uid() = user_id);

drop policy if exists "interviews_update_own" on public.interviews;
create policy "interviews_update_own"
  on public.interviews for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "interviews_delete_own" on public.interviews;
create policy "interviews_delete_own"
  on public.interviews for delete
  using (auth.uid() = user_id);

create table if not exists public.interview_answers (
  id uuid primary key default gen_random_uuid(),
  interview_id uuid not null references public.interviews(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_key text not null,
  prompt text not null,
  user_answer text not null,
  score integer not null check (score >= 0 and score <= 100),
  feedback text not null,
  strengths text[] not null default '{}',
  weaknesses text[] not null default '{}',
  ideal_answer text not null default '',
  tips text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_interview_answers_interview
  on public.interview_answers (interview_id);

create index if not exists idx_interview_answers_user
  on public.interview_answers (user_id, created_at desc);

alter table public.interview_answers enable row level security;

drop policy if exists "interview_answers_select_own" on public.interview_answers;
create policy "interview_answers_select_own"
  on public.interview_answers for select
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.interviews i
      where i.id = interview_id and i.user_id = auth.uid()
    )
  );

drop policy if exists "interview_answers_insert_own" on public.interview_answers;
create policy "interview_answers_insert_own"
  on public.interview_answers for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.interviews i
      where i.id = interview_id and i.user_id = auth.uid()
    )
  );

drop policy if exists "interview_answers_delete_own" on public.interview_answers;
create policy "interview_answers_delete_own"
  on public.interview_answers for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3. BOOKMARKS (Deduplicated per user + resource_id)
-- ----------------------------------------------------------------------------
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resource_id text not null,
  resource_type text not null check (resource_type in ('guide', 'question', 'resource')),
  title text not null,
  category text not null,
  summary text not null default '',
  target_path text not null default '/guides',
  created_at timestamptz not null default now(),
  unique (user_id, resource_id)
);

create index if not exists idx_bookmarks_user_created
  on public.bookmarks (user_id, created_at desc);

alter table public.bookmarks enable row level security;

drop policy if exists "bookmarks_select_own" on public.bookmarks;
create policy "bookmarks_select_own"
  on public.bookmarks for select
  using (auth.uid() = user_id);

drop policy if exists "bookmarks_insert_own" on public.bookmarks;
create policy "bookmarks_insert_own"
  on public.bookmarks for insert
  with check (auth.uid() = user_id);

drop policy if exists "bookmarks_delete_own" on public.bookmarks;
create policy "bookmarks_delete_own"
  on public.bookmarks for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. ASSESSMENT RESULTS & CERTIFICATES
-- ----------------------------------------------------------------------------
create table if not exists public.assessment_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null,
  track_name text not null,
  category text not null,
  score_percent integer not null check (score_percent >= 0 and score_percent <= 100),
  correct_count integer not null check (correct_count >= 0),
  total_questions integer not null check (total_questions >= 1),
  passed boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_assessment_results_user
  on public.assessment_results (user_id, created_at desc);

alter table public.assessment_results enable row level security;

drop policy if exists "assessment_results_select_own" on public.assessment_results;
create policy "assessment_results_select_own"
  on public.assessment_results for select
  using (auth.uid() = user_id);

drop policy if exists "assessment_results_insert_own" on public.assessment_results;
create policy "assessment_results_insert_own"
  on public.assessment_results for insert
  with check (auth.uid() = user_id);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  assessment_result_id uuid references public.assessment_results(id) on delete set null,
  track_id text not null,
  track_name text not null,
  student_name text not null,
  score_percent integer not null check (score_percent >= 75 and score_percent <= 100),
  issued_at timestamptz not null default now(),
  unique (user_id, track_id)
);

create index if not exists idx_certificates_user
  on public.certificates (user_id, issued_at desc);

alter table public.certificates enable row level security;

drop policy if exists "certificates_select_own" on public.certificates;
create policy "certificates_select_own"
  on public.certificates for select
  using (auth.uid() = user_id);

drop policy if exists "certificates_insert_own" on public.certificates;
create policy "certificates_insert_own"
  on public.certificates for insert
  with check (auth.uid() = user_id and score_percent >= 75);

drop policy if exists "certificates_update_own" on public.certificates;
create policy "certificates_update_own"
  on public.certificates for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and score_percent >= 75);

-- ----------------------------------------------------------------------------
-- 5. PUBLIC CONTESTS & USER REGISTRATIONS (Kept Separate & Scoped)
-- ----------------------------------------------------------------------------
create table if not exists public.contests (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references auth.users(id) on delete set null,
  title text not null,
  category text not null,
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  status text not null check (status in ('upcoming', 'archived')),
  schedule_label text not null,
  duration_label text not null,
  instructions text[] not null default '{}',
  rules text[] not null default '{}',
  sample_problems jsonb not null default '[]'::jsonb,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_contests_status_created
  on public.contests (status, created_at desc);

alter table public.contests enable row level security;

drop policy if exists "contests_select_public_or_owner" on public.contests;
create policy "contests_select_public_or_owner"
  on public.contests for select
  using (is_public = true or auth.uid() = created_by);

drop policy if exists "contests_insert_authenticated_owner" on public.contests;
create policy "contests_insert_authenticated_owner"
  on public.contests for insert
  with check (auth.uid() is not null and auth.uid() = created_by);

drop policy if exists "contests_update_owner" on public.contests;
create policy "contests_update_owner"
  on public.contests for update
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

drop policy if exists "contests_delete_owner" on public.contests;
create policy "contests_delete_owner"
  on public.contests for delete
  using (auth.uid() = created_by);

create table if not exists public.contest_registrations (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid not null references public.contests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (contest_id, user_id)
);

create index if not exists idx_contest_regs_user
  on public.contest_registrations (user_id);

alter table public.contest_registrations enable row level security;

drop policy if exists "contest_regs_select_own" on public.contest_registrations;
create policy "contest_regs_select_own"
  on public.contest_registrations for select
  using (auth.uid() = user_id);

drop policy if exists "contest_regs_insert_own" on public.contest_registrations;
create policy "contest_regs_insert_own"
  on public.contest_registrations for insert
  with check (auth.uid() = user_id);

drop policy if exists "contest_regs_delete_own" on public.contest_registrations;
create policy "contest_regs_delete_own"
  on public.contest_registrations for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 6. CONTEST SUBMISSIONS & RESULTS (User-scoped private submissions)
-- ----------------------------------------------------------------------------
create table if not exists public.contest_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  contest_key text not null,
  contest_title text not null,
  category text not null,
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  total_questions integer not null check (total_questions >= 1),
  solved_count integer not null check (solved_count >= 0),
  score_percent integer not null check (score_percent >= 0 and score_percent <= 100),
  points_earned integer not null check (points_earned >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  answers jsonb not null default '[]'::jsonb,
  submitted_at timestamptz not null default now()
);

create index if not exists idx_contest_submissions_user
  on public.contest_submissions (user_id, submitted_at desc);

create index if not exists idx_contest_submissions_contest
  on public.contest_submissions (contest_key, score_percent desc);

alter table public.contest_submissions enable row level security;

drop policy if exists "contest_submissions_select_own" on public.contest_submissions;
create policy "contest_submissions_select_own"
  on public.contest_submissions for select
  using (auth.uid() = user_id);

drop policy if exists "contest_submissions_insert_own" on public.contest_submissions;
create policy "contest_submissions_insert_own"
  on public.contest_submissions for insert
  with check (auth.uid() = user_id);

drop policy if exists "contest_submissions_delete_own" on public.contest_submissions;
create policy "contest_submissions_delete_own"
  on public.contest_submissions for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 7. LEARNING PLAN PROGRESS (User-scoped enrolled plans & completed tasks)
-- ----------------------------------------------------------------------------
create table if not exists public.learning_plan_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enrolled_plan_ids text[] not null default '{"kit-faang-30","kit-fullstack","kit-cs-sprint"}',
  completed_kit_topics text[] not null default '{}',
  completed_guide_topics text[] not null default '{}',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_learning_plan_progress_updated_at on public.learning_plan_progress;
create trigger trg_learning_plan_progress_updated_at
  before update on public.learning_plan_progress
  for each row
  execute function public.set_updated_at();

alter table public.learning_plan_progress enable row level security;

drop policy if exists "learning_plan_progress_select_own" on public.learning_plan_progress;
create policy "learning_plan_progress_select_own"
  on public.learning_plan_progress for select
  using (auth.uid() = user_id);

drop policy if exists "learning_plan_progress_insert_own" on public.learning_plan_progress;
create policy "learning_plan_progress_insert_own"
  on public.learning_plan_progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "learning_plan_progress_update_own" on public.learning_plan_progress;
create policy "learning_plan_progress_update_own"
  on public.learning_plan_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 8. AGGREGATED PUBLIC LEADERBOARD RPC (Exposes only non-PII standings)
-- ----------------------------------------------------------------------------
create or replace function public.get_platform_leaderboard()
returns table (
  user_id uuid,
  display_name text,
  primary_track text,
  total_points integer,
  solved_count integer,
  contests_completed integer,
  interviews_completed integer,
  assessments_passed integer,
  accuracy_percent integer
)
language sql
security definer
set search_path = public
as $$
  with contest_agg as (
    select
      cs.user_id,
      count(*)::integer as contests_completed,
      coalesce(sum(cs.points_earned), 0)::integer as contest_points,
      coalesce(sum(cs.solved_count), 0)::integer as contest_solved,
      avg(cs.score_percent) as avg_contest_score
    from public.contest_submissions cs
    group by cs.user_id
  ),
  interview_agg as (
    select
      i.user_id,
      count(*) filter (where i.overall_score > 0)::integer as interviews_completed,
      avg(i.overall_score) filter (where i.overall_score > 0) as avg_interview_score,
      (array_agg(i.category order by i.created_at desc))[1] as latest_track
    from public.interviews i
    group by i.user_id
  ),
  solved_ans_agg as (
    select
      ia.user_id,
      count(*) filter (where ia.score >= 60)::integer as interview_solved
    from public.interview_answers ia
    group by ia.user_id
  ),
  assess_agg as (
    select
      ar.user_id,
      count(*) filter (where ar.passed = true)::integer as assessments_passed,
      avg(ar.score_percent) as avg_assessment_score
    from public.assessment_results ar
    group by ar.user_id
  )
  select
    p.id as user_id,
    coalesce(nullif(trim(p.full_name), ''), 'Candidate') as display_name,
    coalesce(nullif(trim(p.target_role), ''), ia.latest_track, 'General Engineering') as primary_track,
    (
      coalesce(ca.contest_points, 0) +
      coalesce(sa.interview_solved, 0) * 25 +
      coalesce(aa.assessments_passed, 0) * 60
    )::integer as total_points,
    (coalesce(ca.contest_solved, 0) + coalesce(sa.interview_solved, 0))::integer as solved_count,
    coalesce(ca.contests_completed, 0)::integer as contests_completed,
    coalesce(ia.interviews_completed, 0)::integer as interviews_completed,
    coalesce(aa.assessments_passed, 0)::integer as assessments_passed,
    coalesce(
      round(
        coalesce(ca.avg_contest_score, ia.avg_interview_score, aa.avg_assessment_score, 0)
      )::integer,
      0
    ) as accuracy_percent
  from public.profiles p
  left join contest_agg ca on ca.user_id = p.id
  left join interview_agg ia on ia.user_id = p.id
  left join solved_ans_agg sa on sa.user_id = p.id
  left join assess_agg aa on aa.user_id = p.id
  where (
    coalesce(ca.contests_completed, 0) > 0
    or coalesce(ia.interviews_completed, 0) > 0
    or coalesce(sa.interview_solved, 0) > 0
    or coalesce(aa.assessments_passed, 0) > 0
  )
  order by total_points desc, solved_count desc, accuracy_percent desc;
$$;

grant execute on function public.get_platform_leaderboard() to anon, authenticated;

-- Explicit table grants for authenticated users (RLS still restricts every row to owner)
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.interviews to authenticated;
grant select, insert, delete on public.interview_answers to authenticated;
grant select, insert, delete on public.bookmarks to authenticated;
grant select, insert on public.assessment_results to authenticated;
grant select, insert, update on public.certificates to authenticated;
grant select, insert, update, delete on public.contests to authenticated;
grant select, insert, delete on public.contest_registrations to authenticated;
grant select, insert, delete on public.contest_submissions to authenticated;
grant select, insert, update on public.learning_plan_progress to authenticated;
