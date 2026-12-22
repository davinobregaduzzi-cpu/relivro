-- ReLivro: extensões, tabelas, índices e gatilhos.
create schema if not exists extensions;
create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- Funções internas ficam fora do schema exposto pela API.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

-- ───────────── Utilitários de texto e ISBN ─────────────
create or replace function private.norm(t text) returns text
language sql immutable parallel safe set search_path = '' as $$
  select btrim(regexp_replace(lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(t,''))), '[^a-z0-9]+', ' ', 'g'))
$$;

-- Aceita ISBN-10 ou ISBN-13 com qualquer pontuação e devolve ISBN-13. NULL se for inválido.
create or replace function private.isbn13(t text) returns text
language plpgsql immutable parallel safe set search_path = '' as $$
declare s text := upper(regexp_replace(coalesce(t,''), '[^0-9Xx]', '', 'g')); soma int := 0; i int; d int;
begin
  if s ~ '^[0-9]{9}[0-9X]$' then
    for i in 1..10 loop
      d := case when substr(s,i,1) = 'X' then 10 else substr(s,i,1)::int end;
      soma := soma + d * (11 - i);
    end loop;
    if soma % 11 <> 0 then return null; end if;
    s := '978' || substr(s,1,9); soma := 0;
    for i in 1..12 loop soma := soma + substr(s,i,1)::int * (case when i % 2 = 1 then 1 else 3 end); end loop;
    return s || ((10 - soma % 10) % 10)::text;
  elsif s ~ '^97[89][0-9]{10}$' then
    for i in 1..13 loop soma := soma + substr(s,i,1)::int * (case when i % 2 = 1 then 1 else 3 end); end loop;
    if soma % 10 = 0 then return s; end if;
  end if;
  return null;
end $$;

create or replace function private.slugify(t text) returns text
language sql immutable parallel safe set search_path = '' as $$
  select btrim(left(replace(private.norm(t), ' ', '-'), 70), '-')
$$;

create or replace function private.is_grade(g text) returns boolean
language sql immutable parallel safe set search_path = '' as $$
  select g in ('infantil-1','infantil-2','infantil-3','infantil-4','infantil-5',
    '1-ano','2-ano','3-ano','4-ano','5-ano','6-ano','7-ano','8-ano','9-ano',
    '1-serie','2-serie','3-serie')
$$;

create or replace function private.touch() returns trigger
language plpgsql set search_path = '' as $$ begin new.updated_at := now(); return new; end $$;

-- ───────────── Usuários ─────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 80),
  bio text check (char_length(bio) <= 400),
  neighborhood text check (char_length(neighborhood) <= 60),
  suspended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_touch before update on public.profiles for each row execute function private.touch();

-- O WhatsApp fica separado: nunca é legível em massa pela API.
create table public.profile_contacts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  whatsapp text not null check (whatsapp ~ '^55[1-9][0-9]9[0-9]{8}$'),
  updated_at timestamptz not null default now()
);
create trigger contacts_touch before update on public.profile_contacts for each row execute function private.touch();

create table public.admins (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()))
$$;
create or replace function private.is_active_user(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = uid and p.suspended_at is null)
$$;

create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n text := btrim(coalesce(nullif(new.raw_user_meta_data->>'name',''), new.raw_user_meta_data->>'full_name', ''));
begin
  if char_length(n) < 2 then n := 'Leitor do ReLivro'; end if;
  insert into public.profiles (id, name) values (new.id, left(n, 80)) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

-- ───────────── Escolas e listas ─────────────
create table public.schools (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(btrim(name)) between 3 and 140),
  network text not null check (network in ('municipal','estadual','federal','particular')),
  address text check (char_length(address) <= 200),
  neighborhood text check (char_length(neighborhood) <= 80),
  phone text check (char_length(phone) <= 40),
  website text check (website ~ '^https?://'),
  grades text[] not null default '{}',
  stages text[] not null default '{}' check (stages <@ array['infantil','fundamental-1','fundamental-2','medio']),
  -- Situação da lista quando NÃO há uma publicada para o ano corrente.
  list_status text not null default 'nao_encontrada' check (list_status in ('nao_encontrada','solicitar')),
  list_status_note text check (char_length(list_status_note) <= 500),
  list_page_url text check (list_page_url ~ '^https?://'),
  data_source_url text check (data_source_url ~ '^https?://'),
  verified_at date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index schools_network_idx on public.schools (network) where is_active;
create trigger schools_touch before update on public.schools for each row execute function private.touch();

create table public.school_lists (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  school_year int not null check (school_year between 2020 and 2100),
  grade text not null check (private.is_grade(grade)),
  grade_label text check (char_length(grade_label) <= 80),
  variant text not null default '' check (char_length(variant) <= 80),
  source_url text check (source_url ~ '^https?://'),
  -- 'completa' = todos os itens transcritos; 'parcial' = só o que pôde ser lido; 'link' = só a fonte.
  transcription text not null default 'completa' check (transcription in ('completa','parcial','link')),
  notes text check (char_length(notes) <= 1000),
  is_published boolean not null default false,
  last_verified_at date,
  copied_from uuid references public.school_lists(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, school_year, grade, variant),
  -- Regra central: nada vai ao ar sem fonte oficial e data de conferência.
  constraint lista_publicada_exige_fonte check (not is_published or (source_url is not null and last_verified_at is not null))
);
create trigger lists_touch before update on public.school_lists for each row execute function private.touch();

