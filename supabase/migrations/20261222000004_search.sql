-- ReLê: busca que entende a série ("ciências 7º ano"), ignora "livro de" e tolera erro de digitação.

-- Série escrita na busca. NULL se não houver ou se houver mais de uma.
create or replace function private.query_grade(q text) returns text
language sql immutable parallel safe set search_path = '' as $$
  select case when count(distinct g) = 1 then min(g) end from (
    select m[1] || '-ano' as g from regexp_matches(q, '\m([1-9]) ?[oa]? ano\M', 'g') m
    union all select m[1] || '-serie' from regexp_matches(q, '\m([1-3]) ?[oa]? serie\M', 'g') m
    union all select 'infantil-' || m[1] from regexp_matches(q, '\minfantil ([1-5])\M', 'g') m
  ) x
$$;

-- Palavras que contam na busca: sem a série e sem "livro", "de", "para"… (a menos que só haja elas).
create or replace function private.query_words(q text) returns text[]
language sql immutable parallel safe set search_path = '' as $$
  with w as (
    select x, x in ('livro','livros','de','da','do','das','dos','e','a','o','as','os','em','no','na','para','com','um','uma','usado','usados','didatico','didaticos') as solta
    from regexp_split_to_table(btrim(regexp_replace(q, '\m([1-9] ?[oa]? ano|[1-3] ?[oa]? serie|infantil [1-5])\M', ' ', 'g')), ' +') x where x <> ''
  )
  select coalesce(array_agg(x) filter (where not solta), case when private.query_grade(q) is null then array_agg(x) end, '{}') from w
$$;

-- Quantas palavras aparecem no texto, aceitando erro de digitação nas de 4 letras ou mais.
create or replace function private.word_hits(words text[], t text) returns int
language sql stable parallel safe set search_path = '' as $$
  select count(*)::int from unnest(words) w
  where t like '%' || w || '%' or (char_length(w) >= 4 and w !~ '^[0-9]+$' and extensions.word_similarity(w, t) >= 0.4)
$$;

drop function public.search_listings(text, int, int, uuid, text[], text[], text[], uuid, uuid[], text, int, int);
-- Três níveis, do exato ao parecido; o seguinte só vale se nenhum anúncio atender ao anterior:
--  1. todas as palavras, no anúncio ou no livro das listas (matéria e série) com o mesmo ISBN,
--     ou com o mesmo título quando o anúncio não tem ISBN;
--  2. todas as palavras, com erro de digitação;
--  3. pelo menos dois terços das palavras, em buscas de três ou mais.
-- Busca por ISBN também traz anúncio sem ISBN com o mesmo título da lista, depois dos exatos.
-- "similar" avisa a tela que o resultado é dos níveis 2 e 3 ou só bate pelo título.
create function public.search_listings(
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
    p.id, p.name, count(*) over (), nivel = 2 or (v_isbn is not null and l.isbn is distinct from v_isbn)
  from public.listings l join public.profiles p on p.id = l.seller_id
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

revoke execute on function public.search_listings from public;
grant execute on function public.search_listings to anon, authenticated;
revoke execute on function private.query_grade, private.query_words, private.word_hits from public;
grant execute on function private.query_grade, private.query_words, private.word_hits to anon, authenticated, service_role;
