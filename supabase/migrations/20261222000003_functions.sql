-- ReLivro: operações expostas como RPC.

-- Publica ou edita um anúncio e suas fotos em uma única transação. Roda com as permissões do
-- usuário (SECURITY INVOKER): as políticas de RLS continuam valendo.
create or replace function public.save_listing(p_id uuid, p_data jsonb, p_photos text[]) returns text
language plpgsql security invoker set search_path = '' as $$
declare uid uuid := (select auth.uid()); v_isbn text; v_slug text; raw_isbn text := nullif(btrim(p_data->>'isbn'), '');
begin
  if uid is null then raise exception 'LOGIN_NECESSARIO' using errcode = '42501'; end if;
  if not exists (select 1 from public.profile_contacts where user_id = uid) then raise exception 'WHATSAPP_NECESSARIO'; end if;
  if coalesce(cardinality(p_photos), 0) not between 1 and 6 then raise exception 'FOTOS_INVALIDAS'; end if;
  v_isbn := private.isbn13(raw_isbn);
  if raw_isbn is not null and v_isbn is null then raise exception 'ISBN_INVALIDO'; end if;

  if exists (select 1 from public.listings where id = p_id and seller_id = uid) then
    update public.listings set
      title = btrim(p_data->>'title'), author = nullif(btrim(p_data->>'author'), ''), publisher = nullif(btrim(p_data->>'publisher'), ''),
      isbn = v_isbn, edition = nullif(btrim(p_data->>'edition'), ''), category = p_data->>'category', grade = nullif(p_data->>'grade', ''),
      school_id = nullif(p_data->>'school_id', '')::uuid, condition = p_data->>'condition', price_cents = (p_data->>'price_cents')::int,
      description = nullif(btrim(p_data->>'description'), ''), neighborhood = nullif(btrim(p_data->>'neighborhood'), '')
    where id = p_id returning slug into v_slug;
    if v_slug is null then raise exception 'SEM_PERMISSAO' using errcode = '42501'; end if;
  else
    insert into public.listings (id, seller_id, title, author, publisher, isbn, edition, category, grade, school_id, condition, price_cents, description, neighborhood)
    values (p_id, uid, btrim(p_data->>'title'), nullif(btrim(p_data->>'author'), ''), nullif(btrim(p_data->>'publisher'), ''), v_isbn,
      nullif(btrim(p_data->>'edition'), ''), p_data->>'category', nullif(p_data->>'grade', ''), nullif(p_data->>'school_id', '')::uuid,
      p_data->>'condition', (p_data->>'price_cents')::int, nullif(btrim(p_data->>'description'), ''), nullif(btrim(p_data->>'neighborhood'), ''))
    returning slug into v_slug;
  end if;
  delete from public.listing_photos where listing_id = p_id;
  insert into public.listing_photos (listing_id, path, position)
    select p_id, t.path, (t.ord - 1)::smallint from unnest(p_photos) with ordinality as t(path, ord);
  return v_slug;
end $$;

-- Busca com filtros, ordenação e total. Cada palavra digitada precisa aparecer.
create or replace function public.search_listings(
  p_query text default null, p_min int default null, p_max int default null, p_school uuid default null,
  p_grades text[] default null, p_categories text[] default null, p_conditions text[] default null,
  p_seller uuid default null, p_ids uuid[] default null,
  p_sort text default 'recentes', p_limit int default 24, p_offset int default 0
) returns table (id uuid, slug text, title text, author text, publisher text, edition text, grade text, category text, condition text,
  price_cents int, status text, neighborhood text, created_at timestamptz, photo text, seller_id uuid, seller_name text, total bigint)
