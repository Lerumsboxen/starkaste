-- Starkaste: grundschema.
-- Kör i Supabase: SQL Editor -> klistra in -> Run. (Eller med Supabase CLI: supabase db push.)

-- Profiler: en rad per konto, skapas automatiskt vid första inloggningen.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Lerumsboxens medlemslista. Admin lägger till och tar bort e-postadresser.
create table public.members (
  email text primary key check (email = lower(email)),
  note text,
  added_at timestamptz not null default now()
);

-- Dagens pass för Lerumsboxen.
create table public.workouts (
  id bigint generated always as identity primary key,
  day date not null unique,
  title text not null,
  parts text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.members enable row level security;
alter table public.workouts enable row level security;

-- Är den inloggade användaren admin?
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

-- Finns den inloggade användarens e-post på medlemslistan?
create or replace function public.is_member()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.members m
    where m.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Profiler: man ser och ändrar sin egen. Admin ser alla.
create policy "egen profil läsa" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "egen profil ändra" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- Användare får bara ändra sitt visningsnamn, aldrig is_admin eller e-post.
revoke update on public.profiles from anon, authenticated;
grant update (display_name) on public.profiles to authenticated;

-- Medlemslistan: bara admin läser och ändrar.
create policy "admin läser medlemmar" on public.members for select using (public.is_admin());
create policy "admin lägger till medlemmar" on public.members for insert with check (public.is_admin());
create policy "admin tar bort medlemmar" on public.members for delete using (public.is_admin());

-- Dagens pass: medlemmar läser, admin skriver.
create policy "medlemmar läser pass" on public.workouts for select using (public.is_member() or public.is_admin());
create policy "admin skriver pass" on public.workouts for all using (public.is_admin()) with check (public.is_admin());

-- Skapa profil automatiskt när någon loggar in första gången.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, lower(new.email));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Gör dig själv till admin efter första inloggningen (byt adressen):
-- update public.profiles set is_admin = true where email = 'din@adress.se';
