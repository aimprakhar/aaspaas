-- ============================================================================
-- Aaspaas database schema for Supabase (Postgres)
-- ----------------------------------------------------------------------------
-- Run this whole file once in your Supabase project's SQL Editor.
-- Safe to re-run: most statements use IF NOT EXISTS / OR REPLACE / ON CONFLICT.
-- ============================================================================

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. PROFILES
-- ----------------------------------------------------------------------------
-- One row per person — both real registered accounts and the 14 seed/demo
-- profiles the app ships with. Real accounts have `phone` set and their `id`
-- matches their auth.users id (wired by the trigger below). Seed accounts
-- have `is_seed = true`, no phone, and no matching auth.users row — so they
-- can never log in, only ever be viewed, exactly like before.
-- Passwords are NEVER stored here — Supabase Auth handles that separately
-- and securely (real hashing, not the toy obfuscation the old prototype used).
-- ============================================================================
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  phone text unique,
  name text not null,
  category text,
  gender text check (gender in ('Male', 'Female')),
  diet_cooked text check (diet_cooked in ('Veg', 'Non-Veg', 'Both')),
  languages text[] not null default '{}',
  bio text,
  price text,
  rating numeric not null default 5.0,
  verified boolean not null default false,
  avatar_photo text,
  gallery text[] not null default '{}',
  lat double precision,
  lng double precision,
  onboarded boolean not null default false,
  is_admin boolean not null default false,
  is_seed boolean not null default false,
  created_at timestamptz not null default now()
);