create table public.list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.school_lists(id) on delete cascade,
  position int not null default 0,
  kind text not null check (kind in ('livro','material')),
  title text not null check (char_length(btrim(title)) between 1 and 300),
  author text check (char_length(author) <= 200),
  publisher text check (char_length(publisher) <= 120),
  isbn text,
  edition text check (char_length(edition) <= 80),
  subject text check (char_length(subject) <= 80),
  quantity text check (char_length(quantity) <= 60),
  notes text check (char_length(notes) <= 400),
  constraint isbn_valido check (isbn is null or isbn = private.isbn13(isbn))
);
create index list_items_list_idx on public.list_items (list_id, position);
create index list_items_isbn_idx on public.list_items (isbn) where isbn is not null;

create table public.list_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  school_id uuid references public.schools(id) on delete cascade,
  school_name text check (char_length(school_name) <= 140),
  school_year int not null check (school_year between 2020 and 2100),
  grade text check (grade is null or private.is_grade(grade)),
  url text check (url ~ '^https?://' and char_length(url) <= 500),
  message text check (char_length(message) <= 1000),
  status text not null default 'aberta' check (status in ('aberta','aproveitada','descartada')),
  created_at timestamptz not null default now(),
  check (school_id is not null or school_name is not null),
  check (url is not null or message is not null)
);

create table public.app_settings (
  id boolean primary key default true check (id),
  target_school_year int not null check (target_school_year between 2020 and 2100),
  contact_email text check (contact_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);
insert into public.app_settings (target_school_year) values (2027);

-- ───────────── Anúncios ─────────────
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 200),
  author text check (char_length(author) <= 200),
  publisher text check (char_length(publisher) <= 120),
  isbn text,
  edition text check (char_length(edition) <= 80),
  category text not null check (category in ('didatico','literatura','idiomas','referencia','vestibular','outros')),
  grade text check (grade is null or private.is_grade(grade)),
  school_id uuid references public.schools(id) on delete set null,
  condition text not null check (condition in ('novo','otimo','bom','usado')),
  price_cents int not null check (price_cents between 0 and 200000),
  description text check (char_length(description) <= 1500),
  neighborhood text check (char_length(neighborhood) <= 60),
  status text not null default 'ativo' check (status in ('ativo','pausado','vendido','removido')),
  removal_reason text,
  sold_at timestamptz,
  search_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint isbn_valido check (isbn is null or isbn = private.isbn13(isbn))
);
create index listings_recent_idx on public.listings (created_at desc, id) where status = 'ativo';
create index listings_price_idx on public.listings (price_cents, id) where status = 'ativo';
create index listings_isbn_idx on public.listings (isbn) where status = 'ativo';
create index listings_seller_idx on public.listings (seller_id, created_at desc);
create index listings_school_idx on public.listings (school_id) where status = 'ativo';
create index listings_search_idx on public.listings using gin (search_text extensions.gin_trgm_ops);

create or replace function private.listing_before_write() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.slug := coalesce(nullif(private.slugify(new.title), ''), 'livro') || '-' || left(replace(new.id::text, '-', ''), 8);
    new.created_at := now();
  else
    new.slug := old.slug; new.seller_id := old.seller_id; new.created_at := old.created_at;
  end if;
  new.search_text := private.norm(concat_ws(' ', new.title, new.author, new.publisher)) || ' ' || coalesce(new.isbn, '');
  if new.status = 'vendido' then
    new.sold_at := case when tg_op = 'UPDATE' and old.status = 'vendido' then old.sold_at else now() end;
  else new.sold_at := null; end if;
  new.updated_at := now();
  return new;
end $$;
create trigger listings_before_write before insert or update on public.listings for each row execute function private.listing_before_write();

create or replace function private.listing_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.seller_id::text));
  if (select count(*) from public.listings where seller_id = new.seller_id and created_at > now() - interval '1 day') >= 60 then
    raise exception 'LIMITE_DIARIO' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger listings_limit before insert on public.listings for each row execute function private.listing_limit();

create table public.listing_photos (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  path text not null unique check (path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg|png)$'),
  position smallint not null check (position between 0 and 5),
  unique (listing_id, position)
);

create table public.favorites (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
create index favorites_listing_idx on public.favorites (listing_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reporter_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('improprio','falso','copia_ilegal','preco_enganoso','vendido','outro')),
  details text check (char_length(details) <= 1000),
  status text not null default 'aberta' check (status in ('aberta','procedente','improcedente')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  unique (listing_id, reporter_id)
);
create index reports_open_idx on public.reports (created_at) where status = 'aberta';

-- Registro de contatos: alimenta estatísticas e limita coleta de telefones.
create table public.contact_events (
  id bigint generated always as identity primary key,
  listing_id uuid not null references public.listings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index contact_events_user_idx on public.contact_events (user_id, created_at);
create index contact_events_listing_idx on public.contact_events (listing_id);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 160),
  subject text not null check (char_length(btrim(subject)) between 3 and 120),
  message text not null check (char_length(btrim(message)) between 10 and 3000),
  status text not null default 'aberta' check (status in ('aberta','respondida')),
  created_at timestamptz not null default now()
);

create table public.moderation_log (
  id bigint generated always as identity primary key,
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target text not null,
  detail text,
  created_at timestamptz not null default now()
);

-- Contadores agregados por dia, sem dado pessoal.
create table public.usage_daily (
  day date not null, event text not null, total int not null default 0,
  primary key (day, event)
);