language sql stable security invoker set search_path = '' as $$
  with termos as (
    select coalesce(array_agg('%' || w || '%') filter (where w <> ''), '{}') as w
    from regexp_split_to_table(private.norm(left(p_query, 120)), ' ') w
  )
  select l.id, l.slug, l.title, l.author, l.publisher, l.edition, l.grade, l.category, l.condition, l.price_cents, l.status, l.neighborhood, l.created_at,
    (select ph.path from public.listing_photos ph where ph.listing_id = l.id order by ph.position limit 1),
    p.id, p.name, count(*) over ()
  from public.listings l join public.profiles p on p.id = l.seller_id
  where (l.status = 'ativo' or (p_ids is not null and l.status = 'vendido'))
    and private.is_active_user(l.seller_id)
    and (private.norm(p_query) = '' or l.isbn = private.isbn13(p_query) or l.search_text like all ((select w from termos)::text[]))
    and (p_min is null or l.price_cents >= p_min) and (p_max is null or l.price_cents <= p_max)
    and (p_school is null or l.school_id = p_school)
    and (coalesce(cardinality(p_grades), 0) = 0 or l.grade = any (p_grades))
    and (coalesce(cardinality(p_categories), 0) = 0 or l.category = any (p_categories))
    and (coalesce(cardinality(p_conditions), 0) = 0 or l.condition = any (p_conditions))
    and (p_seller is null or l.seller_id = p_seller)
    and (p_ids is null or l.id = any (p_ids))
  order by case when p_sort = 'menor-preco' then l.price_cents end asc,
           case when p_sort = 'maior-preco' then l.price_cents end desc,
           case when p_sort = 'antigos' then l.created_at end asc,
           l.created_at desc, l.id
  limit least(greatest(p_limit, 1), 60) offset greatest(p_offset, 0)
$$;

-- Números que distinguem volumes ("Matemática 6" x "Matemática 7"), ignorando anos de edição.
create or replace function private.volume_marks(t text) returns text[]
language sql immutable parallel safe set search_path = '' as $$
  select coalesce(array_agg(distinct m order by m), '{}') from (
    select ltrim((regexp_matches(private.norm(t), '\m([0-9]{1,2})(?:o|a)?\M', 'g'))[1], '0') as m
    union all
    select case r when 'i' then '1' when 'ii' then '2' when 'iii' then '3' when 'iv' then '4' end
    from (select (regexp_matches(private.norm(t), '(?:volume|vol|livro|parte|book) (i{1,3}|iv)\M', 'g'))[1] as r) x
  ) s where m <> ''
$$;

-- Correspondência entre uma lista e os anúncios ativos.
--  'encontrado'       : mesmo ISBN.
--  'confirmar_edicao' : título equivalente, mas ISBN ausente ou diferente.
-- Itens sem linha com listing_id estão indisponíveis.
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
    pr.id, pr.name
  from pares p join public.profiles pr on pr.id = p.seller_id
  where p.rn <= 6 order by p.item_id, p.rn
$$;

-- Entrega o WhatsApp do vendedor de UM anúncio ativo, somente a quem está logado, com limite diário.
create or replace function public.get_listing_contact(p_listing uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); v text; v_seller uuid;
begin
  if uid is null then raise exception 'LOGIN_NECESSARIO' using errcode = '42501'; end if;
  if not private.is_active_user(uid) then raise exception 'CONTA_SUSPENSA' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('contato' || uid::text));
  if (select count(distinct listing_id) from public.contact_events where user_id = uid and created_at > now() - interval '1 day' and listing_id <> p_listing) >= 40 then
    raise exception 'LIMITE_DIARIO';
  end if;
  select c.whatsapp, l.seller_id into v, v_seller from public.listings l join public.profile_contacts c on c.user_id = l.seller_id
    where l.id = p_listing and l.status = 'ativo' and private.is_active_user(l.seller_id);
  if v is null then raise exception 'ANUNCIO_INDISPONIVEL'; end if;
  if v_seller <> uid then insert into public.contact_events (listing_id, user_id) values (p_listing, uid); end if;
  return v;
end $$;

create or replace function public.send_contact_message(p_name text, p_email text, p_subject text, p_message text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('contact_messages'));
  if (select count(*) from public.contact_messages where lower(email) = lower(btrim(p_email)) and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.contact_messages where created_at > now() - interval '1 hour') >= 100 then
    raise exception 'LIMITE_MENSAGENS';
  end if;
  insert into public.contact_messages (name, email, subject, message) values (btrim(p_name), btrim(p_email), btrim(p_subject), btrim(p_message));