-- Auto-create a bare profile row the moment someone signs up via Supabase
-- Auth, using the name/phone passed in as signup metadata. Onboarding then
-- fills in the rest with a normal UPDATE.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, phone, name)
  values (
    new.id,
    new.raw_user_meta_data ->> 'phone',
    coalesce(new.raw_user_meta_data ->> 'name', 'New user')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Helper used throughout RLS policies below.
create or replace function is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((select p.is_admin from profiles p where p.id = auth.uid()), false);
$$;

-- ============================================================================
-- 2. GROUPS + MEMBERSHIP
-- ============================================================================
create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  tags text[] not null default '{}',
  cover_seed text,
  owner_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists group_members (
  group_id uuid not null references groups(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists group_join_requests (
  group_id uuid not null references groups(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists group_invites (
  group_id uuid not null references groups(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

-- ============================================================================
-- 3. POSTS, LIKES, COMMENTS, SAVES
-- ============================================================================
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references profiles(id) on delete cascade,
  group_id uuid references groups(id) on delete cascade,
  text text,
  image text,
  created_at timestamptz not null default now()
);

create table if not exists post_likes (
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  author_id uuid not null references profiles(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);

create table if not exists post_saves (
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- ============================================================================
-- 4. CALLBACK REQUESTS
-- ============================================================================
create table if not exists callback_requests (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references profiles(id) on delete cascade,
  to_user_id uuid not null references profiles(id) on delete cascade,
  message text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 5. CHAT: CONVERSATIONS + MESSAGES
-- ============================================================================
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  participant_a uuid not null references profiles(id) on delete cascade,
  participant_b uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- One conversation per unordered pair of people, regardless of who started it.
create unique index if not exists conversations_pair_idx
  on conversations (least(participant_a, participant_b), greatest(participant_a, participant_b));

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id uuid not null references profiles(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 6. BANNERS (admin-managed)
-- ============================================================================
create table if not exists banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  color text not null default '#0F4C4C',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 7. ROW LEVEL SECURITY
-- ----------------------------------------------------------------------------
-- Guiding rules, matching what the app already promises people:
--  - Guests (anon) can read public directory/feed/group/banner data.
--  - Everyone's exact write access is limited to their own rows.
--  - Private data (saved posts, DMs, who-requested-what) is only visible to
--    the people involved, plus admins.
--  - Multi-step group actions (join/invite/accept/decline) go through the
--    RPC functions below rather than raw table access, so the rules for
--    "only the owner can accept a request" live in one place.
-- ============================================================================

alter table profiles enable row level security;
alter table groups enable row level security;
alter table group_members enable row level security;
alter table group_join_requests enable row level security;
alter table group_invites enable row level security;
alter table posts enable row level security;
alter table post_likes enable row level security;
alter table post_comments enable row level security;
alter table post_saves enable row level security;
alter table callback_requests enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table banners enable row level security;

-- profiles: public directory, self-editable
drop policy if exists "profiles are publicly readable" on profiles;
create policy "profiles are publicly readable" on profiles for select using (true);
drop policy if exists "users can update their own profile" on profiles;
create policy "users can update their own profile" on profiles for update using (auth.uid() = id);

-- groups: public, owner-writable
drop policy if exists "groups are publicly readable" on groups;
create policy "groups are publicly readable" on groups for select using (true);
drop policy if exists "users can create groups" on groups;
create policy "users can create groups" on groups for insert with check (auth.uid() = owner_id);
drop policy if exists "owners can update their group" on groups;
create policy "owners can update their group" on groups for update using (auth.uid() = owner_id);
drop policy if exists "owners can delete their group" on groups;
create policy "owners can delete their group" on groups for delete using (auth.uid() = owner_id);

-- group_members: public read (member lists are shown to everyone); writes
-- only via "leave" (self-delete) or the RPC functions below.
drop policy if exists "group members are publicly readable" on group_members;
create policy "group members are publicly readable" on group_members for select using (true);
drop policy if exists "users can leave a group" on group_members;
create policy "users can leave a group" on group_members for delete using (auth.uid() = user_id);

-- group_join_requests / group_invites: readable (owners need to see them;
-- admins need full visibility); all writes happen through RPCs only.
drop policy if exists "join requests are readable" on group_join_requests;
create policy "join requests are readable" on group_join_requests for select using (true);
drop policy if exists "invites are readable" on group_invites;
create policy "invites are readable" on group_invites for select using (true);

-- posts: public read, author-writable
drop policy if exists "posts are publicly readable" on posts;
create policy "posts are publicly readable" on posts for select using (true);
drop policy if exists "users can create posts" on posts;
create policy "users can create posts" on posts for insert with check (auth.uid() = author_id);
drop policy if exists "authors can delete their posts" on posts;
create policy "authors can delete their posts" on posts for delete using (auth.uid() = author_id);

-- likes/comments: public read, self-writable
drop policy if exists "likes are publicly readable" on post_likes;
create policy "likes are publicly readable" on post_likes for select using (true);
drop policy if exists "users can like posts" on post_likes;
create policy "users can like posts" on post_likes for insert with check (auth.uid() = user_id);
drop policy if exists "users can unlike posts" on post_likes;
create policy "users can unlike posts" on post_likes for delete using (auth.uid() = user_id);

drop policy if exists "comments are publicly readable" on post_comments;
create policy "comments are publicly readable" on post_comments for select using (true);
drop policy if exists "users can comment" on post_comments;
create policy "users can comment" on post_comments for insert with check (auth.uid() = author_id);

-- saves: private bookmark list — only the saver (or an admin) can see it
drop policy if exists "users see their own saves" on post_saves;
create policy "users see their own saves" on post_saves for select using (auth.uid() = user_id or is_admin());
drop policy if exists "users can save posts" on post_saves;
create policy "users can save posts" on post_saves for insert with check (auth.uid() = user_id);
drop policy if exists "users can unsave posts" on post_saves;
create policy "users can unsave posts" on post_saves for delete using (auth.uid() = user_id);

-- callback requests: only sender, recipient, or admin can see a given request
drop policy if exists "participants can read requests" on callback_requests;
create policy "participants can read requests" on callback_requests for select
  using (auth.uid() = from_user_id or auth.uid() = to_user_id or is_admin());
drop policy if exists "users can send requests" on callback_requests;
create policy "users can send requests" on callback_requests for insert
  with check (auth.uid() = from_user_id);
drop policy if exists "recipients can respond" on callback_requests;
create policy "recipients can respond" on callback_requests for update
  using (auth.uid() = to_user_id);

-- conversations & messages: participants (or admin) only
drop policy if exists "participants can read conversations" on conversations;
create policy "participants can read conversations" on conversations for select
  using (auth.uid() = participant_a or auth.uid() = participant_b or is_admin());
drop policy if exists "users can start conversations" on conversations;
create policy "users can start conversations" on conversations for insert
  with check (auth.uid() = participant_a or auth.uid() = participant_b);

drop policy if exists "participants can read messages" on messages;
create policy "participants can read messages" on messages for select
  using (
    is_admin() or exists (
      select 1 from conversations c
      where c.id = messages.conversation_id
        and (c.participant_a = auth.uid() or c.participant_b = auth.uid())
    )
  );
drop policy if exists "participants can send messages" on messages;
create policy "participants can send messages" on messages for insert
  with check (
    auth.uid() = sender_id and exists (
      select 1 from conversations c
      where c.id = messages.conversation_id
        and (c.participant_a = auth.uid() or c.participant_b = auth.uid())
    )
  );

-- banners: public read, admin-only write
drop policy if exists "banners are publicly readable" on banners;
create policy "banners are publicly readable" on banners for select using (true);
drop policy if exists "admins manage banners" on banners;
create policy "admins manage banners" on banners for all using (is_admin()) with check (is_admin());

-- ============================================================================
-- 8. RPC FUNCTIONS
-- ----------------------------------------------------------------------------
-- SECURITY DEFINER functions encapsulate multi-step / permission-sensitive
-- actions so the client never needs direct write access to the join-request
-- and invite tables.
-- ============================================================================

create or replace function request_to_join_group(p_group_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from group_members where group_id = p_group_id and user_id = auth.uid()) then
    return; -- already a member
  end if;
  insert into group_join_requests (group_id, user_id)
  values (p_group_id, auth.uid())
  on conflict do nothing;
end;
$$;

create or replace function respond_to_join_request(p_group_id uuid, p_user_id uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from groups where id = p_group_id and owner_id = auth.uid()) then
    raise exception 'Only the group owner can respond to join requests';
  end if;
  delete from group_join_requests where group_id = p_group_id and user_id = p_user_id;
  if p_accept then
    insert into group_members (group_id, user_id) values (p_group_id, p_user_id) on conflict do nothing;
  end if;
end;
$$;

create or replace function invite_to_group(p_group_id uuid, p_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from groups where id = p_group_id and owner_id = auth.uid()) then
    raise exception 'Only the group owner can invite people';
  end if;
  if exists (select 1 from group_members where group_id = p_group_id and user_id = p_user_id) then
    return;
  end if;
  insert into group_invites (group_id, user_id) values (p_group_id, p_user_id) on conflict do nothing;
end;
$$;

-- For a real invited person to accept/decline their own invite.
create or replace function respond_to_own_invite(p_group_id uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from group_invites where group_id = p_group_id and user_id = auth.uid();
  if p_accept then
    insert into group_members (group_id, user_id) values (p_group_id, auth.uid()) on conflict do nothing;
  end if;
end;
$$;

-- Demo-only convenience: since seed profiles have no real login, the group
-- owner can simulate how a seed invitee would have responded, so the invite
-- flow stays fully testable even without 14 real logged-in people.
create or replace function simulate_invite_response(p_group_id uuid, p_user_id uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from groups where id = p_group_id and owner_id = auth.uid()) then
    raise exception 'Only the group owner can do this';
  end if;
  delete from group_invites where group_id = p_group_id and user_id = p_user_id;
  if p_accept then
    insert into group_members (group_id, user_id) values (p_group_id, p_user_id) on conflict do nothing;
  end if;
end;
$$;

create or replace function toggle_post_like(p_post_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare liked boolean;
begin
  if exists (select 1 from post_likes where post_id = p_post_id and user_id = auth.uid()) then
    delete from post_likes where post_id = p_post_id and user_id = auth.uid();
    liked := false;
  else
    insert into post_likes (post_id, user_id) values (p_post_id, auth.uid());
    liked := true;
  end if;
  return liked;
end;
$$;

create or replace function toggle_post_save(p_post_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare saved boolean;
begin
  if exists (select 1 from post_saves where post_id = p_post_id and user_id = auth.uid()) then
    delete from post_saves where post_id = p_post_id and user_id = auth.uid();
    saved := false;
  else
    insert into post_saves (post_id, user_id) values (p_post_id, auth.uid());
    saved := true;
  end if;
  return saved;
end;
$$;

create or replace function get_or_create_conversation(p_other_user uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare conv_id uuid;
begin
  select id into conv_id from conversations
  where least(participant_a, participant_b) = least(auth.uid(), p_other_user)
    and greatest(participant_a, participant_b) = greatest(auth.uid(), p_other_user);

  if conv_id is null then
    insert into conversations (participant_a, participant_b)
    values (auth.uid(), p_other_user)
    returning id into conv_id;
  end if;

  return conv_id;
end;
$$;

grant execute on function request_to_join_group(uuid) to authenticated;
grant execute on function respond_to_join_request(uuid, uuid, boolean) to authenticated;
grant execute on function invite_to_group(uuid, uuid) to authenticated;
grant execute on function respond_to_own_invite(uuid, boolean) to authenticated;
grant execute on function simulate_invite_response(uuid, uuid, boolean) to authenticated;
grant execute on function toggle_post_like(uuid) to authenticated;
grant execute on function toggle_post_save(uuid) to authenticated;
grant execute on function get_or_create_conversation(uuid) to authenticated;

-- ============================================================================
-- 9. STORAGE (profile photos, gallery images, post images)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media is publicly readable" on storage.objects;
create policy "media is publicly readable" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "users can upload to their own folder" on storage.objects;
create policy "users can upload to their own folder" on storage.objects
  for insert with check (
    bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "users can update their own files" on storage.objects;
create policy "users can update their own files" on storage.objects
  for update using (
    bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "users can delete their own files" on storage.objects;
create policy "users can delete their own files" on storage.objects
  for delete using (
    bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================================
-- Done. Next: run seed.sql to load the 14 demo profiles + sample posts/
-- groups/banners, then see the README for creating your admin account.
-- ============================================================================
