-- ReLivro: Row Level Security, privilégios e Storage.
alter table public.profiles enable row level security;
alter table public.profile_contacts enable row level security;
alter table public.admins enable row level security;
alter table public.schools enable row level security;
alter table public.school_lists enable row level security;
alter table public.list_items enable row level security;
alter table public.list_suggestions enable row level security;
alter table public.app_settings enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;
alter table public.favorites enable row level security;
alter table public.reports enable row level security;
alter table public.contact_events enable row level security;
alter table public.contact_messages enable row level security;
alter table public.moderation_log enable row level security;
alter table public.usage_daily enable row level security;

-- Parte do zero: o Supabase concede tudo por padrão a anon/authenticated.
revoke all on all tables in schema public from anon, authenticated;

-- Perfis: suspended_at não é exposto nem editável pela API.
grant select (id, name, bio, neighborhood, created_at) on public.profiles to anon, authenticated;
grant update (name, bio, neighborhood) on public.profiles to authenticated;
create policy "perfil público" on public.profiles for select using (true);
create policy "edita o próprio perfil" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select, insert, update, delete on public.profile_contacts to authenticated;
create policy "contato só do dono" on public.profile_contacts for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Administradores são definidos somente por SQL no painel do Supabase.
grant select on public.admins to authenticated;
create policy "vê se é admin" on public.admins for select to authenticated using (user_id = (select auth.uid()));

grant select on public.schools, public.school_lists, public.list_items, public.app_settings to anon, authenticated;
grant insert, update, delete on public.schools, public.school_lists, public.list_items to authenticated;
grant update on public.app_settings to authenticated;
create policy "escolas ativas" on public.schools for select using (is_active or (select private.is_admin()));
create policy "admin insere escola" on public.schools for insert to authenticated with check ((select private.is_admin()));
create policy "admin edita escola" on public.schools for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin exclui escola" on public.schools for delete to authenticated using ((select private.is_admin()));
create policy "listas publicadas" on public.school_lists for select using (is_published or (select private.is_admin()));
create policy "admin insere lista" on public.school_lists for insert to authenticated with check ((select private.is_admin()));
create policy "admin edita lista" on public.school_lists for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin exclui lista" on public.school_lists for delete to authenticated using ((select private.is_admin()));
create policy "itens de listas visíveis" on public.list_items for select using (exists (select 1 from public.school_lists l where l.id = list_id));
create policy "admin insere item" on public.list_items for insert to authenticated with check ((select private.is_admin()));
create policy "admin edita item" on public.list_items for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin exclui item" on public.list_items for delete to authenticated using ((select private.is_admin()));
create policy "configuração pública" on public.app_settings for select using (true);
create policy "admin configura" on public.app_settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

grant select, delete on public.list_suggestions to authenticated;
grant insert (school_id, school_name, school_year, grade, url, message) on public.list_suggestions to authenticated;
grant update (status) on public.list_suggestions to authenticated;
create policy "envia sugestão" on public.list_suggestions for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_active_user(auth.uid())));
create policy "vê sugestões" on public.list_suggestions for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "admin trata sugestão" on public.list_suggestions for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin exclui sugestão" on public.list_suggestions for delete to authenticated using ((select private.is_admin()));

-- Anúncios
grant select on public.listings, public.listing_photos to anon, authenticated;
grant insert (id, seller_id, title, author, publisher, isbn, edition, category, grade, school_id, condition, price_cents, description, neighborhood, status),
      update (title, author, publisher, isbn, edition, category, grade, school_id, condition, price_cents, description, neighborhood, status),
      delete on public.listings to authenticated;
create policy "anúncio visível" on public.listings for select using (
  (status in ('ativo','vendido') and private.is_active_user(seller_id))
  or seller_id = (select auth.uid()) or (select private.is_admin()));
create policy "cria anúncio próprio" on public.listings for insert to authenticated
  with check (seller_id = (select auth.uid()) and status = 'ativo' and (select private.is_active_user(auth.uid())));
-- Quem teve o anúncio removido ou a conta suspensa não consegue reativá-lo.
create policy "edita anúncio próprio" on public.listings for update to authenticated
  using (seller_id = (select auth.uid()) and status <> 'removido' and (select private.is_active_user(auth.uid())))
  with check (seller_id = (select auth.uid()) and status <> 'removido');
create policy "exclui anúncio próprio" on public.listings for delete to authenticated using (seller_id = (select auth.uid()));

grant insert, update, delete on public.listing_photos to authenticated;
create policy "foto de anúncio visível" on public.listing_photos for select using (exists (select 1 from public.listings l where l.id = listing_id));
create policy "adiciona foto própria" on public.listing_photos for insert to authenticated with check (
  split_part(path, '/', 1) = (select auth.uid())::text and split_part(path, '/', 2) = listing_id::text
  and exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid()) and l.status <> 'removido'));
create policy "remove foto própria" on public.listing_photos for delete to authenticated using (
  exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid())));

grant select, delete on public.favorites to authenticated;
grant insert (listing_id) on public.favorites to authenticated;
create policy "favoritos próprios" on public.favorites for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select on public.reports to authenticated;
grant insert (listing_id, reason, details) on public.reports to authenticated;
create policy "denuncia" on public.reports for insert to authenticated with check (
  reporter_id = (select auth.uid()) and (select private.is_active_user(auth.uid()))
  and exists (select 1 from public.listings l where l.id = listing_id and l.seller_id <> (select auth.uid())));
create policy "vê denúncias" on public.reports for select to authenticated using (reporter_id = (select auth.uid()) or (select private.is_admin()));

grant select, delete on public.contact_messages to authenticated;
grant update (status) on public.contact_messages to authenticated;
create policy "admin lê mensagens" on public.contact_messages for select to authenticated using ((select private.is_admin()));
create policy "admin trata mensagens" on public.contact_messages for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin exclui mensagens" on public.contact_messages for delete to authenticated using ((select private.is_admin()));

grant select on public.moderation_log, public.usage_daily, public.contact_events to authenticated;
create policy "admin lê registro" on public.moderation_log for select to authenticated using ((select private.is_admin()));
create policy "admin lê uso" on public.usage_daily for select to authenticated using ((select private.is_admin()));
create policy "admin lê contatos" on public.contact_events for select to authenticated using ((select private.is_admin()));

-- ───────────── Storage ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 3145728, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "envia para a própria pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.is_active_user(auth.uid())));
create policy "lista a própria pasta" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_admin())));
create policy "apaga da própria pasta" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_admin())));
