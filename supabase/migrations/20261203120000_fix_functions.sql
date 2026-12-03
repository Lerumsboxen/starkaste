-- Reparation: funktioner, regler och profiltrigger från grundschemat.
-- Kör i Supabase: SQL Editor -> New query -> klistra in -> Run.
-- (Inte i DB Pro: den delar upp skriptet vid semikolon och förstör funktionerna.)
-- Skriptet går att köra flera gånger.

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

create or replace function public.is_member()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.members m
    where m.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

drop policy if exists "egen profil läsa" on public.profiles;
drop policy if exists "egen profil ändra" on public.profiles;
drop policy if exists "admin läser medlemmar" on public.members;
drop policy if exists "admin lägger till medlemmar" on public.members;
drop policy if exists "admin tar bort medlemmar" on public.members;
drop policy if exists "medlemmar läser pass" on public.workouts;
drop policy if exists "admin skriver pass" on public.workouts;

create policy "egen profil läsa" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "egen profil ändra" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from anon, authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "admin läser medlemmar" on public.members for select using (public.is_admin());
create policy "admin lägger till medlemmar" on public.members for insert with check (public.is_admin());
create policy "admin tar bort medlemmar" on public.members for delete using (public.is_admin());

create policy "medlemmar läser pass" on public.workouts for select using (public.is_member() or public.is_admin());
create policy "admin skriver pass" on public.workouts for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, lower(new.email))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiler för konton som skapades innan triggern fanns.
insert into public.profiles (id, email)
select u.id, lower(u.email) from auth.users u
on conflict (id) do nothing;

-- Behörigheter för appen. Nya Supabase-projekt ger inte inloggade användare tillgång
-- till nya tabeller och funktioner automatiskt. Raderna skyddas fortfarande av reglerna ovan (RLS).
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.members, public.workouts to authenticated;
grant insert, delete on public.members to authenticated;
grant insert, update, delete on public.workouts to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant execute on function public.is_admin(), public.is_member() to anon, authenticated;

-- Säg åt Supabase API att läsa in de nya funktionerna direkt.
notify pgrst, 'reload schema';

-- Kontroll: ska visa två rader, is_admin och is_member.
select proname from pg_proc where pronamespace = 'public'::regnamespace and proname in ('is_admin', 'is_member');
