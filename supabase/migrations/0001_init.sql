-- Parlivoa — schéma de synchronisation FACULTATIVE (Palier 2).
-- ⚠️ Non branché dans l'application à ce jour : le client fonctionne 100 % en local (IndexedDB).
-- Principes : aucune donnée sensible (pas d'origine, religion, statut administratif, localisation,
-- contacts, photos, enregistrements vocaux). Row Level Security sur toutes les tables.

create extension if not exists "pgcrypto";

-- Rôles de contenu (administration) — les apprenants n'ont aucun rôle.
create type content_role as enum ('admin', 'editor', 'translator', 'reviewer');
create type translation_status as enum ('draft', 'machine', 'review', 'validated', 'needs_fix');

create table public.members (
  user_id uuid primary key references auth.users on delete cascade,
  role content_role not null,
  locales text[] not null default '{}',          -- langues que la personne peut traduire / relire
  created_at timestamptz not null default now()
);
alter table public.members enable row level security;
create policy "members: lecture de sa ligne" on public.members for select using (auth.uid() = user_id);

create or replace function public.has_role(r content_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where user_id = auth.uid() and (role = r or role = 'admin'));
$$;

-- Sauvegarde de progression : un document JSON par appareil (format parlivoa-export v1),
-- fusionné côté client (engine/sync/merge.ts : union par identifiant, registre idempotent).
create table public.progress (
  user_id uuid not null references auth.users on delete cascade,
  device_id text not null,
  data jsonb not null,
  schema_version int not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, device_id)
);
alter table public.progress enable row level security;
create policy "progress: propriétaire" on public.progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Retours utilisateurs (envoi volontaire uniquement).
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  category text not null check (category in ('translation','pronunciation','instruction','difficulty','graphics','animation','technical','idea')),
  context text check (char_length(context) <= 200),
  message text not null check (char_length(message) <= 2000),
  locale text not null check (locale in ('fr','ne','bo')),
  status text not null default 'new' check (status in ('new','triaged','fixed','wontfix')),
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
create policy "feedback: envoi" on public.feedback for insert with check (user_id is null or auth.uid() = user_id);
create policy "feedback: lecture équipe" on public.feedback for select using (public.has_role('reviewer') or public.has_role('editor'));
create policy "feedback: triage" on public.feedback for update using (public.has_role('editor'));

-- Traductions du contenu pédagogique avec historique de validation.
create table public.translations (
  key text not null,                 -- ex. "v.bonjour", "sc.bakery.1/greet"
  locale text not null check (locale in ('ne','bo')),
  text text not null,
  translit text,
  note text,
  status translation_status not null default 'machine',
  variety text,                      -- variété de tibétain le cas échéant
  updated_by uuid references auth.users,
  validated_by uuid references auth.users,
  updated_at timestamptz not null default now(),
  primary key (key, locale)
);
alter table public.translations enable row level security;
create policy "translations: lecture publique" on public.translations for select using (true);
create policy "translations: traducteurs" on public.translations for insert with check (public.has_role('translator'));
create policy "translations: modification" on public.translations for update using (public.has_role('translator') or public.has_role('reviewer'))
  -- Seul un relecteur (ou admin) peut poser le statut « validated ».
  with check (status <> 'validated' or public.has_role('reviewer'));

create table public.translation_history (
  id bigint generated always as identity primary key,
  key text not null,
  locale text not null,
  old_text text,
  new_text text,
  old_status translation_status,
  new_status translation_status,
  changed_by uuid,
  changed_at timestamptz not null default now()
);
alter table public.translation_history enable row level security;
create policy "history: équipe" on public.translation_history for select using (public.has_role('translator') or public.has_role('reviewer'));

create or replace function public.log_translation() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.translation_history(key, locale, old_text, new_text, old_status, new_status, changed_by)
  values (new.key, new.locale, old.text, new.text, old.status, new.status, auth.uid());
  new.updated_at := now();
  new.updated_by := auth.uid();
  if new.status = 'validated' and (old.status is distinct from 'validated') then new.validated_by := auth.uid(); end if;
  return new;
end $$;
create trigger translations_history before update on public.translations for each row execute function public.log_translation();

-- Coach IA : compteur de dépenses mensuel (plafond appliqué par le Worker, pas par le client).
create table public.ai_usage (
  month text primary key,            -- "2026-12"
  cost_eur numeric(10,4) not null default 0,
  calls int not null default 0
);
alter table public.ai_usage enable row level security; -- aucune policy : accès service_role (Worker) uniquement
