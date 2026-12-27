create or replace function private.handle_new_user() returns trigger language plpgsql security definer set search_path to '' as $function$
declare n text := btrim(coalesce(nullif(new.raw_user_meta_data->>'name',''), new.raw_user_meta_data->>'full_name', ''));
begin
  if char_length(n) < 2 then n := 'Leitor do ReLê'; end if;
  insert into public.profiles (id, name) values (new.id, left(n, 80)) on conflict do nothing;
  return new;
end $function$;
