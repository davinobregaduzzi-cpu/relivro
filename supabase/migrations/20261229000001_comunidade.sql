-- ReLê: convites, avisos de livro, preço do novo, medição semanal e nome de quem anuncia só para quem entrou.

-- ───────────── Convites ─────────────
-- O código é aleatório e não diz nada sobre quem convidou.
create table public.invites (
  owner_id uuid primary key references public.profiles(id) on delete cascade,
  code text not null unique check (code ~ '^[a-z0-9]{10}$'),
  shown_on date,
  created_at timestamptz not null default now()
);
create table public.invite_joins (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (user_id <> owner_id)
);
create index invite_joins_owner_idx on public.invite_joins (owner_id);
alter table public.invites enable row level security;
alter table public.invite_joins enable row level security;
-- Sem políticas: só as funções abaixo leem estas tabelas, e ninguém descobre quem convidou quem.
revoke all on public.invites, public.invite_joins from anon, authenticated;

create or replace function private.add_join(p_user uuid, p_code text) returns void
language sql security definer set search_path = '' as $$
  insert into public.invite_joins (user_id, owner_id)
    select p_user, i.owner_id from public.invites i where i.code = lower(btrim(p_code)) and i.owner_id <> p_user
  on conflict do nothing
$$;

create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n text := btrim(coalesce(nullif(new.raw_user_meta_data->>'name',''), new.raw_user_meta_data->>'full_name', ''));
begin
  if char_length(n) < 2 then n := 'Leitor do ReLê'; end if;
  insert into public.profiles (id, name) values (new.id, left(n, 80)) on conflict do nothing;
  if new.raw_user_meta_data->>'convite' is not null then perform private.add_join(new.id, new.raw_user_meta_data->>'convite'); end if;
  return new;
end $$;

-- Só conta quem confirmou o e-mail.
create or replace function private.joined(p_owner uuid) returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.invite_joins j join auth.users u on u.id = j.user_id where j.owner_id = p_owner and u.email_confirmed_at is not null
$$;

-- Código e contagem da própria pessoa. Com p_prompt, diz se a tela de convite ainda não apareceu hoje e marca que apareceu.
create or replace function public.my_invite(p_prompt boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); c text; hoje date := (now() at time zone 'America/Sao_Paulo')::date; mostrar boolean := false;
begin
  if uid is null then raise exception 'LOGIN_NECESSARIO' using errcode = '42501'; end if;
  insert into public.invites (owner_id, code) values (uid, substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)) on conflict (owner_id) do nothing;
  if p_prompt then
    update public.invites set shown_on = hoje where owner_id = uid and shown_on is distinct from hoje;
    mostrar := found;
  end if;
  select code into c from public.invites where owner_id = uid;
  return jsonb_build_object('code', c, 'joined', private.joined(uid), 'show', mostrar);
end $$;

-- Para o cadastro com Google, que não leva o código junto. Só vale para conta criada há menos de um dia.
create or replace function public.claim_invite(p_code text) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid());
begin
  if uid is null then raise exception 'LOGIN_NECESSARIO' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles where id = uid and created_at > now() - interval '1 day') then perform private.add_join(uid, p_code); end if;
end $$;

