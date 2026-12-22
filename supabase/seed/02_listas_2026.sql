-- Arquivo gerado por scripts/gerar-seed.mjs. Edite os arquivos em dados/ e rode "npm run seed".
with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2026, '1-ano', '1º ano', '', 'https://www.colegioanchietaniteroi.com.br/_files/ugd/f091fa_b806a3bf974142a2af76e3943af49377.pdf', 'parcial', 'O documento oficial traz também papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'anchieta'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Conjunto Saber Mais - Soluções Educacional - 1º ano'::text, null::text, 'FTD'::text, null::text, null::text, null::text),
  (2, 'Educação tecnológica', 'Material didático de Educação Tecnológica', null, null, null, null, 'A lista não informa título nem editora.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2026, '2-ano', '2º ano', '', 'https://www.colegioanchietaniteroi.com.br/_files/ugd/f091fa_2e0666edd3424bae82f91b2e973d9486.pdf', 'parcial', 'O documento oficial traz também papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'anchieta'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Conjunto Saber Mais - Soluções Educacional - 2º ano'::text, null::text, 'FTD'::text, null::text, null::text, null::text),
  (2, 'Educação tecnológica', 'Material didático de Educação Tecnológica', null, null, null, null, 'A lista não informa título nem editora.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2026, '3-ano', '3º ano', '', 'https://www.colegioanchietaniteroi.com.br/_files/ugd/f091fa_125f0202477140ed901ae63b61de816e.pdf', 'parcial', 'O documento oficial traz também papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'anchieta'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Conjunto Saber Mais - Soluções Educacional - 3º ano'::text, null::text, 'FTD'::text, null::text, null::text, null::text),
  (2, 'Educação tecnológica', 'Material didático de Educação Tecnológica', null, null, null, null, 'A lista não informa título nem editora.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2026, '4-ano', '4º ano', '', 'https://www.colegioanchietaniteroi.com.br/_files/ugd/f091fa_5beca168141f4addb9f339dee4f6def1.pdf', 'parcial', 'O documento oficial traz também papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'anchieta'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Conjunto Saber Mais - Soluções Educacional - 4º ano'::text, null::text, 'FTD'::text, null::text, null::text, null::text),
  (2, 'Educação tecnológica', 'Material didático de Educação Tecnológica', null, null, null, null, 'A lista não informa título nem editora.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2026, '5-ano', '5º ano', '', 'https://www.colegioanchietaniteroi.com.br/_files/ugd/f091fa_acbd653cdb17415fb1f4e417a6742cd4.pdf', 'parcial', 'O documento oficial traz também papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'anchieta'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Conjunto Saber Mais - Soluções Educacional - 5º ano'::text, null::text, 'FTD'::text, null::text, null::text, null::text),
  (2, 'Educação tecnológica', 'Material didático de Educação Tecnológica', null, null, null, null, 'A lista não informa título nem editora.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2026, 'infantil-2', 'Maternal', '', 'https://www.colegioanchietaniteroi.com.br/_files/ugd/f091fa_28c92b91cac84bc1a65fb40bb320cdcd.pdf', 'link', 'O documento desta etapa pede só materiais. Não lista livros.', true, '2026-12-22' from public.schools where slug = 'anchieta'
  on conflict (school_id, school_year, grade, variant) do nothing;

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2026, 'infantil-3', 'Jardim 1', '', 'https://www.colegioanchietaniteroi.com.br/_files/ugd/f091fa_aeabaeb0073d4d97b774ac5b3d8079b3.pdf', 'parcial', 'O documento oficial traz também papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'anchieta'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Kit Quero Saber Mais - Solução Educacional - Educação Infantil - 3 anos'::text, null::text, 'FTD'::text, null::text, null::text, null::text),
  (2, 'Educação tecnológica', 'Material didático de Educação Tecnológica', null, null, null, null, 'A lista não informa título nem editora.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2026, 'infantil-4', 'Jardim 2', '', 'https://www.colegioanchietaniteroi.com.br/_files/ugd/f091fa_a02457106b414566ada30b8cfb7954f3.pdf', 'parcial', 'O documento oficial traz também papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'anchieta'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Kit Quero Saber Mais - Solução Educacional - Educação Infantil - 4 anos'::text, null::text, 'FTD'::text, null::text, null::text, null::text),
  (2, 'Educação tecnológica', 'Material didático de Educação Tecnológica', null, null, null, null, 'A lista não informa título nem editora.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2026, 'infantil-5', 'Jardim 3', '', 'https://www.colegioanchietaniteroi.com.br/_files/ugd/f091fa_c8ced57c71824eb88bd72f5b7004831f.pdf', 'parcial', 'O documento oficial traz também papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'anchieta'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Kit Quero Saber Mais - Solução Educacional - Educação Infantil - 5 anos'::text, null::text, 'FTD'::text, null::text, null::text, null::text),
  (2, 'Educação tecnológica', 'Material didático de Educação Tecnológica', null, null, null, null, 'A lista não informa título nem editora.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