end $$;

create or replace function public.track(p_event text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_event not in ('ver_anuncio','ver_lista','busca') then return; end if;
  insert into public.usage_daily as u (day, event, total) values ((now() at time zone 'America/Sao_Paulo')::date, p_event, 1)
  on conflict (day, event) do update set total = u.total + 1;
end $$;

-- Exclusão definitiva da própria conta (LGPD). O app apaga as fotos do Storage antes.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'LOGIN_NECESSARIO' using errcode = '42501'; end if;
  delete from auth.users where id = (select auth.uid());
end $$;

-- ───────────── Administração ─────────────
create or replace function private.require_admin() returns void
language plpgsql stable security definer set search_path = '' as $$
begin if not private.is_admin() then raise exception 'SOMENTE_ADMIN' using errcode = '42501'; end if; end $$;

create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_admin();
  return jsonb_build_object(
    'usuarios', (select count(*) from public.profiles),
    'usuarios_30d', (select count(*) from public.profiles where created_at > now() - interval '30 days'),
    'ativos', (select count(*) from public.listings where status = 'ativo'),
    'pausados', (select count(*) from public.listings where status = 'pausado'),
    'vendidos', (select count(*) from public.listings where status = 'vendido'),
    'vendidos_30d', (select count(*) from public.listings where status = 'vendido' and sold_at > now() - interval '30 days'),
    'valor_vendido', (select coalesce(sum(price_cents), 0) from public.listings where status = 'vendido'),
    'removidos', (select count(*) from public.listings where status = 'removido'),
    'contatos_30d', (select count(*) from public.contact_events where created_at > now() - interval '30 days'),
    'denuncias', (select count(*) from public.reports where status = 'aberta'),
    'mensagens', (select count(*) from public.contact_messages where status = 'aberta'),
    'sugestoes', (select count(*) from public.list_suggestions where status = 'aberta'),
    'uso_30d', (select coalesce(jsonb_object_agg(event, t), '{}') from (select event, sum(total) t from public.usage_daily where day > current_date - 30 group by event) x)
  );
end $$;

create or replace function public.admin_users(p_query text default null, p_limit int default 50, p_offset int default 0)
returns table (id uuid, name text, email text, created_at timestamptz, suspended_at timestamptz, is_admin boolean, listings bigint, sold bigint, total bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_admin();
  return query select p.id, p.name, u.email::text, p.created_at, p.suspended_at, exists (select 1 from public.admins a where a.user_id = p.id),
    (select count(*) from public.listings l where l.seller_id = p.id), (select count(*) from public.listings l where l.seller_id = p.id and l.status = 'vendido'),
    count(*) over ()
  from public.profiles p join auth.users u on u.id = p.id
  where coalesce(p_query, '') = '' or private.norm(p.name) like '%' || private.norm(p_query) || '%' or strpos(lower(u.email), lower(p_query)) > 0
  order by p.created_at desc limit least(p_limit, 100) offset p_offset;
end $$;

create or replace function public.admin_set_suspended(p_user uuid, p_suspended boolean, p_reason text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin();
  if exists (select 1 from public.admins where user_id = p_user) then raise exception 'NAO_SUSPENDE_ADMIN'; end if;
  update public.profiles set suspended_at = case when p_suspended then now() end where id = p_user;
  insert into public.moderation_log (admin_id, action, target, detail) values ((select auth.uid()), case when p_suspended then 'suspender_usuario' else 'reativar_usuario' end, p_user::text, p_reason);
end $$;

-- Remove o anúncio e devolve os caminhos das fotos, para o painel apagá-las do Storage.
create or replace function public.admin_remove_listing(p_listing uuid, p_reason text) returns text[]
language plpgsql security definer set search_path = '' as $$
declare paths text[]; t text;
begin
  perform private.require_admin();
  if char_length(btrim(coalesce(p_reason, ''))) < 3 then raise exception 'MOTIVO_NECESSARIO'; end if;
  update public.listings set status = 'removido', removal_reason = btrim(p_reason) where id = p_listing returning title into t;
  if t is null then raise exception 'ANUNCIO_INDISPONIVEL'; end if;
  with d as (delete from public.listing_photos where listing_id = p_listing returning path) select coalesce(array_agg(path), '{}') into paths from d;
  update public.reports set status = 'procedente', resolved_at = now() where listing_id = p_listing and status = 'aberta';
  insert into public.moderation_log (admin_id, action, target, detail) values ((select auth.uid()), 'remover_anuncio', t || ' (' || p_listing || ')', btrim(p_reason));
  return paths;
end $$;

create or replace function public.admin_dismiss_report(p_report uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_admin();
  update public.reports set status = 'improcedente', resolved_at = now() where id = p_report and status = 'aberta';
  insert into public.moderation_log (admin_id, action, target) values ((select auth.uid()), 'arquivar_denuncia', p_report::text);
end $$;

-- Substitui os itens de uma lista de forma atômica (usada pelo editor e pela importação).
create or replace function public.admin_replace_items(p_list uuid, p_items jsonb) returns int
language plpgsql security invoker set search_path = '' as $$
declare n int; ruim text;
begin
  perform private.require_admin();
  select string_agg(x->>'isbn', ', ') into ruim from jsonb_array_elements(p_items) x
    where nullif(btrim(x->>'isbn'), '') is not null and private.isbn13(x->>'isbn') is null;
  if ruim is not null then raise exception 'ISBN_INVALIDO: %', ruim; end if;
  delete from public.list_items where list_id = p_list;
  insert into public.list_items (list_id, position, kind, title, author, publisher, isbn, edition, subject, quantity, notes)
    select p_list, (o - 1)::int, coalesce(nullif(x->>'kind', ''), 'livro'), btrim(x->>'title'), nullif(btrim(x->>'author'), ''), nullif(btrim(x->>'publisher'), ''),
      private.isbn13(x->>'isbn'), nullif(btrim(x->>'edition'), ''), nullif(btrim(x->>'subject'), ''), nullif(btrim(x->>'quantity'), ''), nullif(btrim(x->>'notes'), '')
    from jsonb_array_elements(p_items) with ordinality as t(x, o);
  get diagnostics n = row_count;
  update public.school_lists set updated_at = now() where id = p_list;
  return n;
end $$;

-- Virada de ano: copia listas publicadas como RASCUNHO, sem fonte nem data. Só vão ao ar após conferência.
create or replace function public.admin_roll_year(p_school uuid, p_from int, p_to int) returns int
language plpgsql security invoker set search_path = '' as $$
declare r record; novo uuid; n int := 0;
begin
  perform private.require_admin();
  for r in select * from public.school_lists where school_id = p_school and school_year = p_from and is_published loop
    insert into public.school_lists (school_id, school_year, grade, grade_label, variant, transcription, notes, copied_from)
      values (r.school_id, p_to, r.grade, r.grade_label, r.variant, r.transcription, 'Copiada de ' || p_from || '. Conferir cada item com a lista oficial antes de publicar.', r.id)
      on conflict (school_id, school_year, grade, variant) do nothing returning id into novo;
    if novo is not null then
      insert into public.list_items (list_id, position, kind, title, author, publisher, isbn, edition, subject, quantity, notes)
        select novo, position, kind, title, author, publisher, isbn, edition, subject, quantity, notes from public.list_items where list_id = r.id;
      n := n + 1;
    end if;
    novo := null;
  end loop;
  return n;
end $$;

-- ───────────── Privilégios das funções ─────────────
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.search_listings, public.match_school_list, public.send_contact_message, public.track to anon, authenticated;
grant execute on function public.save_listing, public.get_listing_contact, public.delete_my_account to authenticated;
grant execute on function public.admin_stats, public.admin_users, public.admin_set_suspended, public.admin_remove_listing,
  public.admin_dismiss_report, public.admin_replace_items, public.admin_roll_year to authenticated;
revoke execute on all functions in schema private from public;
grant execute on function private.norm, private.isbn13, private.slugify, private.is_grade, private.is_admin, private.is_active_user,
  private.volume_marks, private.require_admin to anon, authenticated;