-- ───────────── Aviso de livro ─────────────
create table public.book_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  isbn text not null check (isbn ~ '^97[89][0-9]{10}$'),
  title text not null check (char_length(btrim(title)) between 2 and 200),
  by_email boolean not null default false,
  consented_at timestamptz not null default now(),
  token uuid not null unique default gen_random_uuid(),
  unique (user_id, isbn)
);
create index book_alerts_isbn_idx on public.book_alerts (isbn);
create table public.alert_hits (
  alert_id uuid not null references public.book_alerts(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  emailed_at timestamptz,
  seen_at timestamptz,
  primary key (alert_id, listing_id)
);
create index alert_hits_listing_idx on public.alert_hits (listing_id);
alter table public.book_alerts enable row level security;
alter table public.alert_hits enable row level security;
revoke all on public.book_alerts, public.alert_hits from anon, authenticated;
grant select (id, user_id, isbn, title, by_email, consented_at), delete on public.book_alerts to authenticated;
grant select on public.alert_hits to authenticated;
create policy "vê os próprios avisos" on public.book_alerts for select to authenticated using (user_id = (select auth.uid()));
create policy "cancela os próprios avisos" on public.book_alerts for delete to authenticated using (user_id = (select auth.uid()));
create policy "vê os próprios achados" on public.alert_hits for select to authenticated
  using (exists (select 1 from public.book_alerts a where a.id = alert_id and a.user_id = (select auth.uid())));

-- Enquanto o envio de e-mail não estiver ligado, a tela só promete o aviso dentro da conta.
alter table public.app_settings add column alert_email boolean not null default false;

create or replace function public.create_alert(p_isbn text, p_title text) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); v text := private.isbn13(p_isbn); mail boolean;
begin
  if uid is null then raise exception 'LOGIN_NECESSARIO' using errcode = '42501'; end if;
  if not private.is_active_user(uid) then raise exception 'CONTA_SUSPENSA' using errcode = '42501'; end if;
  if v is null then raise exception 'ISBN_INVALIDO'; end if;
  perform pg_advisory_xact_lock(hashtext('aviso' || uid::text));
  if (select count(*) from public.book_alerts where user_id = uid) >= 100 then raise exception 'LIMITE_AVISOS'; end if;
  select alert_email into mail from public.app_settings;
  insert into public.book_alerts (user_id, isbn, title, by_email) values (uid, v, left(btrim(p_title), 200), coalesce(mail, false))
    on conflict (user_id, isbn) do update set by_email = excluded.by_email, consented_at = now();
end $$;

-- Pelo link do e-mail, sem precisar entrar na conta.
create or replace function public.cancel_alert(p_token uuid) returns text
language sql security definer set search_path = '' as $$ delete from public.book_alerts where token = p_token returning title $$;

create or replace function public.see_alerts() returns void
language sql security definer set search_path = '' as $$
  update public.alert_hits h set seen_at = now() from public.book_alerts a where a.id = h.alert_id and a.user_id = (select auth.uid()) and h.seen_at is null
$$;

create or replace function private.match_alerts() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'ativo' and new.isbn is not null then
    insert into public.alert_hits (alert_id, listing_id)
      select a.id, new.id from public.book_alerts a where a.isbn = new.isbn and a.user_id <> new.seller_id
    on conflict do nothing;
  end if;
  return null;
end $$;
create trigger listings_alerts after insert or update of status, isbn on public.listings for each row execute function private.match_alerts();

-- Usadas só pela função de envio (chave de serviço). Marca antes de enviar, para ninguém receber duas vezes.
create or replace function public.take_alert_emails(p_limit int default 40)
returns table (alert_id uuid, listing_id uuid, email text, title text, slug text, token uuid)
language sql security definer set search_path = '' as $$
  with fila as (
    select h.alert_id, h.listing_id from public.alert_hits h
      join public.book_alerts a on a.id = h.alert_id and a.by_email
      join public.listings l on l.id = h.listing_id and l.status = 'ativo'
    where h.emailed_at is null and h.seen_at is null and private.is_active_user(l.seller_id)
    order by h.created_at limit least(p_limit, 100) for update of h skip locked
  ), marca as (
    update public.alert_hits h set emailed_at = now() from fila f where h.alert_id = f.alert_id and h.listing_id = f.listing_id returning h.alert_id, h.listing_id
  )
  select m.alert_id, m.listing_id, u.email::text, a.title, l.slug, a.token
  from marca m join public.book_alerts a on a.id = m.alert_id join auth.users u on u.id = a.user_id join public.listings l on l.id = m.listing_id
$$;
create or replace function public.return_alert_email(p_alert uuid, p_listing uuid) returns void
language sql security definer set search_path = '' as $$ update public.alert_hits set emailed_at = null where alert_id = p_alert and listing_id = p_listing $$;

-- ───────────── Preço do livro novo ─────────────
-- Sempre com loja, link e data. Depois de 60 dias deixa de aparecer até ser conferido de novo.
create table public.new_prices (
  isbn text primary key check (isbn ~ '^97[89][0-9]{10}$'),
  price_cents int not null check (price_cents between 100 and 200000),
  store text not null check (char_length(btrim(store)) between 2 and 80),
  url text not null check (url ~ '^https://' and char_length(url) <= 500),
  checked_on date not null check (checked_on >= date '2026-01-01')
);
alter table public.new_prices enable row level security;
revoke all on public.new_prices from anon, authenticated;
grant select on public.new_prices to anon, authenticated;
grant insert, update, delete on public.new_prices to authenticated;
create policy "preço recente" on public.new_prices for select using (checked_on > current_date - 60 or (select private.is_admin()));
create policy "admin insere preço" on public.new_prices for insert to authenticated with check ((select private.is_admin()));
create policy "admin edita preço" on public.new_prices for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin exclui preço" on public.new_prices for delete to authenticated using ((select private.is_admin()));

-- ───────────── Medição ─────────────
create or replace function public.track(p_event text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_event not in ('ver_anuncio','ver_lista','busca','whatsapp_vendedor','whatsapp_convite') then return; end if;
  insert into public.usage_daily as u (day, event, total) values ((now() at time zone 'America/Sao_Paulo')::date, p_event, 1)
  on conflict (day, event) do update set total = u.total + 1;
end $$;

-- Só totais por semana (segunda a domingo), sem nome, e-mail ou telefone.
create or replace function public.admin_weekly(p_weeks int default 8)
returns table (week date, anuncios bigint, cliques_vendedor bigint, cliques_convite bigint, familias bigint, conversas bigint, vendidos bigint)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare atual date := date_trunc('week', now() at time zone 'America/Sao_Paulo')::date;
begin
  perform private.require_admin();
  return query
  with s as (select (atual - 7 * g)::date as ini from generate_series(0, least(greatest(p_weeks, 1), 52) - 1) g),
  dia as (
    select 'a' k, (created_at at time zone 'America/Sao_Paulo')::date d, 1 n from public.listings
    union all select 'v', (sold_at at time zone 'America/Sao_Paulo')::date, 1 from public.listings where status = 'vendido' and sold_at is not null
    union all select 'c', (created_at at time zone 'America/Sao_Paulo')::date, 1 from public.contact_events
    union all select 'f', (u.email_confirmed_at at time zone 'America/Sao_Paulo')::date, 1 from public.invite_joins j join auth.users u on u.id = j.user_id where u.email_confirmed_at is not null
    union all select event, day, total from public.usage_daily where event in ('whatsapp_vendedor','whatsapp_convite')
  )
  select s.ini, coalesce(sum(n) filter (where k = 'a'), 0)::bigint, coalesce(sum(n) filter (where k = 'whatsapp_vendedor'), 0)::bigint, coalesce(sum(n) filter (where k = 'whatsapp_convite'), 0)::bigint,
    coalesce(sum(n) filter (where k = 'f'), 0)::bigint, coalesce(sum(n) filter (where k = 'c'), 0)::bigint, coalesce(sum(n) filter (where k = 'v'), 0)::bigint
  from s left join dia on d >= s.ini and d < s.ini + 7 group by s.ini order by s.ini desc;
end $$;

-- ───────────── Nome de quem anuncia só para quem entrou na conta ─────────────
drop policy "perfil público" on public.profiles;
create policy "perfil para quem entrou" on public.profiles for select to authenticated using (true);
-- A busca e a comparação com a lista seguem abertas; sem login, o nome vem vazio.
create or replace function public.search_listings(
  p_query text default null, p_min int default null, p_max int default null, p_school uuid default null,
  p_grades text[] default null, p_categories text[] default null, p_conditions text[] default null,
  p_seller uuid default null, p_ids uuid[] default null,
  p_sort text default 'recentes', p_limit int default 24, p_offset int default 0
) returns table (id uuid, slug text, title text, author text, publisher text, edition text, grade text, category text, condition text,
  price_cents int, status text, neighborhood text, created_at timestamptz, photo text, seller_id uuid, seller_name text, total bigint, "similar" boolean)
language plpgsql stable security invoker set search_path = '' as $$
#variable_conflict use_column
declare
  q text := private.norm(left(p_query, 120)); v_isbn text := private.isbn13(p_query);
  g text := private.query_grade(q); w text[] := private.query_words(q); n int := cardinality(w);
  whole text[]; part text[]; isbns text[] := '{}'; titles text[] := '{}'; nivel int := 0; need int := n;
begin
  if q <> '' then
    select coalesce(array_agg('%' || x || '%'), '{}') into whole from regexp_split_to_table(q, ' ') x;
    select coalesce(array_agg('%' || x || '%'), '{}') into part from unnest(w) x;
    if v_isbn is null and n > 0 then
      select coalesce(array_agg(distinct i.isbn) filter (where i.isbn is not null), '{}'), coalesce(array_agg(distinct private.norm(i.title)), '{}') into isbns, titles
      from public.list_items i join public.school_lists s on s.id = i.list_id and s.is_published
      where i.kind = 'livro' and (g is null or s.grade = g)
        and private.norm(concat_ws(' ', i.title, i.subject, i.author, i.publisher)) like all (part);
    end if;
    if v_isbn is not null then
      select coalesce(array_agg(distinct private.norm(i.title)), '{}') into titles
      from public.list_items i join public.school_lists s on s.id = i.list_id and s.is_published where i.isbn = v_isbn;
    end if;
    nivel := 1;
    if v_isbn is null and n > 0 and not exists (select 1 from public.listings l where l.status = 'ativo' and private.is_active_user(l.seller_id)
        and (l.search_text like all (whole) or l.isbn = any (isbns) or (l.isbn is null and private.norm(l.title) = any (titles)) or ((g is null or l.grade = g) and l.search_text like all (part)))) then
      nivel := 2;
      if n >= 3 and not exists (select 1 from public.listings l where l.status = 'ativo' and private.is_active_user(l.seller_id)
          and (g is null or l.grade is null or l.grade = g) and private.word_hits(w, l.search_text) >= n) then
        need := ceil(n * 2 / 3.0);
      end if;
    end if;
  end if;
  return query
  select l.id, l.slug, l.title, l.author, l.publisher, l.edition, l.grade, l.category, l.condition, l.price_cents, l.status, l.neighborhood, l.created_at,
    (select ph.path from public.listing_photos ph where ph.listing_id = l.id order by ph.position limit 1),
    l.seller_id, p.name, count(*) over (), nivel = 2 or (v_isbn is not null and l.isbn is distinct from v_isbn)
  from public.listings l left join public.profiles p on p.id = l.seller_id
  where (l.status = 'ativo' or (p_ids is not null and l.status = 'vendido'))
    and private.is_active_user(l.seller_id)
    and (nivel = 0
      or (nivel = 1 and (l.isbn = v_isbn or (l.isbn is null and private.norm(l.title) = any (titles)) or l.search_text like all (whole) or l.isbn = any (isbns)
        or (v_isbn is null and (g is null or l.grade = g) and l.search_text like all (part))))
      or (nivel = 2 and (g is null or l.grade is null or l.grade = g) and private.word_hits(w, l.search_text) >= need))
    and (p_min is null or l.price_cents >= p_min) and (p_max is null or l.price_cents <= p_max)
    and (p_school is null or l.school_id = p_school)
    and (coalesce(cardinality(p_grades), 0) = 0 or l.grade = any (p_grades))
    and (coalesce(cardinality(p_categories), 0) = 0 or l.category = any (p_categories))
    and (coalesce(cardinality(p_conditions), 0) = 0 or l.condition = any (p_conditions))
    and (p_seller is null or l.seller_id = p_seller)
    and (p_ids is null or l.id = any (p_ids))
  order by case when v_isbn is not null and l.isbn is distinct from v_isbn then 1 else 0 end,
           case when p_sort = 'menor-preco' then l.price_cents end asc,
           case when p_sort = 'maior-preco' then l.price_cents end desc,
           case when p_sort = 'antigos' then l.created_at end asc,
           case when nivel = 2 then private.word_hits(w, l.search_text) end desc nulls last,
           l.created_at desc, l.id
  limit least(greatest(p_limit, 1), 60) offset greatest(p_offset, 0);
end $$;

create or replace function public.match_school_list(p_list uuid)
returns table (item_id uuid, match text, listing_id uuid, slug text, title text, publisher text, edition text, isbn text,
  condition text, price_cents int, photo text, seller_id uuid, seller_name text)
language sql stable security invoker set search_path = '' as $$
  with itens as (
    select i.*, l.grade as list_grade, private.norm(i.title) as nt, private.norm(i.publisher) as np, private.norm(i.author) as na,
           private.volume_marks(i.title) as vm
    from public.list_items i join public.school_lists l on l.id = i.list_id
    where i.list_id = p_list and i.kind = 'livro'
  ), anuncios as materialized (
    select a.*, private.norm(a.title) as nt, private.norm(a.publisher) as np, private.norm(a.author) as na, private.volume_marks(a.title) as vm
    from public.listings a where a.status = 'ativo' and private.is_active_user(a.seller_id)
  ), pares as (
    select i.id as item_id, a.*,
      case when i.isbn is not null and i.isbn = a.isbn then 'encontrado' else 'confirmar_edicao' end as match,
      row_number() over (partition by i.id order by (i.isbn is not null and i.isbn = a.isbn) desc nulls last, a.price_cents, a.created_at) as rn
    from itens i join anuncios a on
      (i.isbn is not null and i.isbn = a.isbn)
      or (
        char_length(i.nt) >= 4 and char_length(a.nt) >= 4
        and (extensions.similarity(i.nt, a.nt) >= 0.6
             or (char_length(a.nt) >= 8 and (' ' || i.nt || ' ') like ('% ' || a.nt || ' %'))
             or (char_length(i.nt) >= 8 and (' ' || a.nt || ' ') like ('% ' || i.nt || ' %')))
        -- volumes diferentes nunca são o mesmo livro
        and (i.vm = a.vm or i.vm = '{}' or a.vm = '{}')
        -- didático anunciado para outra série não serve
        and (a.category = 'literatura' or a.grade is null or a.grade = i.list_grade)
        -- com editora nos dois lados, ela ou o autor precisa bater
        and (i.np = '' or a.np = '' or i.np like '%' || a.np || '%' or a.np like '%' || i.np || '%'
             or (i.na <> '' and a.na <> '' and extensions.similarity(i.na, a.na) >= 0.45))
      )
  )
  select p.item_id, p.match, p.id, p.slug, p.title, p.publisher, p.edition, p.isbn, p.condition, p.price_cents,
    (select ph.path from public.listing_photos ph where ph.listing_id = p.id order by ph.position limit 1),
    p.seller_id, pr.name
  from pares p left join public.profiles pr on pr.id = p.seller_id
  where p.rn <= 6 order by p.item_id, p.rn
$$;

-- ───────────── Privilégios ─────────────
revoke execute on function public.my_invite, public.claim_invite, public.create_alert, public.cancel_alert, public.see_alerts, public.admin_weekly,
  public.take_alert_emails, public.return_alert_email from public, anon, authenticated;
grant execute on function public.my_invite, public.claim_invite, public.create_alert, public.see_alerts, public.admin_weekly to authenticated;
grant execute on function public.cancel_alert to anon, authenticated;
grant execute on function public.take_alert_emails, public.return_alert_email to service_role;
revoke execute on function private.add_join, private.joined, private.match_alerts from public;
