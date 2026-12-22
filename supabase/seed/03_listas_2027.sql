-- Arquivo gerado por scripts/gerar-seed.mjs. Edite os arquivos em dados/ e rode "npm run seed".
with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-ano', '1º ano', '', 'https://drive.google.com/file/d/1SE4127Hluxhzz42ZC6jpwTRn_GEyQbTx/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Anglo: 1° ano do Ensino Fundamental'::text, null::text, 'SOMOS'::text, null::text, null::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-ano', '2º ano', '', 'https://drive.google.com/file/d/1g3ZKp7ZOSdN1QtTK77u_xRH5m2K2acVF/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Anglo: 2° ano do Ensino Fundamental'::text, null::text, 'SOMOS'::text, null::text, null::text, null::text),
  (2, 'Inglês', 'Hello! Kids 2º ano', 'Rita de Brugin de Faria; Eliete Canesi Morino', 'Ática', '6º edição, 2023', null, null),
  (3, 'Filosofia', 'Cidadania Moral e Ética, 2º ano', 'Armando Moraes; Maria Doledade da Costa', 'Construir', '5ª edição, 2026', null, 'Marcado como novo na lista.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-ano', '3º ano', '', 'https://drive.google.com/file/d/1vDmhtftl06XbOp9SYLumOgF5IZfRdcYt/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Português: linguagens, 3º ano'::text, 'William Roberto Cereja; Carolina Dias Vianna; Paula Baracat de Grande'::text, 'Atual'::text, '8ª edição, 2021'::text, '9788557692350'::text, null::text),
  (2, 'Matemática', 'Matemática 3', 'Ênio Silveira; Cláudio Marques', 'Moderna', '5. ed., 2019', '9788516119782', null),
  (3, 'Ciências', 'Buriti Plus Ciências 3', null, 'Moderna', '1. ed., 2018', '9788516112899', null),
  (4, 'História', 'Aprender Juntos história, 3º ano', 'Mônica Lungov; Raquel dos Santos Funari', 'SM', '8ª edição, 2024', '9788541834292', null),
  (5, 'Geografia', 'Projeto Buriti Plus: Geografia 3', null, 'Moderna', '1ª edição, 2018', '9788516112974', null),
  (6, 'Inglês', 'Hello! Kids 3º ano', 'Rita de Brugin de Faria; Eliete Canesi Morino', 'Ática', '6º edição, 2023', null, null),
  (7, 'Filosofia', 'Cidadania Moral e Ética, 3º ano', 'Armando Moraes; Maria Doledade da Costa', 'Construir', '5ª edição, 2026', null, 'Marcado como novo na lista.'),
  (8, 'Extraclasse, 1º bimestre', 'Somos iguais mesmo sendo diferentes!', 'Marcos Ribeiro', 'Moderna', null, null, null),
  (9, 'Extraclasse, 2º bimestre', 'O menino que quase morreu afogado no lixo', 'Ruth Rocha', 'Salamandra', null, null, null),
  (10, 'Extraclasse, 3º bimestre', 'Aventuras de uma gota d''água', 'Samuel Murgel Branco', 'Moderna', null, null, null),
  (11, 'Extraclasse, 4º bimestre', 'Uma aventura ao redor do Sol', 'Samuel Murgel Branco; Luiz Eduardo Ricon; Maya Reyes-Ricon', 'Moderna', null, null, null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '4-ano', '4º ano', '', 'https://drive.google.com/file/d/1Nki1OqmefAeb_NqMLDNSlPE8U9svqYrC/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Português: linguagens, 4º ano'::text, 'William Roberto Cereja; Carolina Dias Vianna; Paula Baracat de Grande'::text, 'Atual'::text, '8ª edição, 2021'::text, '9788557692367'::text, null::text),
  (2, 'Matemática', 'Matemática 4', 'Ênio Silveira; Cláudio Marques', 'Moderna', '5. ed., 2019', '9788516119812', null),
  (3, 'Ciências', 'Buriti Plus Ciências 4', null, 'Moderna', '1. ed., 2018', '9788516112912', null),
  (4, 'História', 'Aprender Juntos história, 4º ano', 'Mônica Lungov; Raquel dos Santos Funari', 'SM', '8ª edição, 2024', '9788541834308', null),
  (5, 'Geografia', 'Buriti plus Geografia 4', null, 'Moderna', '1ª edição, 2018', '9788516112998', null),
  (6, 'Inglês', 'Hello! Kids 4º ano', 'Rita de Brugin de Faria; Eliete Canesi Morino', 'Ática', '6º edição, 2023', null, null),
  (7, 'Filosofia', 'Cidadania Moral e Ética, 4º ano', 'Armando Moraes; Maria Doledade da Costa', 'Construir', '5ª edição, 2026', null, 'Marcado como novo na lista.'),
  (8, 'Extraclasse, 1º bimestre', 'O menino que furou o céu', 'João Anzanello Carrascoza', 'Scipione', null, null, null),
  (9, 'Extraclasse, 2º bimestre', 'Capulana: um pano estampado de histórias', 'Heloisa Pires; Mário Lemos; Vanina Starkoff', 'Scipione', null, null, null),
  (10, 'Extraclasse, 3º bimestre', 'História meio ao contrário', 'Ana Maria Machado', 'Ática', null, null, null),
  (11, 'Extraclasse, 4º bimestre', 'Amor inteiro para meio-irmão', 'Cristina Agostinho', 'Ática', null, null, null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '5-ano', '5º ano', '', 'https://drive.google.com/file/d/1G42J0HLAWw8oPT_gfLqETPuczokBRVmJ/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Português: linguagens, 5º ano'::text, 'William Roberto Cereja; Carolina Dias Vianna; Paula Baracat de Grande'::text, 'Atual'::text, '8ª edição, 2021'::text, '9788557692374'::text, null::text),
  (2, 'Matemática', 'Matemática 5', 'Ênio Silveira; Cláudio Marques', 'Moderna', '5. ed., 2019', '9788516119843', null),
  (3, 'Ciências', 'Buriti Plus Ciências 5', null, 'Moderna', '1. ed., 2018', '9788516112936', null),
  (4, 'História', 'Aprender Juntos história, 5º ano', 'Mônica Lungov; Raquel dos Santos Funari', 'SM', '8ª edição, 2024', '9788541834261', null),
  (5, 'Geografia', 'Buriti plus Geografia 5', null, 'Moderna', '1. ed.', '9788516113018', null),
  (6, 'Inglês', 'Hello! Kids 5º ano', 'Rita de Brugin de Faria; Eliete Canesi Morino', 'Ática', '6º edição, 2023', null, null),
  (7, 'Filosofia', 'Cidadania Moral e Ética, 5º ano', 'Armando Moraes; Maria Doledade da Costa', 'Construir', '5ª edição, 2026', null, 'Marcado como novo na lista.'),
  (8, 'Extraclasse, 1º bimestre', 'A hora da decisão', 'Raul Drewnick', 'Ática', null, null, null),
  (9, 'Extraclasse, 2º bimestre', 'Caminho de Volta', 'Luís Fernando Pereira', 'Ática', null, null, null),
  (10, 'Extraclasse, 3º bimestre', 'O Livro dos sustos', 'Rosana Rios', 'Ática', null, null, null),
  (11, 'Extraclasse, 4º bimestre', 'Clarice Bean tem um problema', 'Lauren Child', 'Ática', null, null, null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '6-ano', '6º ano', '', 'https://drive.google.com/file/d/1jopHANmpWY78lt1GHI5ngcM8go0XZb6n/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Português Linguagens, 6º ano'::text, 'William Cereja; Carolina Dias Vianna'::text, 'Atual'::text, '10ª edição, 2022'::text, null::text, null::text),
  (2, 'Matemática', 'Teláris Essencial: Matemática 6º ano', 'Luiz Roberto Dante; Fernando Viana', 'Ática', '1. ed., 2022', '9786557674918', null),
  (3, 'Ciências', 'Teláris Essencial: Ciências: 6º ano', 'Fernando Gewandsznajder; Helena Pacca', 'Ática', '1ª Edição, 2022', '9786557674710', null),
  (4, 'Geografia', 'Teláris Essencial: Geografia: 6º ano', 'Anselmo Lázaro Branco; Bruno Silva Prado; Eduardo Campos', 'Ática', '1ª Edição, 2022', '9786557674994', null),
  (5, 'História', 'Amplitude História 6', 'Arthur Caser; Cristiano Campos; Gabriel Onofre; Guido Fabiano; Julio Paixão Santos', 'Editora do Brasil', '1ª edição', '9788510090582', null),
  (6, 'Inglês', 'Our Way 1', 'Eduardo Amos; Elisabeth Prescher; Ernesto Pasqualin', null, '9ª edição', '9788516123215', null),
  (7, 'Espanhol', 'Ventana al español: 1', 'Roberta Amendola (editora responsável)', 'Moderna (Santillana)', '3. ed.', '9786557797792', null),
  (8, 'Filosofia', 'Encontro com a Filosofia 6', 'Ricardo Melani', 'Moderna', '3ª ed., 2022', null, null),
  (9, 'Extraclasse, 1º bimestre', 'A voz do Silêncio', null, 'Scipione', null, null, 'Coleção Diálogo.'),
  (10, 'Extraclasse, 2º bimestre', 'A Turma da Rua Quinze', null, 'Ática', null, null, 'Coleção Vaga-Lume.'),
  (11, 'Extraclasse, 3º bimestre', 'O menino sem imaginação', null, 'Ática', null, null, 'Coleção Sinal Aberto.'),
  (12, 'Extraclasse, 4º bimestre', 'E-Mãe: A Internet me aprontou uma', null, 'Scipione', null, null, 'Coleção Diálogo.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '7-ano', '7º ano', '', 'https://drive.google.com/file/d/12w70x0SwXcALTdylfIKCkeNP1sqGy19i/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Português Linguagens, 7º ano'::text, 'William Cereja; Carolina Dias Vianna'::text, 'Atual'::text, '10ª edição, 2022'::text, null::text, null::text),
  (2, 'Matemática', 'Teláris Essencial: Matemática 7º ano', 'Luiz Roberto Dante; Fernando Viana', 'Ática', '1. ed., 2022', '9786557674932', null),
  (3, 'Ciências', 'Teláris Essencial: Ciências: 7º ano', 'Fernando Gewandsznajder; Helena Pacca', 'Ática', '1ª Edição, 2022', '9786557674734', null),
  (4, 'Geografia', 'Teláris Essencial: Geografia: 7º ano', 'Anselmo Lázaro Branco; Bruno Silva Prado; Eduardo Campos', 'Ática', '1ª Edição, 2022', '9786557675014', null),
  (5, 'História', 'Amplitude História 7', 'Arthur Caser; Cristiano Campos; Gabriel Onofre; Guido Fabiano; Julio Paixão Santos', 'Editora do Brasil', '1ª edição', '9788510090131', null),
  (6, 'Inglês', 'Our Way 2', 'Eduardo Amos; Elisabeth Prescher; Ernesto Pasqualin', 'Richmond', '9ª edição', '9788516123239', null),
  (7, 'Espanhol', 'Ventana al español: 2', 'Roberta Amendola (editora responsável)', 'Moderna (Santillana)', '3. ed.', '9786557797815', null),
  (8, 'Filosofia', 'Encontro com a Filosofia 7', 'Ricardo Melani', 'Moderna', '3ª ed., 2022', null, null),
  (9, 'Extraclasse, 1º bimestre', 'Circo de palavras', 'Millôr Fernandes', 'Ática', null, null, null),
  (10, 'Extraclasse, 2º bimestre', 'Histórias divertidas', 'Stanislaw Ponte Preta; Lima Barreto', 'Ática', null, null, null),
  (11, 'Extraclasse, 3º bimestre', 'Um país chamado infância', 'Moacyr Scliar', 'Ática', null, null, null),
  (12, 'Extraclasse, 4º bimestre', 'Varal de Poesia', null, 'Ática', null, null, 'Coleção Quero Ler.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '8-ano', '8º ano', '', 'https://drive.google.com/file/d/1M95n_DFzmvzpOJZlwle4vyRZo-d7rgdN/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Português Linguagens, 8º ano'::text, 'William Cereja; Carolina Dias Vianna'::text, 'Atual'::text, '10ª edição, 2022'::text, null::text, null::text),
  (2, 'Matemática', 'Teláris Essencial: Matemática 8º ano', 'Luiz Roberto Dante; Fernando Viana', 'Ática', '1. ed., 2022', '9786557674956', null),
  (3, 'Ciências', 'Teláris Essencial: Ciências: 8º ano', 'Fernando Gewandsznajder; Helena Pacca', 'Ática', '1ª Edição, 2022', '9786557674758', null),
  (4, 'Geografia', 'Teláris Essencial: Geografia: 8º ano', 'Anselmo Lázaro Branco; Bruno Silva Prado; Eduardo Campos', 'Ática', '1ª Edição, 2022', '9786557675038', null),
  (5, 'História', 'Amplitude História 8', 'Arthur Caser; Cristiano Campos; Gabriel Onofre; Guido Fabiano; Julio Paixão Santos', 'Editora do Brasil', '1ª edição', '9788510089432', null),
  (6, 'Inglês', 'Our Way 3', 'Eduardo Amos; Elisabeth Prescher; Ernesto Pasqualin', 'Richmond', '9ª edição', '9788516123277', null),
  (7, 'Espanhol', 'Ventana al español: 3', 'Roberta Amendola (editora responsável)', 'Moderna (Santillana)', '3. ed.', '9786557797839', null),
  (8, 'Filosofia', 'Encontro com a Filosofia 8', 'Ricardo Melani', 'Moderna', '3ª ed., 2022', null, null),
  (9, 'Extraclasse, 1º bimestre', 'Revolução em mim', 'Marcia Kupstas', 'Ática', null, null, null),
  (10, 'Extraclasse, 2º bimestre', 'Diário do outro', null, 'Atual', null, null, 'Coleção Entre Linhas.'),
  (11, 'Extraclasse, 3º bimestre', 'A face oculta: Uma história de bullying e cyberbullying', 'Maria Tereza Maldonado', 'Saraiva', null, null, null),
  (12, 'Extraclasse, 4º bimestre', 'Cenas de intolerância', 'Caio Fernando Abreu; Carlos Queiroz Telles; Dias Gomes; Gianfrancesco Guarnieri; Joracy Camargo; Plínio Marcos', 'Ática', null, null, null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '9-ano', '9º ano', '', 'https://drive.google.com/file/d/1oStU_GVTdICrs-KxEh7qoZ-x2N1pHgps/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Português Linguagens, 9º ano'::text, 'William Cereja; Carolina Dias Vianna'::text, 'Atual'::text, '10ª edição, 2022'::text, null::text, null::text),
  (2, 'Matemática', 'Teláris Essencial: Matemática 9º ano', 'Luiz Roberto Dante; Fernando Viana', 'Ática', '1. ed., 2022', '9786557674970', null),
  (3, 'Ciências', 'Teláris Essencial: Ciências: 9º ano', 'Fernando Gewandsznajder; Helena Pacca', 'Ática', '1ª Edição, 2022', '9786557674772', null),
  (4, 'Geografia', 'Teláris Essencial: Geografia: 9º ano', 'Anselmo Lázaro Branco; Bruno Silva Prado; Eduardo Campos', 'Ática', '1ª Edição, 2022', '9786557675052', null),
  (5, 'História', 'Amplitude História 9', 'Arthur Caser; Cristiano Campos; Gabriel Onofre; Guido Fabiano; Julio Paixão Santos', 'Editora do Brasil', '1ª edição', '9788510089401', null),
  (6, 'Inglês', 'Our Way 4', 'Eduardo Amos; Elisabeth Prescher; Ernesto Pasqualin', 'Richmond', '9ª edição', '9788516103477', null),
  (7, 'Espanhol', 'Ventana al español: 4', 'Roberta Amendola (editora responsável)', 'Moderna (Santillana)', '3. ed.', '9786557797853', null),
  (8, 'Filosofia', 'Encontro com a Filosofia 9', 'Ricardo Melani', 'Moderna', '3ª ed., 2022', null, null),
  (9, 'Extraclasse, 1º bimestre', 'Quarto de despejo: Teatro Baseado no Diário de Carolina', null, 'Ática', null, null, 'Coleção Avulso.'),
  (10, 'Extraclasse, 2º bimestre', 'Contos Brasileiros 2', null, 'Ática', null, null, 'Coleção Para Gostar de Ler.'),
  (11, 'Extraclasse, 3º bimestre', 'Uma Garota Bonita', null, 'Ática', null, null, 'Coleção Descobrindo Os Clássicos.'),
  (12, 'Extraclasse, 4º bimestre', 'Aluísio de Azevedo e O Cortiço', null, null, null, null, 'Coleção Obra prima.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-serie', '1ª série', '', 'https://drive.google.com/file/d/1t9TcSiUBe90n66IfTLUNA8qMX9KX8sDA/view', 'completa', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Anglo: 1° ano do Ensino Médio'::text, null::text, 'SOMOS'::text, null::text, null::text, null::text),
  (2, 'Extraclasse, 1º bimestre', 'Trago na boca a memória do meu fim', 'Marcia Kupstas', 'Ática', null, null, null),
  (3, 'Extraclasse, 2º bimestre', 'Além do ponto e outros contos', 'Caio Fernando Abreu', 'Ática', null, null, null),
  (4, 'Extraclasse, 3º bimestre', 'Irmãos de Guerra', 'Daniel Lafrance; Sharon E. McKay', 'Ática', null, null, null),
  (5, 'Extraclasse, 4º bimestre', 'Iracema', 'José de Alencar', 'Ática', null, null, null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-serie', '2ª série', '', 'https://drive.google.com/file/d/11T-CNT7qy4BgGzW4DLSigCg07PggZgaG/view', 'completa', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Anglo: 2° ano do Ensino Médio'::text, null::text, 'SOMOS'::text, null::text, null::text, null::text),
  (2, 'Extraclasse, 1º bimestre', 'Assassinato da rua Morgue e outras histórias', 'Edgar Allan Poe', 'Saraiva', null, null, null),
  (3, 'Extraclasse, 2º bimestre', 'Alienista', 'Luiz Antonio Aguiar; Machado de Assis; Cesar Lobo', 'Ática', null, null, null),
  (4, 'Extraclasse, 3º bimestre', 'Vozes do retrato', 'Dalton Trevisan', 'Ática', null, null, null),
  (5, 'Extraclasse, 4º bimestre', 'Penélope manda lembranças', 'Marina Colasanti', 'Ática', null, null, null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-serie', '3ª série', '', 'https://drive.google.com/file/d/1ABlfXYW8v1vhCP6JiR2GNxpN-z8eIlQi/view', 'completa', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Anglo: 3° ano do Ensino Médio'::text, null::text, 'SOMOS'::text, null::text, null::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-2', 'Grupo 1 (G1)', '', 'https://drive.google.com/file/d/1dWFpytxQsmnFIi4MHnbwWh6HlWFreLjR/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Anglo: Educação Infantil - Infantil 1'::text, null::text, 'Somos'::text, null::text, null::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-3', 'Grupo 2 (G2)', '', 'https://drive.google.com/file/d/10tqb8dyzhHVmchCHa3DO2sOJMSgKY46n/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Anglo: Educação Infantil - Infantil 2'::text, null::text, 'Somos'::text, null::text, null::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-4', 'Grupo 3 (G3)', '', 'https://drive.google.com/file/d/1FJO7AMPNigjahIi11f5R-Cj4W1tm_DCp/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Anglo: Educação Infantil - Infantil 3'::text, null::text, 'Somos'::text, null::text, null::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-5', 'Grupo 4 (G4)', '', 'https://drive.google.com/file/d/13xasYhgiHA894j7bEvYxeOMerzs-qtyf/view', 'parcial', 'O documento oficial traz também cadernos, papelaria e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'colegio-niteroi'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Anglo: Educação Infantil - Infantil 4'::text, null::text, 'Somos'::text, null::text, null::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-1', 'Berçário EVA', 'Berçário EVA', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Bercario-EVA-Espaco-de-Vivencias-Afetivas-2027.pdf', 'link', 'O documento desta etapa pede materiais de uso pessoal. Não lista livros com título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-1', 'Grupo 1', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Educacao-Infantil-Grupo-1-2027-1.pdf', 'link', 'O documento desta etapa pede só materiais de uso pessoal e livros de história de escolha livre, sem título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-2', 'Grupo 2', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Educacao-Infantil-Grupo-2-2027.pdf', 'link', 'O documento desta etapa pede só materiais de uso pessoal e livros de história de escolha livre, sem título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-2', 'Grupo 2', 'Programa Bilíngue', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Programa-Bilingue-GRUPO-2-2027.pdf', 'link', 'O documento do programa bilíngue desta etapa pede materiais, sem livro com título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-3', 'Grupo 3', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Educacao-Infantil-Grupo-3-2027.pdf', 'link', 'O documento desta etapa pede só materiais de uso pessoal e livros de história de escolha livre, sem título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-3', 'Grupo 3', 'Programa Bilíngue', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Programa-Bilingue-GRUPO-3-2027.pdf', 'link', 'O documento do programa bilíngue desta etapa pede materiais, sem livro com título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-4', 'Grupo 4', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Educacao-Infantil-Grupo-4-2027-1.pdf', 'link', 'O documento desta etapa pede só materiais de uso pessoal e livros de história de escolha livre, sem título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-4', 'Grupo 4', 'Programa Bilíngue', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Programa-Bilingue-GRUPO-4-2027.pdf', 'link', 'O documento do programa bilíngue desta etapa pede materiais, sem livro com título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-5', 'Grupo 5', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Educacao-Infantil-Grupo-5-2027.pdf', 'link', 'O documento desta etapa pede só materiais de uso pessoal e livros de história de escolha livre, sem título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-5', 'Grupo 5', 'Programa Bilíngue', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Programa-Bilingue-GRUPO-5-2027.pdf', 'link', 'O documento do programa bilíngue desta etapa pede materiais, sem livro com título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-ano', '1º ano', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Ensino-Fundamental-1o-Ano-2027-1.pdf', 'parcial', 'A lista pede também o material de Matemática Innovamat, comprado direto no site da empresa. O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Na ponta da língua - 1° ano'::text, 'Natércia Rossi; Regina Carvalho'::text, 'Access'::text, null::text, '9786588533079'::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-ano', '2º ano', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Ensino-Fundamental-2o-Ano-2027-1.pdf', 'parcial', 'A lista pede também o material de Matemática Innovamat, comprado direto no site da empresa. O livro do projeto literário "Entre na Roda" será pedido no início do ano. O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Na ponta da língua - 2º Ano'::text, 'Natércia Rossi; Regina Carvalho'::text, 'Access'::text, null::text, '9786588533093'::text, null::text),
  (2, 'Dicionário', 'Dicionário Houaiss', null, 'Objetiva', null, '9788516101473', null),
  (3, 'História e Geografia', 'A escola, a casa (Coleção Viva a nossa turma)', 'Aracy do Rego Antunes; Maria de Lourdes Araújo Trindade; Tomoko Paganelli', 'Access', null, '9786588533413', null),
  (4, 'Ciências', 'Conjunto Faça! Ciências - 2º Ano', 'Geslie Coelho', 'FTD', '2ª Edição', null, 'O código impresso na lista (7908439330138) é código de barras da editora, não ISBN.'),
  (5, 'Inglês', 'Next Station - Student''s Book with Workbook - 2', 'Amanda Cant; Denise Santos; Mary Charrington; Sarah Elizabeth Sprague; Thelma de Carvalho Guimarães', 'Macmillan', '2nd Edition', '9786685763386', null),
  (6, 'Inglês', 'Fantastic Freddy', 'Donna Shaw', 'Macmillan Children''s Readers', null, '9780230010048', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-ano', '3º ano', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Ensino-Fundamental-3o-Ano-2027-2.pdf', 'parcial', 'A escola avisa que o material Lego Zoom será detalhado em circular. O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Na ponta da língua 3 - 3º Ano'::text, 'Natércia Rossi; Regina Carvalho'::text, 'Access'::text, '9ª edição'::text, '9786588533048'::text, null::text),
  (2, 'Dicionário', 'Dicionário Houaiss', null, 'Objetiva', null, '9788516101473', null),
  (3, 'Projeto literário', 'Lolo Barnabé', 'Eva Furnari', 'Moderna', null, '9788516066437', null),
  (4, 'Projeto literário', 'Os tesouros de Monifa', 'Sonia Rosa', 'Brinque-Book', null, '9788574122601', null),
  (5, 'Projeto literário', 'O tempo', 'Raquel Sarmet', 'Edição do Autor', null, '9786587353081', null),
  (6, 'Projeto literário', 'Coisas de onça', 'Daniel Munduruku', 'Jovem', null, '9788572722902', null),
  (7, 'Matemática', 'Conjunto Faça Matemática - Saber - 3º Ano', 'Kátia Stocco Smole; Maria Ignez Diniz; Vlademir Marim', 'FTD', null, null, 'O código impresso na lista (7908439330091) é código de barras da editora, não ISBN.'),
  (8, 'História e Geografia', 'O bairro - Viva a nossa turma', 'Aracy do Rego Antunes; Maria de Lourdes Araújo Trindade; Tomoko Paganelli', 'Access', '9ª edição (edição nova)', '9786588533352', null),
  (9, 'Ciências', 'Conjunto Faça! Ciências - 3º Ano', 'Geslie Coelho', 'FTD', null, null, 'O código impresso na lista (7908439330145) é código de barras da editora, não ISBN.'),
  (10, 'Inglês', 'Next Station - Student''s Book with Workbook - 3', 'Amanda Cant; Denise Santos; Mary Charrington; Sarah Elizabeth Sprague; Thelma de Carvalho Guimarães', 'Macmillan', '2nd Edition', '9786685763393', null),
  (11, 'Inglês', 'Endangered Animals / A Safari Adventure', 'Alex Raynham', 'Macmillan Children''s Readers', null, '9781380037732', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '4-ano', '4º ano', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Ensino-Fundamental-4o-Ano-2027-1.pdf', 'parcial', 'A escola avisa que o material Lego Zoom será detalhado em circular. A lista pede ainda o jogo de tabuleiro Napier (Adoleta Jogos). O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Na ponta da língua - 4º Ano'::text, 'Natércia Rossi; Regina Carvalho'::text, 'Access'::text, '9ª Edição'::text, '9786588533031'::text, null::text),
  (2, 'Projeto literário', 'Marlene - a rainha diferente', 'Mona Vilardo', 'Lerconecta', null, '9786586367461', 'A escola informa que este livro será adquirido em atividade na escola.'),
  (3, 'Projeto literário', 'Flores de ébano', 'Alexandra Lima da Silva', 'Mazza Edições', null, '9786557490037', null),
  (4, 'Projeto literário', 'A festa da onça', 'Wilson Marques', 'Brinque-Book', null, '9786556540467', null),
  (5, 'Matemática', 'Conjunto Faça Matemática - Saber - 4º Ano', 'Kátia Stocco Smole; Maria Ignez Diniz; Vlademir Marim', 'FTD', null, null, 'O código impresso na lista (7908439330107) é código de barras da editora, não ISBN.'),
  (6, 'História e Geografia', 'O município de Niterói - Coleção Viva a nossa turma', 'Aracy do Rego Antunes; Maria de Lourdes Araújo Trindade; Tomoko Paganelli', 'Access', '8ª edição', '9786588533420', null),
  (7, 'Ciências', 'Conjunto Faça! Ciências - 4º ano', 'Geslie Coelho', 'FTD', null, null, 'O código impresso na lista (7908439330152) é código de barras da editora, não ISBN.'),
  (8, 'Inglês', 'Next Station - Student''s Book with Workbook - 4', 'Amanda Cant; Denise Santos; Mary Charrington; Sarah Elizabeth Sprague; Thelma de Carvalho Guimarães', 'Macmillan', '2nd Edition', '9786685763409', null),
  (9, 'Inglês', 'Football Crazy / What a Goal!', 'Amanda Cant', 'Macmillan Children''s Readers', null, '9780230010161', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '5-ano', '5º ano', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/12/Lista-de-Material-Ensino-Fundamental-5o-Ano-2027-1.pdf', 'parcial', 'A escola avisa que o material Lego Zoom será detalhado em circular. A lista pede ainda o jogo de tabuleiro Arquimedes (Adoleta Jogos). O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Na ponta da língua - 5º Ano'::text, 'Natércia Rossi; Regina Carvalho'::text, 'Access'::text, '8ª edição'::text, '9786588533086'::text, null::text),
  (2, 'Gramática', 'Gramática Fundamental 5', 'Douglas Tufano', 'Moderna', '4ª edição', '9788516123451', 'Opcional.'),
  (3, 'Projeto literário', 'O poeta e o cavaleiro', 'Pedro Bandeira', 'Moderna', null, '9788516085391', null),
  (4, 'Projeto literário', 'Tomoromu, a árvore do mundo', 'Cristino Wapichana', 'SM', null, '9786557443699', null),
  (5, 'Projeto literário', 'Quatro contos de sabedoria dos povos africanos', 'Fabrice Alodjj; Juão Vaz', 'Alegriô', null, '9786585735100', null),
  (6, 'Matemática', 'Conjunto Faça Matemática - Saber - 5º Ano', 'Kátia Stocco Smole; Maria Ignez Diniz; Vlademir Marim', 'FTD', null, null, 'O código impresso na lista (7908439330114) é código de barras da editora, não ISBN.'),
  (7, 'História e Geografia', 'O Estado do Rio de Janeiro - Coleção Viva a nossa turma', 'Aracy do Rego Antunes; Maria de Lourdes de Araújo Trindade; Tomoko Iyda Paganelli', 'Access', '12ª edição', '9786588533291', null),
  (8, 'Ciências', 'Conjunto Faça! Ciências - 5º Ano', 'Geslie Coelho', 'FTD', null, null, 'O código impresso na lista (7908439330169) é código de barras da editora, não ISBN.'),
  (9, 'Inglês', 'Next Station - Student''s Book with Workbook - 5', 'Viv Lambert; Thelma de Carvalho Guimarães; Denise Santos', 'Macmillan', '2nd Edition', '9786685763836', null),
  (10, 'Inglês', 'New York / Adventure in the Big Apple', 'Paul Shipton', 'Macmillan Children''s Readers', null, '9781380041937', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-ano', '1º ano', 'Programa Bilíngue', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Programa-Bilingue-1o-ano-do-Ensino-Fundamental-2027.pdf', 'link', 'O documento do programa bilíngue desta série pede materiais, sem livro com título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-ano', '2º ano', 'Programa Bilíngue', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Programa-Bilingue-2o-ano-do-Ensino-Fundamental-2027.pdf', 'link', 'O documento do programa bilíngue desta série pede materiais, sem livro com título definido.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing;

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-ano', '3º ano', 'Programa Bilíngue', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Programa-Bilingue-3o-ano-do-Ensino-Fundamental-2027.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Programa bilíngue'::text, 'Oxford International Primary English - Student Book - Level 3'::text, 'Alison Barber; Izabella Hearn; Myra Murby'::text, 'Oxford'::text, null::text, '9781382019835'::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '4-ano', '4º ano', 'Programa Bilíngue', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Programa-Bilingue-4o-ano-do-Ensino-Fundamental-2027.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Programa bilíngue'::text, 'Oxford International Primary English - Student Book - Level 4'::text, 'Emma Danihel; Izabella Hearn'::text, 'Oxford'::text, null::text, '9781382019859'::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '5-ano', '5º ano', 'Programa Bilíngue', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Programa-Bilingue-5o-ano-do-Ensino-Fundamental-2027.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Programa bilíngue'::text, 'Oxford International Primary English - Student Book - Level 5'::text, 'Alison Barber; Izabella Hearn; Myra Murby'::text, 'Oxford'::text, null::text, '9781382019873'::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '6-ano', '6º ano', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Ensino-Fundamental-6o-Ano-2027-1.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Conexões e Vivências - Língua Portuguesa - 6º ano'::text, 'Lucia Teixeira; Silvia Maia de Sousa; Karla Faria; Nadja Pattresi'::text, 'Editora do Brasil'::text, '1ª edição, 2024'::text, '9788510100618'::text, null::text),
  (2, 'Dicionário', 'Mini Houaiss - Dicionário da Língua Portuguesa Integralmente Adaptado à Reforma Ortográfica', null, 'Moderna', null, '9788516101473', null),
  (3, 'Gramática', 'Português Básico e Essencial com Exercícios', 'Adriano Gama Cury', 'Lexikon', null, '9788583000341', null),
  (4, 'Projeto literário', 'Óculos de cor: ver e não enxergar', 'Lilia Moritz Schwarcz', 'Companhia das Letrinhas', null, '9788574069562', 'Língua Portuguesa, Produção Textual e História.'),
  (5, 'Projeto literário', 'Contos da floresta', 'Yaguarê Yamã', 'Peirópolis', null, '9788575961339', 'Língua Portuguesa, Produção Textual e Geografia. A lista grafa a editora como "Petrópolis".'),
  (6, 'Projeto literário', 'Caderno de rimas do João', 'Lázaro Ramos', 'Pallas', null, '9788534705332', 'Língua Portuguesa e Produção Textual.'),
  (7, 'Projeto literário', 'Todo mundo, no mundo todo, faz alguma coisa muito bem', 'Alê Motta', 'Perabook', null, '9786561211512', 'Língua Portuguesa e Produção Textual.'),
  (8, 'PSHE', 'Nascemos livres: a Declaração Universal dos Direitos Humanos em imagens', 'Adaptação de Bartolomeu Campos de Queirós', 'SM', null, '9788576751946', null),
  (9, 'Geografia e Ciências', 'Aquecimento global não dá rima com legal', 'César Obeid', 'Moderna', null, '9788516104702', null),
  (10, 'Matemática', 'Teláris Matemática - 6º ano', 'Luiz Roberto Dante; Fernando Viana', 'Ática/Plural', '3ª edição, 2019', '9788508193189', null),
  (11, 'História', 'História, Sociedade & Cidadania - 6º ano', 'Alfredo Boulos Júnior', 'FTD', '5ª edição, 2022', '9788596037174', null),
  (12, 'Ciências', 'Teláris - Ciências, 6º ano', 'Fernando Gewandsznajder; Helena Pacca', 'Ática/Plural', '3ª edição', '9788508193226', null),
  (13, 'Geografia', 'Teláris - Geografia - 6º ano', 'J. W. Vesentini; Vânia Vlach', 'Ática/Plural', '3ª edição', '9788508193066', null),
  (14, 'Espanhol', 'Nuevo Reporteros Brasil 1', null, 'Macmillan Education', null, '9788411572637', null),
  (15, 'Espanhol', 'Aventura en Machu Picchu', 'Alonso Santamarina', 'Edelsa', null, '9788477115755', null),
  (16, 'Inglês', 'Wider World 2nd Edition (BE) 1 Student Book + Online + Benchmark YLE', null, 'Pearson', 'Edição Britannica', '9788543029504', null),
  (17, 'Inglês', 'Wider World 2nd Edition (BE) Level 1 Workbook', null, 'Pearson', null, '9781292422770', null),
  (18, 'Inglês', 'Essential Grammar in Use - with key', 'Raymond Murphy', 'Cambridge', '4th edition', '9781107480537', null),
  (19, 'Inglês, dicionário', 'Dicionário Oxford Escolar (para estudantes brasileiros de inglês) Português-Inglês / Inglês-Português', null, 'Oxford', 'Nova edição, 2ª edição de 2007, com CD-ROM', '9780194403566', null),
  (20, 'Inglês', 'Robin Hood', 'Beth Reekles', 'Penguin Readers', 'Edição 1, 2020', '9780241463390', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '7-ano', '7º ano', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Ensino-Fundamental-7o-Ano-2027-1.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Conexões e Vivências - Língua Portuguesa - 7º ano'::text, 'Lucia Teixeira; Silvia Maia de Sousa; Karla Faria; Nadja Pattresi'::text, 'Editora do Brasil'::text, '1ª edição, 2024'::text, '9788510100632'::text, null::text),
  (2, 'Dicionário', 'Mini Houaiss - Dicionário da Língua Portuguesa Integralmente Adaptado à Reforma Ortográfica', null, 'Moderna', null, '9788516101473', null),
  (3, 'Gramática', 'Português Básico e Essencial com Exercícios', 'Adriano Gama Cury', 'Lexikon', null, '9788583000341', 'Sugestão da escola.'),
  (4, 'Ciências', 'Teláris - Ciências, 7º ano', 'Fernando Gewandsznajder; Helena Pacca', 'Ática/Plural', '3ª edição, 2020', '9788508193240', null),
  (5, 'Matemática', 'Teláris Matemática - 7º ano', 'Luiz Roberto Dante; Fernando Viana', 'Ática/Plural', '3ª edição, 2019', '9788508193202', null),
  (6, 'Projeto literário', 'Dom Quixote', 'Miguel de Cervantes; tradução e adaptação de Walcyr Carrasco', 'Moderna', null, '9788516079444', 'Língua Portuguesa e História.'),
  (7, 'Projeto literário', 'Viagem ao centro da Terra', 'Júlio Verne; tradução e adaptação de Walcyr Carrasco', 'Moderna', null, '9788516078898', 'Língua Portuguesa.'),
  (8, 'Projeto literário', 'Heroínas negras brasileiras: 15 cordéis', 'Jarid Arraes', 'Seguinte', null, '9788555341120', 'Língua Portuguesa, História e Produção Textual.'),
  (9, 'Projeto literário', 'Nariz de vidro', 'Mário Quintana', 'Moderna', null, '9788516084561', 'Língua Portuguesa e Produção Textual.'),
  (10, 'Projeto literário', 'Nós: uma antologia de literatura indígena', null, 'Companhia das Letrinhas', null, '9788574068640', 'Produção Textual.'),
  (11, 'História', 'História, Sociedade & Cidadania: 7º ano', 'Alfredo Boulos Júnior', 'FTD', '5ª edição, 2022', '9788596037198', null),
  (12, 'Geografia', 'Teláris - Geografia - 7º ano', 'J. W. Vesentini; Vânia Vlach', 'Ática/Plural', '3ª edição', '9788508193080', null),
  (13, 'Espanhol', 'Nuevo Reporteros Brasil 2', null, 'Macmillan Education', null, '9788411572873', null),
  (14, 'Espanhol', 'Cuentos para todo el año', 'Carles Cano', 'Anaya', null, '9788466753999', null),
  (15, 'Inglês', 'Wider World 2nd Edition (BE) 2 Student Book + Online + Benchmark YLE', null, 'Pearson', 'Edição Britannica', '9788543029511', null),
  (16, 'Inglês', 'Wider World 2nd Edition (BE) Level 2 Workbook', null, 'Pearson', null, '9781292422787', null),
  (17, 'Inglês', 'Three Short Stories of Sherlock Holmes', 'Sir Arthur Conan Doyle', 'Pearson English Readers', null, '9781408277980', null),
  (18, 'Inglês', 'Essential Grammar in Use - with key', 'Raymond Murphy', 'Cambridge', '4th edition', '9781107480537', null),
  (19, 'Inglês, dicionário', 'Dicionário Oxford Escolar (para estudantes brasileiros de inglês) Português-Inglês / Inglês-Português', null, 'Oxford', 'Nova edição, 2ª edição de 2007, com CD-ROM', '9780194403566', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '8-ano', '8º ano', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Ensino-Fundamental-8o-Ano-2027-1.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Conexões e Vivências - Língua Portuguesa - 8º ano'::text, 'Lucia Teixeira; Silvia Maia de Sousa; Karla Faria; Nadja Pattresi'::text, 'Editora do Brasil'::text, '1ª edição, 2024'::text, '9788510100601'::text, null::text),
  (2, 'Dicionário', 'Mini Houaiss - Dicionário da Língua Portuguesa Integralmente Adaptado à Reforma Ortográfica', null, 'Moderna', null, '9788516101473', null),
  (3, 'Gramática', 'Português Básico e Essencial com Exercícios', 'Adriano Gama Cury', 'Lexikon', null, '9788583000341', null),
  (4, 'Projeto literário', 'O santo e a porca', 'Ariano Suassuna', 'Nova Fronteira', '35ª edição, 2017', '9788520941638', null),
  (5, 'Projeto literário', 'Os meninos da Rua Paulo', 'Ferenc Molnár', 'Companhia das Letras', '2017', '9788535928464', null),
  (6, 'Projeto literário', 'A lua no cinema e outros poemas', 'Eucanaã Ferraz (org.)', 'Companhia das Letras', null, '9788535919325', null),
  (7, 'Projeto literário', 'Contos de Machado de Assis (Clássicos da literatura, versão escolar)', 'Machado de Assis', 'Melhoramentos', '2012', '9788506006863', null),
  (8, 'Projeto literário', 'Uma escuridão bonita', 'Ondjaki', 'Pallas', '2013', '9788534705080', null),
  (9, 'História', 'História, Sociedade & Cidadania - 8º ano', 'Alfredo Boulos Júnior', 'FTD', '5ª edição, 2022', '9788596037211', null),
  (10, 'Geografia', 'Teláris - Geografia - 8º ano', 'J. W. Vesentini; Vânia Vlach', 'Ática/Plural', '3ª edição', '9788508193103', null),
  (11, 'Matemática', 'Teláris Matemática - 8º ano', 'Luiz Roberto Dante; Fernando Viana', 'Ática/Plural', '3ª edição, 2019', '9788508193424', null),
  (12, 'Ciências', 'Teláris - Ciências, 8º ano', 'Fernando Gewandsznajder; Helena Pacca', 'Ática/Plural', '3ª edição, 2019', '9788508193462', null),
  (13, 'Inglês', 'Wider World 2nd Edition (BE) 3 Student Book + Online + Benchmark YLE', null, 'Pearson', 'Edição Britannica', '9788543029528', null),
  (14, 'Inglês', 'Wider World 2nd Edition (BE) Level 3 Workbook', null, 'Pearson', null, '9781292422794', null),
  (15, 'Inglês', 'Mysteries of the Unexplained - Level 3, com MP3 Pack', 'Kathy Burke', 'Pearson', null, '9781292110387', null),
  (16, 'Inglês', 'Essential Grammar in Use - with key', 'Raymond Murphy', 'Cambridge', '4th edition', '9781107480537', null),
  (17, 'Inglês, dicionário', 'Dicionário Oxford Escolar (para estudantes brasileiros de inglês) Português-Inglês / Inglês-Português', null, 'Oxford', 'Nova edição, 2ª edição de 2007, com CD-ROM', null, 'A lista desta série não informa o ISBN.'),
  (18, 'Espanhol', 'Nuevo Reporteros Brasil 3', null, 'Macmillan Education', null, '9788411572880', null),
  (19, 'Espanhol', 'Gramática básica del estudiante de español - Nueva edición revisada', null, 'Difusión', null, '9788418032110', 'Usada até a 2ª série do Ensino Médio.'),
  (20, 'Espanhol', 'Don Gil de las calzas verdes - Lectura para adolescentes', 'Tirso de Molina', 'ELI', null, '9788853621054', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '9-ano', '9º ano', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Ensino-Fundamental-9o-Ano-2027-2.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Conexões e Vivências - Língua Portuguesa - 9º ano'::text, 'Lucia Teixeira; Silvia Maia de Sousa; Karla Faria; Nadja Pattresi'::text, 'Editora do Brasil'::text, '1ª edição, 2024'::text, '9788510100588'::text, null::text),
  (2, 'Dicionário', 'Mini Houaiss - Dicionário da Língua Portuguesa Integralmente Adaptado à Reforma Ortográfica', null, 'Moderna', null, '9788516101473', null),
  (3, 'Gramática', 'Nova Gramática para o Ensino Médio', 'Cilene da Cunha Pereira; Edila Vianna da Silva; Maria Aparecida Lino Pauliukonis; Regina Célia Cabral Angelim', 'Lexikon', null, '9788583000334', null),
  (4, 'Projeto literário', 'A revolução dos bichos', 'George Orwell; tradução de Heitor Aquino Ferreira', 'Companhia das Letras', null, '9788535909555', null),
  (5, 'Projeto literário', 'Capitães da areia', 'Jorge Amado', 'Companhia das Letras', null, '9788535911695', null),
  (6, 'Projeto literário', 'A lua no cinema e outros poemas', 'Eucanaã Ferraz (org.)', 'Companhia das Letras', null, '9788535919325', null),
  (7, 'Projeto literário', 'A tragédia de Hamlet, príncipe da Dinamarca', 'William Shakespeare', 'Ubu', null, '9788571262553', null),
  (8, 'Projeto literário', 'Cartas para minha avó', 'Djamila Ribeiro', 'Companhia das Letras', null, '9786559210916', null),
  (9, 'Matemática', 'Teláris Matemática - 9º ano', 'Luiz Roberto Dante; Fernando Viana', 'Ática/Plural', '3ª edição, 2019', '9788508193448', null),
  (10, 'Geografia', 'Teláris - Geografia - 9º ano', 'J. W. Vesentini; Vânia Vlach', 'Ática/Plural', '3ª edição', '9788508193127', null),
  (11, 'Ciências químicas e biológicas', 'Teláris - Ciências - 9º ano', 'Fernando Gewandsznajder; Helena Pacca', 'Ática/Plural', '3ª edição, 2019', '9788508193486', null),
  (12, 'Ciências físicas', 'Conecte Live - Tópicos de Física - Volume 1', 'Ricardo Helou Doca; Ronaldo Fogo; Newton Villas Boas', 'Saraiva', '3ª edição', '9788547233723', null),
  (13, 'História', 'História, Sociedade & Cidadania - 9º ano', 'Alfredo Boulos Júnior', 'FTD', '5ª edição, 2022', '9788596037235', null),
  (14, 'Inglês', 'Wider World 2nd Edition (BE) 4 Student Book + Online + Benchmark YLE', null, 'Pearson', 'Edição Britannica', '9788543029535', null),
  (15, 'Inglês', 'Wider World 2nd Edition (BE) Level 4 Workbook', null, 'Pearson', null, '9781292422800', null),
  (16, 'Inglês', 'Macbeth - with E-Book and Resources', 'William Shakespeare; retold by Margaret Tarner', 'Macmillan Readers', null, '9781035160976', null),
  (17, 'Inglês', 'Essential Grammar in Use - with key', 'Raymond Murphy', 'Cambridge', '4th edition', '9781107480537', null),
  (18, 'Inglês, dicionário', 'Dicionário Oxford Escolar (para estudantes brasileiros de inglês) Português-Inglês / Inglês-Português', null, 'Oxford', 'Nova edição, 2ª edição de 2007, com CD-ROM', null, 'A lista desta série não informa o ISBN.'),
  (19, 'Espanhol', 'Nuevo Reporteros Brasil 4', null, 'Macmillan Education', null, '9788411572897', null),
  (20, 'Espanhol', 'Gramática básica del estudiante de español - Nueva edición revisada', null, 'Difusión', null, '9788418032110', 'Usada até a 2ª série do Ensino Médio.'),
  (21, 'Espanhol', 'Don Juan Tenorio (Colección Clásicos a Medida)', 'José Zorrilla', 'Anaya', null, '9788466794978', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-serie', '1ª série', '', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/12/Lista-de-Material-Ensino-Medio-1a-Serie-2027-3.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Arte'::text, '360º Arte por toda parte'::text, 'Solange Utuari; Daniela Libâneo; Fábio Sardo; Pascoal Ferrari'::text, 'FTD'::text, '1ª edição, 2015'::text, '9788520003091'::text, 'Código de barras 7898592130914. A lista avisa que o ISBN não é visível no ato da compra.'::text),
  (2, 'Gramática', 'Ser Protagonista Box: Gramática - Volume único', 'Ana Elisa de Arruda Penteado; Lília Santos Abreu-Tardelli; Manuela Prado; Marianka Gonçalves-Santa Bárbara; Mirella L. Cleto', 'SM', '1ª edição, 2015', '9788541809931', null),
  (3, 'Português', 'Literatura Brasileira: em diálogo com outras literaturas e outras linguagens', 'William Roberto Cereja; Carolina Dias Vianna', 'Atual', '6ª edição reformulada, 2013', '9786559450268', null),
  (4, 'Português', 'Texto e interação: uma proposta de produção textual a partir de gêneros e projetos - Volume único', 'William Roberto Cereja; Carolina Dias Vianna', 'Atual', '5ª ed., 2021', '9786559450305', null),
  (5, 'Dicionário', 'Mini Houaiss - Dicionário da Língua Portuguesa Integralmente Adaptado à Reforma Ortográfica', null, 'Moderna', null, '9788516101473', null),
  (6, 'Gramática', 'Nova Gramática para o Ensino Médio', 'Cilene da Cunha Pereira; Edila Vianna da Silva; Maria Aparecida Lino Pauliukonis; Regina Célia Cabral Angelim', 'Lexikon', null, '9788583000334', null),
  (7, 'Projeto literário', 'Auto da Compadecida', 'Ariano Suassuna', 'Agir', '35ª edição, 2005', '9788522006588', null),
  (8, 'Projeto literário', 'O crime do cais do Valongo', 'Eliana Alves Cruz', 'Record', '2026', '9788592736279', null),
  (9, 'Projeto literário', 'Poemas da recordação e outros movimentos', 'Conceição Evaristo', 'Malê', null, '9788592736118', null),
  (10, 'Projeto literário', 'Contos africanos dos países de língua portuguesa (Série Para Gostar de Ler)', 'Rita Chaves (org.)', 'Ática', '1ª edição', '9788508120536', null),
  (11, 'Inglês', 'Expand 2nd Edition Level 2 - Student''s Book and Workbook with Digital Resources on Pearson English Portal', null, 'Pearson', '2nd Edition', '9788543035819', null),
  (12, 'Inglês', 'British and American Short Stories', 'D. H. Lawrence', 'Pearson English Readers', null, '9781408276273', null),
  (13, 'Espanhol', 'Aula Internacional Plus - Libro del alumno 4 - B2.1', null, 'Difusión', null, '9788419236098', null),
  (14, 'Espanhol', 'Gramática básica del estudiante de español - Nueva edición revisada', null, 'Difusión', null, '9788418032110', 'Usada até a 2ª série do Ensino Médio.'),
  (15, 'Espanhol', 'Lazarillo de Tormes (Colección Clásicos a Medida)', 'Anónimo; adaptación de Juan Manuel Infante Moraño', 'Anaya', null, '9788466751711', null),
  (16, 'História', 'Teias da história geral e do Brasil', 'José Alves de Freitas Neto; Marcus Vinícius de Moraes', 'Harbra', '4ª edição', '9788529405667', null),
  (17, 'História', 'História: caderno de revisão - Volume único', 'Marieta de Moraes Ferreira; Mariana Guglielmo; Renato Franco', 'Editora do Brasil', null, '9788510064378', null),
  (18, 'Geografia', 'Projeto Múltiplo', 'João Carlos Moreira; Eustáquio de Sene', 'Scipione Didáticos', null, '9788526293960', null),
  (19, 'Filosofia', 'Conecte Live Filosofia - Volume único', 'Sílvio Gallo', 'Saraiva Didáticos', '1ª edição, 2019', '9788547233853', null),
  (20, 'Sociologia', 'Sociologia hoje', 'Henrique Amorim; Igor Renó; Celso Rocha', 'Ática', '3ª edição, 2022', '9788508197804', null),
  (21, 'PSHE e Sociologia', 'Constituição da República Federativa do Brasil', null, 'Saraiva', '61ª Edição', '9786551771156', null),
  (22, 'Matemática', 'Matemática: ciência e aplicações 1 - Conecte Live', 'Gelson Iezzi; Osvaldo Dolce; David Degenszajn', 'Saraiva', null, '9788547233938', null),
  (23, 'Química', 'Conecte Live - Química - Volume único', 'João Usberco', 'Saraiva', null, '9788547237202', null),
  (24, 'Física', 'Conecte Live - Tópicos de Física - Volume 2', 'Ricardo Helou Doca; Ronaldo Fogo; Newton Villas Boas', 'Saraiva', '3ª edição', '9788547234713', null),
  (25, 'Física', 'Conecte Live - Tópicos de Física - Volume 3', 'Ricardo Helou Doca; Ronaldo Fogo; Newton Villas Boas', 'Saraiva', '3ª edição', '9788547234737', null),
  (26, 'Biologia', 'Biologia - Volume único', 'Sérgio Linhares; Fernando Gewandsznajder; Helena Pacca', 'Ática', '3ª edição', '9788508189991', null),
  (27, 'Biologia', 'Antes e depois de Charles Darwin: como a ciência explica a origem das espécies (Col. Tópicos de Biologia)', 'Nelson Henrique Carvalho de Castro', 'Harbra', null, '9788529403717', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-serie', '2ª série', 'Alunos novos', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/12/Lista-de-Material-Ensino-Medio-2a-Serie-2027-1.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Gramática'::text, 'Ser Protagonista Box: Gramática - Volume único'::text, 'Ana Elisa de Arruda Penteado; Lília Santos Abreu-Tardelli; Manuela Prado; Marianka Gonçalves-Santa Bárbara; Mirella L. Cleto'::text, 'SM'::text, '1ª edição, 2015'::text, '9788541809931'::text, null::text),
  (2, 'Português', 'Literatura Brasileira: em diálogo com outras literaturas e outras linguagens', 'William Roberto Cereja; Carolina Dias Vianna', 'Atual', '6ª edição reformulada, 2013', '9786559450268', null),
  (3, 'Português', 'Texto e interação: uma proposta de produção textual a partir de gêneros e projetos - Volume único', 'William Roberto Cereja; Carolina Dias Vianna', 'Atual', '5ª ed., 2021', '9786559450305', null),
  (4, 'Dicionário', 'Mini Houaiss - Dicionário da Língua Portuguesa Integralmente Adaptado à Reforma Ortográfica', null, 'Moderna', null, '9788516101473', null),
  (5, 'Gramática', 'Nova Gramática para o Ensino Médio', 'Cilene da Cunha Pereira; Edila Vianna da Silva; Maria Aparecida Lino Pauliukonis; Regina Célia Cabral Angelim', 'Lexikon', null, '9788583000334', null),
  (6, 'Projeto literário', 'Lucíola (Série Bom Livro)', 'José de Alencar', 'Ática', null, '9788508145959', null),
  (7, 'Projeto literário', 'Dom Casmurro (Série Bom Livro)', 'Machado de Assis', 'Ática', null, '9788508145607', null),
  (8, 'Projeto literário', 'O cortiço (Série Bom Livro)', 'Aluísio Azevedo', 'Ática', null, '9788508145621', null),
  (9, 'Projeto literário', 'Poemas da recordação e outros movimentos', 'Conceição Evaristo', 'Malê', null, '9788592736118', null),
  (10, 'Inglês', 'Expand 2nd Edition Level 3 - Student''s Book and Workbook with Digital Resources on Pearson English Portal', null, 'Pearson', '2nd Edition', '9788543035826', null),
  (11, 'Inglês', 'British and American Short Stories', 'D. H. Lawrence', 'Pearson English Readers', null, '9781408276273', null),
  (12, 'Espanhol', 'Aula Internacional Plus - Libro del alumno 5 - B2.2', null, 'Difusión', null, '9788419236104', null),
  (13, 'Espanhol', 'Gramática básica del estudiante de español - Nueva edición revisada', null, 'Difusión', null, '9788418032110', 'Usada até a 2ª série do Ensino Médio.'),
  (14, 'Espanhol', 'Don Quijote de la Mancha (Colección Clásicos a Medida)', 'Miguel de Cervantes; adaptación de Paula López Hortas', 'Anaya', null, '9788466755047', null),
  (15, 'História', 'História em curso - Volume único', 'Marieta de Moraes Ferreira; Mariana Guglielmo; Renato Franco', 'Editora do Brasil', null, '9788510064552', null),
  (16, 'História', 'História: caderno de revisão - Volume único', 'Marieta de Moraes Ferreira; Mariana Guglielmo; Renato Franco', 'Editora do Brasil', null, '9788510064378', null),
  (17, 'Geografia', 'Projeto Múltiplo', 'João Carlos Moreira; Eustáquio de Sene', 'Scipione Didáticos', null, '9788526293960', null),
  (18, 'Filosofia', 'Conecte Live Filosofia - Volume único', 'Sílvio Gallo', 'Saraiva Didáticos', '1ª edição, 2019', '9788547233853', null),
  (19, 'Sociologia', 'Sociologia hoje', 'Henrique Amorim; Igor Renó; Celso Rocha', 'Ática', null, '9788508197804', null),
  (20, 'PSHE e Sociologia', 'Constituição da República Federativa do Brasil', null, 'Saraiva', '61ª Edição', '9786551771156', null),
  (21, 'Matemática', 'Matemática: ciência e aplicações 1 - Conecte Live', 'Gelson Iezzi; Osvaldo Dolce; David Degenszajn', 'Saraiva', null, '9788547233938', null),
  (22, 'Matemática', 'Matemática: ciência e aplicações 2 - Conecte Live', 'Gelson Iezzi; Osvaldo Dolce; David Degenszajn', 'Saraiva', null, '9788547233952', null),
  (23, 'Matemática', 'Matemática: ciência e aplicações 3 - Conecte Live', 'Gelson Iezzi; Osvaldo Dolce; David Degenszajn', 'Saraiva', null, '9788547233976', null),
  (24, 'Química', 'Conecte Live - Química - Volume único', 'João Usberco', 'Saraiva', null, '9788547237202', null),
  (25, 'Física', 'Conecte Live - Tópicos de Física - Volume 1', 'Ricardo Helou Doca; Ronaldo Fogo; Newton Villas Boas', 'Saraiva', '3ª edição', '9788547233723', null),
  (26, 'Biologia', 'Biologia - Volume único', 'Sérgio Linhares; Fernando Gewandsznajder; Helena Pacca', 'Ática', '3ª edição', '9788508189991', null),
  (27, 'Biologia', 'Meio ambiente. E eu com isso?', 'Nurit Bensusan', 'Peirópolis', null, '9788575966419', 'A lista grafa a editora como "Petrópolis".')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-serie', '2ª série', 'Renovação', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/12/Lista-de-Material-Ensino-Medio-2a-Serie-Renovacao-2027-3.pdf', 'parcial', 'Lista só para quem já estudava na escola. O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Projeto literário'::text, 'Lucíola (Série Bom Livro)'::text, 'José de Alencar'::text, 'Ática'::text, null::text, '9788508145959'::text, null::text),
  (2, 'Projeto literário', 'Dom Casmurro (Série Bom Livro)', 'Machado de Assis', 'Ática', null, '9788508145607', null),
  (3, 'Projeto literário', 'O cortiço (Série Bom Livro)', 'Aluísio Azevedo', 'Ática', null, '9788508145621', null),
  (4, 'Projeto literário', 'Poemas da recordação e outros movimentos', 'Conceição Evaristo', 'Malê', null, '9788592736118', null),
  (5, 'Inglês', 'Expand 2nd Edition Level 3 - Student''s Book and Workbook with Digital Resources on Pearson English Portal', null, 'Pearson', '2nd Edition', '9788543035826', null),
  (6, 'Espanhol', 'Aula Internacional Plus - Libro del alumno 5 - B2.2', null, 'Difusión', null, '9788419236104', null),
  (7, 'Espanhol', 'Don Quijote de la Mancha (Colección Clásicos a Medida)', 'Miguel de Cervantes; adaptación de Paula López Hortas', 'Anaya', null, '9788466755047', null),
  (8, 'Matemática', 'Matemática: ciência e aplicações 2 - Conecte Live', 'Gelson Iezzi; Osvaldo Dolce; David Degenszajn', 'Saraiva', null, '9788547233952', null),
  (9, 'Matemática', 'Matemática: ciência e aplicações 3 - Conecte Live', 'Gelson Iezzi; Osvaldo Dolce; David Degenszajn', 'Saraiva', null, '9788547233976', null),
  (10, 'Biologia', 'Meio ambiente. E eu com isso?', 'Nurit Bensusan', 'Peirópolis', null, '9788575966419', 'A lista grafa a editora como "Petrópolis".')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-serie', '3ª série', 'Alunos novos', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/11/Lista-de-Material-Ensino-Medio-3a-Serie-2027-1.pdf', 'parcial', 'A escola informa que o material de Inglês ou Espanhol é entregue em sala de aula. O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Arte'::text, '360º Arte por toda parte'::text, 'Solange Utuari; Daniela Libâneo; Fábio Sardo; Pascoal Ferrari'::text, 'FTD'::text, '1ª edição, 2015'::text, '9788520003091'::text, 'Código de barras 7898592130914. A lista avisa que o ISBN não é visível no ato da compra.'::text),
  (2, 'Português', 'Literatura Brasileira: em diálogo com outras literaturas e outras linguagens', 'William Roberto Cereja; Thereza Cochar Magalhães', 'Atual', '5ª edição reformulada, 2013', '9788535718652', null),
  (3, 'Gramática', 'Nova Gramática para o Ensino Médio', 'Cilene da Cunha Pereira; Edila Vianna da Silva; Maria Aparecida Lino Pauliukonis; Regina Célia Cabral Angelim', 'Lexikon', null, '9788583000334', null),
  (4, 'Dicionário', 'Mini Houaiss - Dicionário da Língua Portuguesa Integralmente Adaptado à Reforma Ortográfica', null, 'Moderna', null, '9788516101473', null),
  (5, 'Projeto literário', 'Vidas secas', 'Graciliano Ramos', 'Record', '2003', '9788501067340', null),
  (6, 'Projeto literário', 'A hora da estrela', 'Clarice Lispector', 'Rocco', '1988', '9788532508126', null),
  (7, 'Projeto literário', 'Torto arado', 'Itamar Vieira Junior', 'Todavia', null, '9786580309313', null),
  (8, 'Espanhol', 'Gramática básica del estudiante de español - Nueva edición revisada', null, 'Difusión', null, '9788418032110', null),
  (9, 'História', 'História Conecte Live - Volume 1', 'Ronaldo Vainfas; Sheila de Castro Faria; Jorge Luiz Ferreira; Georgina Silva dos Santos', 'Saraiva', null, '9788547233877', null),
  (10, 'História', 'História Conecte Live - Volume 2', 'Ronaldo Vainfas; Sheila de Castro Faria; Jorge Luiz Ferreira; Georgina Silva dos Santos', 'Saraiva', null, '9788547233891', null),
  (11, 'História', 'História Conecte Live - Volume 3', 'Ronaldo Vainfas; Sheila de Castro Faria; Jorge Luiz Ferreira; Georgina Silva dos Santos', 'Saraiva', null, null, 'ISBN impresso na lista: 978-854723382-1. O número não confere, então verifique com a escola.'),
  (12, 'Geografia', 'Projeto Múltiplo', 'João Carlos Moreira; Eustáquio de Sene', 'Scipione Didáticos', null, '9788526293960', null),
  (13, 'Filosofia', 'Conecte Live Filosofia - Volume único', 'Sílvio Gallo', 'Saraiva Didáticos', '1ª edição, 2019', '9788547233853', null),
  (14, 'Sociologia', 'Sociologia hoje', 'Henrique Amorim; Igor Renó; Celso Rocha', 'Ática', null, '9788508197804', null),
  (15, 'PSHE e Sociologia', 'Constituição da República Federativa do Brasil', null, 'Saraiva', '61ª Edição', '9786551771156', null),
  (16, 'Matemática', 'Matemática em suas mãos', 'Ricardo Viz', null, null, null, 'A lista não informa editora nem ISBN.'),
  (17, 'Química', 'Química 1 - Conecte Live', 'João Usberco; Edgard Salvador; Philippe Spitaleri', 'Saraiva', '3ª edição, 2018', '9788547234058', null),
  (18, 'Química', 'Química 2 - Conecte Live', 'João Usberco; Edgard Salvador; Philippe Spitaleri', 'Saraiva', '3ª edição, 2018', '9788547234072', null),
  (19, 'Química', 'Química 3 - Conecte Live', 'João Usberco; Edgard Salvador; Philippe Spitaleri', 'Saraiva', '3ª edição, 2018', '9788547234096', null),
  (20, 'Biologia', 'Biologia - Volume único', 'Sérgio Linhares; Fernando Gewandsznajder; Helena Pacca', 'Ática', '3ª edição', '9788508189991', null),
  (21, 'Física', 'Conecte Live - Tópicos de Física - Volume 1', 'Ricardo Helou Doca; Ronaldo Fogo; Newton Villas Boas', 'Saraiva', '3ª edição', '9788547233723', null),
  (22, 'Física', 'Conecte Live - Tópicos de Física - Volume 2', 'Ricardo Helou Doca; Ronaldo Fogo; Newton Villas Boas', 'Saraiva', '3ª edição', '9788547234713', null),
  (23, 'Física', 'Conecte Live - Tópicos de Física - Volume 3', 'Ricardo Helou Doca; Ronaldo Fogo; Newton Villas Boas', 'Saraiva', '3ª edição', '9788547234737', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-serie', '3ª série', 'Renovação', 'https://www.gaylussac.com.br/wp-content/uploads/sites/2/2026/12/Lista-de-Material-Ensino-Medio-3a-Serie-Renovacao-2027-1.pdf', 'parcial', 'Lista só para quem já estudava na escola. O documento oficial traz também cadernos, papelaria, jaleco e instrumentos musicais, que não transcrevemos. A escola vende o kit de livros completo e avisa que se confira a edição pedida.', true, '2026-12-22' from public.schools where slug = 'gaylussac'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Projeto literário'::text, 'Vidas secas'::text, 'Graciliano Ramos'::text, 'Record'::text, '2003'::text, '9788501067340'::text, null::text),
  (2, 'Projeto literário', 'A hora da estrela', 'Clarice Lispector', 'Rocco', '1988', '9788532508126', null),
  (3, 'Projeto literário', 'Torto arado', 'Itamar Vieira Junior', 'Todavia', null, '9786580309313', null),
  (4, 'Matemática', 'Matemática em suas mãos', 'Ricardo Viz', null, null, null, 'A lista não informa editora nem ISBN.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-2', 'Creche II', '', 'https://drive.google.com/file/d/1z5D8Uz_e_VD1akhN4N0k0umK4-oyyQnn/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Greenman and the Magic Forest Starter Pupils Book with Digital Pack'::text, null::text, 'Cambridge'::text, '2nd Edition'::text, '9781009219082'::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-3', 'Creche III', '', 'https://drive.google.com/file/d/1z5D8Uz_e_VD1akhN4N0k0umK4-oyyQnn/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Pippa and Pop Level 1 Pupil''s Book with Digital Pack British English'::text, null::text, 'Cambridge'::text, null::text, '9781108928267'::text, null::text),
  (2, 'Inglês', 'Pippa and Pop Level 1 Activity Book British English', null, 'Cambridge', null, '9781108928281', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-4', 'Pré I', '', 'https://drive.google.com/file/d/1z5D8Uz_e_VD1akhN4N0k0umK4-oyyQnn/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Pippa and Pop Level 2 Pupil''s Book with Digital Pack British English'::text, null::text, 'Cambridge'::text, null::text, '9781108928403'::text, null::text),
  (2, 'Inglês', 'Pippa and Pop Level 2 Activity Book British English', null, 'Cambridge', null, '9781108928410', null),
  (3, 'Alfabeto', 'Palavras, muitas palavras…', 'Ruth Rocha', 'Salamandra', '2013', '9788516085612', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-5', 'Pré II', '', 'https://drive.google.com/file/d/1z5D8Uz_e_VD1akhN4N0k0umK4-oyyQnn/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Pippa and Pop Level 3 Pupil''s Book with Digital Pack British English'::text, null::text, 'Cambridge'::text, null::text, '9781108928489'::text, null::text),
  (2, 'Inglês', 'Pippa and Pop Level 3 Activity Book British English', null, 'Cambridge', null, '9781108928496', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-ano', '1º ano', '', 'https://drive.google.com/file/d/1e5xNVu_SCX6Fg32XgH5Oir_vYO2LKI44/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Kid''s Box New Generation 1 Pupil''s Book with eBook'::text, null::text, 'Cambridge'::text, null::text, '9781108815574'::text, null::text),
  (2, 'Inglês', 'Kid''s Box New Generation 1 Activity Book with Digital Pack', null, 'Cambridge', null, '9781108895439', null),
  (3, 'Gramática', 'Descobrindo a gramática: volume 1', 'Gilio Giacomozzi', 'FTD', '1. ed., 2021', '9786557422748', null),
  (4, 'Matemática', 'Matemática. 1º ano', 'Ênio Silveira; Cláudio Marques', 'Moderna', '5. ed., 2019', '9788516119720', null),
  (5, 'Educação tecnológica', 'O guia do inovador das galáxias 1º ano', 'Educação Maker', 'Nave à Vela', '2025', '9786586966329', null),
  (6, 'Leitura, 1º período', 'Meus lápis de cor são só meus', 'Ruth Rocha', 'Global', '2022', '9786556122533', null),
  (7, 'Leitura, 2º período', 'O monstro que adorava ler', 'Lili Chartrand', 'SM', '2. ed., 2015', '9788541812498', null),
  (8, 'Leitura, 3º período', 'Pronto, foguete, vamos!', 'Estevão Azevedo', 'FTD', '2021', '9786557421345', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-ano', '2º ano', '', 'https://drive.google.com/file/d/1e5xNVu_SCX6Fg32XgH5Oir_vYO2LKI44/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Kid''s Box New Generation 2 Pupil''s Book with eBook'::text, null::text, 'Cambridge'::text, null::text, '9781108815727'::text, null::text),
  (2, 'Inglês', 'Kid''s Box New Generation 2 Activity Book with Digital Pack', null, 'Cambridge', null, '9781108895491', null),
  (3, 'Português', 'Aprender Juntos Português 2: 2º ano', 'Cícero de Oliveira Silva; Elizabeth Gavioli de Oliveira Silva; Márcia Cristina Abromovick', 'SM', '9. ed., 2024', '9788541831765', null),
  (4, 'Dicionário', 'Dicionário Houaiss Ilustrado', 'Antônio Houaiss', 'Moderna', '2016', '9788516104825', null),
  (5, 'Matemática', 'Matemática. 2º Ano', 'Ênio Silveira; Cláudio Marques', 'Moderna', '5. ed., 2019', '9788516119751', null),
  (6, 'História', 'Aprender Juntos História 2: 2º Ano', 'Mônica Lungov; Raquel dos Santos Funari', 'SM', '8. ed., 2024', '9788541834285', null),
  (7, 'Geografia', 'Aprender Juntos Geografia 2: 2º Ano', 'Leda Leonardo da Silvia', 'SM', '8. ed., 2024', '9788541834506', null),
  (8, 'Ciências', 'Projeto presente Ciências 2º Ano', 'Lilian Bacich; Célia R. Carone; Edilson A. Pichiliani', 'Moderna Santillana', '6. ed., 2023', '9788552724537', null),
  (9, 'Educação tecnológica', 'O guia do inovador das galáxias 2º ano', 'Educação Maker', 'Nave à Vela', '2025', '9786586966367', null),
  (10, 'Leitura, 1º período', 'Carolina Maria de Jesus', 'Orlando Nilha', 'Mostarda', '1. ed., 2019', '9786580942053', null),
  (11, 'Leitura, 2º período', 'Doze lendas brasileiras: como nasceram as estrelas', 'Clarice Lispector', 'Rocquinho', '2025', '9788562500725', null),
  (12, 'Leitura, 3º período', 'Malala e seu lápis mágico', 'Malala Yousafzai', 'Companhia das Letrinhas', '1. ed., 2018', '9788574068114', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-ano', '3º ano', '', 'https://drive.google.com/file/d/1e5xNVu_SCX6Fg32XgH5Oir_vYO2LKI44/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Kid''s Box New Generation 3 Pupil''s Book with eBook'::text, null::text, 'Cambridge'::text, null::text, '9781108815826'::text, null::text),
  (2, 'Inglês', 'Kid''s Box New Generation 3 Activity Book with Digital Pack', null, 'Cambridge', null, '9781108895545', null),
  (3, 'Português', 'Aprender Juntos Português 3: 3º ano', 'Cícero de Oliveira Silva; Elizabeth Gavioli de Oliveira Silva', 'SM', '9. ed., 2024', '9788541831772', null),
  (4, 'Dicionário', 'Minidicionário Houaiss', 'Antônio Houaiss', 'Moderna', '5. ed., 2019', '9788516122034', null),
  (5, 'Matemática', 'Matemática. 3º Ano', 'Ênio Silveira; Cláudio Marques', 'Moderna', '5. ed., 2019', '9788516119782', null),
  (6, 'História', 'Aprender Juntos História 3: 3º Ano', 'Mônica Lungov; Raquel dos Santos Funari', 'SM', '8. ed., 2024', '9788541834292', null),
  (7, 'Geografia', 'Aprender Juntos Geografia 3: 3º Ano', 'Leda Leonardo da Silvia', 'SM', '8. ed., 2024', '9788541834476', null),
  (8, 'Ciências', 'Projeto presente Ciências 3º Ano', 'Lilian Bacich; Célia R. Carone; Edilson A. Pichiliani', 'Moderna Santillana', '6. ed., 2023', '9788552724551', null),
  (9, 'Educação tecnológica', 'O guia do inovador das galáxias 3º ano', 'Educação Maker', 'Nave à Vela', '2025', '9786586966343', null),
  (10, 'Leitura, 1º período', 'Descobrindo Niterói', 'Glória França', 'Imaginart', '2016', '9788567233079', null),
  (11, 'Leitura, 2º período', 'Diário de Pilar na Amazônia', 'Flávia Lins e Silva', 'Pequena Zahar', 'Nova edição, 2023', '9786588899533', 'A lista pede a "Nova edição: Urgente".'),
  (12, 'Leitura, 3º período', 'Maya e a turma da terra', 'Flávia Lins e Silva', 'Pequena Zahar', '2026', '9786588407202', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '4-ano', '4º ano', '', 'https://drive.google.com/file/d/1e5xNVu_SCX6Fg32XgH5Oir_vYO2LKI44/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Kid''s Box New Generation 4 Pupil''s Book with eBook'::text, null::text, 'Cambridge'::text, null::text, '9781108795487'::text, null::text),
  (2, 'Inglês', 'Kid''s Box New Generation 4 Activity Book with Digital Pack', null, 'Cambridge', null, '9781108889971', null),
  (3, 'Português', 'Aprender Juntos Português 4: 4º ano', 'Cícero de Oliveira Silva; Elizabeth Gavioli de Oliveira Silva; Greta Marchetti', 'SM', '9. ed., 2024', '9788541831789', null),
  (4, 'Dicionário', 'Minidicionário Houaiss', 'Antônio Houaiss', 'Moderna', '5. ed., 2019', '9788516122034', null),
  (5, 'Matemática', 'Matemática. 4º ano', 'Ênio Silveira; Cláudio Marques', 'Moderna', '5. ed., 2019', '9788516119812', null),
  (6, 'História', 'Aprender Juntos História 4: 4º Ano', 'Mônica Lungov; Raquel dos Santos Funari', 'SM', '8. ed., 2024', '9788541834308', null),
  (7, 'Geografia', 'Aprender Juntos Geografia 4: 4º Ano', 'Leda Leonardo da Silva', 'SM', '8. ed., 2024', '9788541834483', null),
  (8, 'Ciências', 'Projeto presente Ciências 4º Ano', 'Lilian Bacich; Célia R. Carone; Edilson A. Pichiliani', 'Moderna Santillana', '6. ed., 2023', '9788552724575', null),
  (9, 'Educação tecnológica', 'O guia do inovador das galáxias 4º ano', 'Educação Maker', 'Nave à Vela', '2025', '9786586966381', null),
  (10, 'Leitura, 1º período', 'Uma amizade (im)possível: as aventuras de Pedro e Aukê', 'Lília Moritz Schwarcz', 'Companhia das Letrinhas', '2022', '9786581776114', null),
  (11, 'Leitura, 2º período', 'Meu avô africano', 'Carmen Lucia Campos', 'Panda Books', '2010', '9788578880767', null),
  (12, 'Leitura, 3º período', 'Mamma mia!: história de uma imigrante italiana', 'Ricardo Dreguer', 'Moderna', '1. ed., 2015', '9788516099787', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '5-ano', '5º ano', '', 'https://drive.google.com/file/d/1e5xNVu_SCX6Fg32XgH5Oir_vYO2LKI44/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Kid''s Box New Generation 5 Pupil''s Book with eBook'::text, null::text, 'Cambridge'::text, null::text, '9781108795586'::text, null::text),
  (2, 'Inglês', 'Kid''s Box New Generation 5 Activity Book with Digital Pack', null, 'Cambridge', null, '9781108890038', null),
  (3, 'Português', 'Aprender Juntos Português 5: 5º ano', 'Cícero de Oliveira Silva; Elizabeth Gavioli de Oliveira Silva; Greta Marchetti', 'SM', '9. ed., 2024', '9788541831796', null),
  (4, 'Dicionário', 'Minidicionário Houaiss', 'Antônio Houaiss', 'Moderna', '5. ed., 2019', '9788516122034', null),
  (5, 'Matemática', 'Matemática: 5º ano', 'Ênio Silveira; Cláudio Marques', 'Moderna', '5. ed., 2019', '9788516119843', null),
  (6, 'História', 'Aprender Juntos História 5: 5º Ano', 'Mônica Lungov; Raquel dos Santos Funari', 'SM', '8. ed., 2024', '9788541834261', null),
  (7, 'Geografia', 'Aprender Juntos Geografia 5: 5º Ano', 'Leda Leonardo da Silva', 'SM', '8. ed., 2024', '9788541834490', null),
  (8, 'Ciências', 'Projeto presente Ciências 5º Ano', 'Lilian Bacich; Célia R. Carone; Edilson A. Pichiliani', 'Moderna Santillana', '6. ed., 2023', '9788552724599', null),
  (9, 'Educação tecnológica', 'Missão maker: 5º ano', 'Educação Maker', 'Nave à Vela', '2025', '9786586966022', null),
  (10, 'Leitura, 1º período', 'Viagem ao centro da Terra', 'Júlio Verne; adaptação de Penélope Martins', 'Ciranda Cultural', '2024', '9786526112366', null),
  (11, 'Leitura, 2º período', 'Dandara e Zumbi', 'Maria Julia Maltese', 'Mostarda', '2021', '9786588183021', null),
  (12, 'Leitura, 3º período', 'A terra dos meninos pelados', 'Graciliano Ramos', 'Junior/Record', '2014', '9788501027689', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '6-ano', '6º ano', '', 'https://drive.google.com/file/d/1lM0rbcexJIfDo0UwnCSO05oTwpGsIP0h/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Own it! Level 1 Student''s Book with Digital Pack'::text, null::text, 'Cambridge'::text, '2. ed., 2026'::text, '9781009811828'::text, 'A escola avisa que o livro mudou de edição.'::text),
  (2, 'Inglês', 'Own it! Level 1 Workbook with Digital Pack', null, 'Cambridge', '2. ed., 2026', '9781009811835', 'A escola avisa que o livro mudou de edição.'),
  (3, 'Português', 'Geração Alpha Língua Portuguesa. 6º Ano', 'Cibele Lopresti Costa; Greta Marchetti', 'SM', '6. ed., 2026', '9788541836012', 'Edição atualizada.'),
  (4, 'Dicionário', 'Minidicionário Houaiss', 'Antônio Houaiss', 'Moderna', '5. ed., 2019', '9788516122034', null),
  (5, 'Matemática', 'Matemática: compreensão e prática. 6º ano', 'Ênio Silveira; Cláudio Marques', 'Moderna', '6. ed., 2019', '9788516120320', null),
  (6, 'História', 'Karnal História 6: de antes da escrita aos dilemas do mundo contemporâneo', 'Leandro Karnal et al.', 'Moderna', '2021', '9786557798287', null),
  (7, 'Geografia', 'Geração Alpha Geografia. 6º Ano', 'Fernando dos Santos Sampaio', 'SM', '6. ed., 2026', '9788541840415', 'Edição atualizada.'),
  (8, 'Ciências', 'Ciências naturais: aprendendo com o cotidiano. 6º ano', 'Eduardo Leite do Canto; Laura Celloto Canto Leite', 'Moderna', '7. ed., 2019', '9788516119171', null),
  (9, 'Empreendedorismo e Projeto de Vida', 'A ilha de Abel', 'William Steig; tradução de Leonardo Fróes', 'FTD', '1. ed., 2018', '9788596011952', null),
  (10, 'Produção textual, 1º período', 'As crônicas de Nárnia: o sobrinho do mago', 'C. S. Lewis', 'HarperCollins', '1. ed., 2023', '9786560050167', null),
  (11, 'Produção textual, 2º período', 'Volta ao mundo em oitenta dias: around the world in eighty days', 'Júlio Verne; adaptação de Telma Guimarães', 'Editora do Brasil', '2. ed., 2024', '9788510074315', 'Edição bilíngue.'),
  (12, 'Produção textual, 3º período', 'O cometa é um sol que não deu certo', 'Tadeu Sarmento', 'SM', '2017', '9788541818759', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '7-ano', '7º ano', '', 'https://drive.google.com/file/d/1lM0rbcexJIfDo0UwnCSO05oTwpGsIP0h/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Own it! Level 2 Student''s Book with Digital Pack'::text, null::text, 'Cambridge'::text, '2. ed., 2026'::text, '9781009811972'::text, 'A escola avisa que o livro mudou de edição.'::text),
  (2, 'Inglês', 'Own it! Level 2 Workbook with Digital Pack', null, 'Cambridge', '2. ed., 2026', '9781009811941', 'A escola avisa que o livro mudou de edição.'),
  (3, 'Português', 'Geração Alpha Língua Portuguesa. 7º Ano', 'Cibele Lopresti Costa; Everaldo Nogueira; Greta Marchetti', 'SM', '6. ed., 2026', '9788541835886', 'Edição atualizada.'),
  (4, 'Dicionário', 'Minidicionário Houaiss', 'Antônio Houaiss', 'Moderna', '5. ed., 2019', '9788516122034', null),
  (5, 'Matemática', 'Matemática: compreensão e prática. 7º ano', 'Ênio Silveira; Cláudio Marques', 'Moderna', '6. ed., 2019', '9788516120368', null),
  (6, 'História', 'Karnal História 7: de antes da escrita aos dilemas do mundo contemporâneo', 'Leandro Karnal et al.', 'Moderna', '2021', '9786557798300', null),
  (7, 'Geografia', 'Geração Alpha Geografia. 7º Ano', 'Fernando dos Santos Sampaio; Marlon Clovis Medeiros', 'SM', '6. ed., 2026', '9788541840354', 'Edição atualizada.'),
  (8, 'Ciências', 'Ciências naturais: aprendendo com o cotidiano. 7º ano', 'Eduardo Leite do Canto; Laura Celloto Canto Leite', 'Moderna', '7. ed., 2019', '9788516119195', null),
  (9, 'Produção textual, 1º período', 'A bailarina fantasma', 'Socorro Acioli', 'Seguinte', '2015', '9788565765862', null),
  (10, 'Produção textual, 2º período', 'O maravilhoso mágico de OZ', 'L. Frank Baum', 'Salamandra', '2013', '9788516084936', null),
  (11, 'Produção textual, 3º período', 'A invenção de Hugo Cabret', 'Brian Selznick', 'SM', '2007', '9788576752035', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '8-ano', '8º ano', '', 'https://drive.google.com/file/d/1lM0rbcexJIfDo0UwnCSO05oTwpGsIP0h/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Own it! Level 3 Student''s Book with Digital Pack'::text, null::text, 'Cambridge'::text, '2. ed., 2026'::text, '9781009812016'::text, 'Edição atualizada.'::text),
  (2, 'Inglês', 'Own it! Level 3 Workbook with Digital Pack', null, 'Cambridge', '2. ed., 2026', '9781009811712', 'Edição atualizada.'),
  (3, 'Português', 'Geração Alpha Língua Portuguesa. 8º Ano', 'Everaldo Nogueira; Greta Marchetti; Maria Virgínia Scopacasa', 'SM', '6. ed., 2026', '9788541835749', 'Edição atualizada.'),
  (4, 'Dicionário', 'Minidicionário Houaiss', 'Antônio Houaiss', 'Moderna', '5. ed., 2019', '9788516122034', null),
  (5, 'Matemática', 'Matemática: compreensão e prática. 8º ano', 'Ênio Silveira; Cláudio Marques', 'Moderna', '6. ed., 2019', '9788516120405', null),
  (6, 'Matemática, paradidático', 'O homem que calculava', 'Malba Tahan', 'Record', '109. ed., 2023', '9786555875911', null),
  (7, 'História', 'Karnal História 8: de antes da escrita aos dilemas do mundo contemporâneo', 'Leandro Karnal et al.', 'Moderna', '2021', '9786557798324', null),
  (8, 'Geografia', 'Geração Alpha Geografia. 8º Ano', 'Fernando dos Santos Sampaio; Marlon Clovis Medeiros', 'SM', '6. ed., 2026', '9788541840347', 'Edição atualizada.'),
  (9, 'Ciências', 'Ciências naturais: aprendendo com o cotidiano. 8º ano', 'Eduardo Leite do Canto; Laura Celloto Canto Leite', 'Moderna', '7. ed., 2019', '9788516119218', null),
  (10, 'Empreendedorismo e Projeto de Vida', 'Respeito, sim! Violência, não!', 'Fernando Carraro', 'FTD', '1. ed., 2017', '9788596011303', null),
  (11, 'Produção textual, 1º período', 'Dom Quixote', 'Miguel Cervantes; tradução de Ligia Cademartori', 'FTD', '2018', '9788532287441', null),
  (12, 'Produção textual, 2º período', 'Sonho de uma noite de verão', 'William Shakespeare; tradução e adaptação de Walcyr Carrasco', 'Moderna', '2014', '9788516091224', null),
  (13, 'Produção textual, 3º período', 'Moçambique', 'Júlio Emílio Braz', 'Moderna', '2011', '9788516070724', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '9-ano', '9º ano', '', 'https://drive.google.com/file/d/1lM0rbcexJIfDo0UwnCSO05oTwpGsIP0h/view', 'parcial', 'O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Own it! Level 4 Student''s Book with Digital Pack'::text, null::text, 'Cambridge'::text, '2. ed., 2026'::text, '9781009811774'::text, 'Edição atualizada.'::text),
  (2, 'Inglês', 'Own it! Level 4 Workbook with Digital Pack', null, 'Cambridge', '2. ed., 2026', '9781009811798', 'Edição atualizada.'),
  (3, 'Português', 'Geração Alpha Língua Portuguesa. 9º Ano', 'Everaldo Nogueira; Greta Marchetti; Mirella L. Cleto', 'SM', '6. ed., 2026', '9788541837347', 'Edição atualizada.'),
  (4, 'Dicionário', 'Minidicionário Houaiss', 'Antônio Houaiss', 'Moderna', '5. ed., 2019', '9788516122034', null),
  (5, 'Matemática', 'Matemática: compreensão e prática. 9º ano', 'Ênio Silveira; Cláudio Marques', 'Moderna', '6. ed., 2019', '9788516120443', null),
  (6, 'História', 'Karnal História 9: de antes da escrita aos dilemas do mundo contemporâneo', 'Leandro Karnal et al.', 'Moderna', '2021', '9786557798348', null),
  (7, 'Geografia', 'Geração Alpha Geografia. 9º Ano', 'Fernando dos Santos Sampaio; Marlon Clovis Medeiros', 'SM', '6. ed., 2026', '9788541840293', 'Edição atualizada.'),
  (8, 'Produção textual, 1º período', 'Memórias Póstumas de Brás Cubas', 'Machado de Assis', 'Penguin-Companhia', '2014', '9788582850015', null),
  (9, 'Produção textual, 2º período', 'Admirável Mundo Novo', 'Aldous Leonard Huxley', 'Biblioteca Azul', '2014', '9788525056009', null),
  (10, 'Produção textual, 3º período', 'Quarto de despejo: diário de uma favelada', 'Carolina Maria de Jesus', 'Ática', '10. ed., 2015', '9788508171279', null),
  (11, 'Ensino religioso', 'A viagem de Théo', 'Catherine Clément', 'Companhia das Letras', '2007', '9788535910544', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-serie', '1ª série', '', 'https://drive.google.com/file/d/1g0vneH6JimoZ03iNvaZK3P7DEsgTOmvQ/view', 'parcial', 'A escola informa que as demais disciplinas usam material postado pelos professores. A apostila "Exercita Abel" é vendida na Tesouraria do colégio. O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Compact First for Schools B2 First Student''s Book Without Answers with Digital Pack'::text, null::text, 'Cambridge'::text, '3rd Edition'::text, '9781009167161'::text, null::text),
  (2, 'Química', 'Moderna Plus Química: na abordagem do cotidiano. Volume único', 'Laura Celotto Canto Leite; Luiza Celloto Canto; Eduardo Leite do Canto', 'Moderna', '1. ed., 2021', '9788516133443', null),
  (3, 'Física', 'Moderna Plus Física: 1ª série', 'Francisco Ramalho Júnior; Nicolau Gilberto Ferraro; Paulo Antônio de Toledo Soares', 'Moderna', '12. ed., 2021', '9788516134600', 'Volume 1, partes 1 e 2.'),
  (4, 'Matemática', 'Moderna Plus Matemática: 1ª série', 'Manoel Paiva', 'Moderna', '4. ed., 2021', '9788516134570', 'Volume 1, partes 1 e 2.'),
  (5, 'Literatura, projeto', 'Olhos d''água', 'Conceição Evaristo', 'Pallas: Fundação Biblioteca Nacional', '1. ed., 2016', '9788534705257', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-serie', '2ª série', '', 'https://drive.google.com/file/d/1g0vneH6JimoZ03iNvaZK3P7DEsgTOmvQ/view', 'parcial', 'A escola informa que as demais disciplinas usam material postado pelos professores. A apostila "Exercita Abel" é vendida na Tesouraria do colégio. O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Inglês'::text, 'Compact Advanced Second Edition Student''s Book with Digital Pack'::text, null::text, 'Cambridge'::text, 'Second Edition'::text, '9781009394901'::text, null::text),
  (2, 'Química', 'Moderna Plus Química: na abordagem do cotidiano. Volume único', 'Laura Celotto Canto Leite; Luiza Celloto Canto; Eduardo Leite do Canto', 'Moderna', '1. ed., 2021', '9788516133443', 'Mesmo livro usado na 1ª série.'),
  (3, 'Física', 'Moderna Plus Física: 2ª série', 'Francisco Ramalho Júnior; Nicolau Gilberto Ferraro; Paulo Antônio de Toledo Soares', 'Moderna', '12. ed., 2021', '9788516134617', 'Volume 2, partes 1 e 2.'),
  (4, 'Matemática', 'Moderna Plus Matemática: 2ª série', 'Manoel Paiva', 'Moderna', '4. ed., 2021', '9788516134587', 'Volume 2. Alunos antigos precisam só da parte 2; alunos novos, das partes 1 e 2.'),
  (5, 'Literatura, projeto', 'Olhos d''água', 'Conceição Evaristo', 'Pallas: Fundação Biblioteca Nacional', '1. ed., 2016', '9788534705257', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-serie', '3ª série', '', 'https://drive.google.com/file/d/1g0vneH6JimoZ03iNvaZK3P7DEsgTOmvQ/view', 'parcial', 'A escola informa que as demais disciplinas usam material postado pelos professores. A apostila "Exercita UERJ" é vendida na Tesouraria do colégio. O documento oficial traz também cadernos, papelaria, materiais de arte e itens de higiene, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'la-salle-abel'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Química'::text, 'Moderna Plus Química: na abordagem do cotidiano. Volume único'::text, 'Laura Celotto Canto Leite; Luiza Celloto Canto; Eduardo Leite do Canto'::text, 'Moderna'::text, '1. ed., 2021'::text, '9788516133443'::text, 'Mesmo livro usado na 1ª e na 2ª série.'::text),
  (2, 'Física', 'Moderna Plus Física: 3º Ano', 'Francisco Ramalho Júnior; Nicolau Gilberto Ferraro; Paulo Antônio de Toledo Soares', 'Moderna', '12. ed., 2021', '9788516134624', 'Volume 3, partes 1 e 2.'),
  (3, 'Literatura, projeto', 'Olhos d''água', 'Conceição Evaristo', 'Pallas: Fundação Biblioteca Nacional', '1. ed., 2016', '9788534705257', null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-ano', '1º ano', '', 'https://drive.google.com/file/d/1ffX5Dc9ePwYq6Bj24cWOT52el_Ruyio8/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Nautas 1° ano + Pack Inglês Cambridge'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-ano', '2º ano', '', 'https://drive.google.com/file/d/1OykCXkbAz8vk7X9rwHaGGuZeG5ukiyai/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Nautas 2° ano + Pack Inglês Cambridge'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-ano', '3º ano', '', 'https://drive.google.com/file/d/1OFuIDsZYATy_8jm8WulDm8I2nFR846ze/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Nautas 3° ano + Pack Inglês Cambridge'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text),
  (2, 'Gramática', 'Descobrindo a Gramática 3', 'Gilio Giacomozzi; Gildete Valério; Geonice Valério', 'FTD', null, null, null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '4-ano', '4º ano', '', 'https://drive.google.com/file/d/1X7fD9tnd8k5Rqn9i0Qg03S1zBuzomn3f/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Nautas 4° ano + Pack Inglês Cambridge'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text),
  (2, 'Gramática', 'Descobrindo a Gramática 4', 'Gilio Giacomozzi; Gildete Valério; Geonice Valério', 'FTD', null, null, null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '5-ano', '5º ano', '', 'https://drive.google.com/file/d/1aVXVq_tQxdtmG5Dhd0OsNqRNgHJNq1Kc/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Nautas 5° ano + Pack Inglês Cambridge'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text),
  (2, 'Gramática', 'Descobrindo a Gramática 5', 'Gilio Giacomozzi; Gildete Valério; Geonice Valério', 'FTD', null, null, null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '6-ano', '6º ano', '', 'https://drive.google.com/file/d/1os2emAUZN2KhBaQ5JpWLtWLow50lYyj9/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Módulo 6º ano EF + Inglês Cambridge'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '7-ano', '7º ano', '', 'https://drive.google.com/file/d/1iCOotxili7pMBOMPZoKmLS_ziLWaC9vt/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Módulo 7º ano EF + Inglês Cambridge'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '8-ano', '8º ano', '', 'https://drive.google.com/file/d/1gIKEkH-bZzvGYH6otPG2XtSdR4OBxtHy/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Módulo 8º ano EF + Inglês Cambridge'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '9-ano', '9º ano', '', 'https://drive.google.com/file/d/1Op2pNYdsDftDWe-V8E3i8zmgygZ2HemF/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Rotas, 9º ano EF + Inglês Cambridge'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-serie', '1ª série', '', 'https://drive.google.com/file/d/1VrY2ciAkSzEhPUYV2gY6CSWN_ovr2G4h/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Identidade EM 1ª série'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-serie', '2ª série', '', 'https://drive.google.com/file/d/1UlrumzRXzneQI__sJYl4owuzFBC_BR-W/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Identidade EM 2ª série'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text),
  (2, 'Inglês', 'American Think Second Edition Student''s Book and Workbook with Digital Pack Level 2 Combo A', 'Herbert Puchta; Jeff Stranks; Peter Lewis-Jones', 'Cambridge', 'American English', '9781108866255', 'Mesmo livro usado na 1ª série em 2026. A escola avisa que é consumível.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-serie', '3ª série', '', 'https://drive.google.com/file/d/1_3Cx8AbbMj8hy_E856_hPbPhYGJXaGXa/view', 'parcial', 'A escola usará também os livros do vestibular da UERJ, divulgados pela universidade. O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Identidade EM 3ª série'::text, null::text, 'Edebê'::text, null::text, null::text, 'A lista avisa que o material da Edebê é consumível e atualizado todo ano. Confirme antes de comprar usado.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-2', 'Infantil 2', '', 'https://drive.google.com/file/d/1Dut17YdQTOVPW_ryc1GGTLJKecsS6k7H/view', 'link', 'O documento desta etapa pede só materiais. Não lista livros.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing;

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-3', 'Infantil 3', '', 'https://drive.google.com/file/d/1WnUAtBUi_NmxoAiq9maroK-7YOoeBsxi/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Girolhar - Etapa 3'::text, null::text, 'Edebê'::text, null::text, null::text, 'O módulo contém: pasta anual, literaturas "Flores que impressionam" e "A professora e o regador mágico", e inglês Cambridge. A escola informa a compra na loja virtual da Edebê. Confirme se um exemplar usado serve.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-4', 'Infantil 4', '', 'https://drive.google.com/file/d/1RTEhw3CkLOizP_dyUvibWdftOViLoKqh/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Girolhar - Etapa 4'::text, null::text, 'Edebê'::text, null::text, null::text, 'O módulo contém: pasta anual, literaturas "A menina, a ilha e a ciranda" e "Quanto cabe?", e inglês Cambridge. A escola informa a compra na loja virtual da Edebê. Confirme se um exemplar usado serve.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-5', 'Infantil 5', '', 'https://drive.google.com/file/d/1NGwDrua6vdP0VWFiYiGejuJ8Ed0f3YNP/view', 'parcial', 'O documento oficial traz também papelaria, materiais de arte e uniforme. A literatura é feita pela plataforma Árvore de Livros, sem compra de livro físico.', true, '2026-12-22' from public.schools where slug = 'salesiano-regiao-oceanica'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Didático'::text, 'Coleção Girolhar - Etapa 5'::text, null::text, 'Edebê'::text, null::text, null::text, 'O módulo contém: pasta anual, livros Ampliando Olhar (oralidade e letramento linguístico; jogos e letramento matemático), literaturas "A menina e o mar" e "Coleção Biografias - Monteiro Lobato", e inglês Cambridge. A escola informa a compra na loja virtual da Edebê. Confirme se um exemplar usado serve.'::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-1', 'Creche I', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_bf2e2a21286b466ab6b546227e5c35b5.pdf', 'link', 'O documento desta etapa pede materiais de uso pessoal. Não lista livros com título definido.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing;

insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-2', 'Creche II', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_a45c082056ef49698f31a8aaa87f64f8.pdf', 'link', 'A lista pede um livro acartonado de escolha livre, adequado à idade.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing;

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-3', 'Creche III', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_99a69e3e94ea4a67898f2135f414b6b5.pdf', 'parcial', 'A escola pede 2 livros à escolha entre as duas coleções abaixo. O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Livro à escolha'::text, 'Coleção Bichim'::text, 'Ziraldo'::text, 'Melhoramentos'::text, null::text, null::text, null::text),
  (2, 'Livro à escolha', 'Coleção Os Pingos', 'Mary França; Eliardo França', 'Ática', null, null, null)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-4', 'Pré I', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_55c219c8b15c46c6a6b5ebc5a0e586bd.pdf', 'parcial', 'A escola pede também um livro de escolha livre, adequado à idade. O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Revista para recorte'::text, 'Revista Picote, Datas Comemorativas'::text, null::text, 'Picote'::text, '3ª Edição'::text, null::text, null::text),
  (2, 'Livro à escolha', 'Coleção Vou te contar', 'Ruth Rocha', 'Salamandra', null, null, 'Um livro, à escolha dentro da coleção.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, 'infantil-5', 'Pré II', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_95ae1b1d61264db8aa77d14226010a2c.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Revista para recorte'::text, 'Revista Picote, Datas Comemorativas'::text, null::text, 'Picote'::text, '3ª Edição'::text, null::text, null::text)
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-ano', '1º ano', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_3af3ca2709d44253bdc7b6ea6d5e152b.pdf', 'parcial', 'A lista pede ainda o material do projeto socioemocional LIV, vendido em site próprio. O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Porta de Papel Alfabetização - Caderno de Atividades'::text, 'Isabella Carpaneda'::text, 'FTD'::text, null::text, '9786557422724'::text, null::text),
  (2, 'Leitura complementar', 'Coleção Mico Maneco', null, 'Salamandra', null, null, 'Um livro da coleção.'),
  (3, 'Leitura complementar', 'Coleção Estrelinha 1', null, 'Ática', null, null, 'Um livro da coleção.'),
  (4, 'Leitura complementar', 'Coleção Estrelinha 2', null, 'Ática', null, null, 'Um livro da coleção.'),
  (5, 'Leitura complementar', 'Coleção Meus Medinhos', 'Pedro Bandeira', 'Moderna', null, null, 'Um livro da coleção.'),
  (6, 'Matemática', 'Matemática 1', 'Ênio Silveira; Cláudio Marques', 'Moderna', null, '9788516119720', null),
  (7, 'História e Geografia', 'Presente História e Geografia 1', 'Ricardo Dreguer; Cássia Marconi; Neuza Guelli; Cíntia Nigro', 'Moderna', null, '9788552724469', null),
  (8, 'Ciências', 'Presente Ciências 1', 'Lilian Bacich; Célia R. Carone; Edilson A. Pichiliani', 'Moderna', null, '9788552724513', null),
  (9, 'Inglês', 'Sistema de Ensino Eduall, 1º ano', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-ano', '2º ano', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_e4cac81423a247198b9a97756ee5172e.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Porta Aberta para o Mundo 2 - Língua Portuguesa'::text, 'Isabella Carpaneda'::text, 'FTD'::text, '2025'::text, '9788596051194'::text, null::text),
  (2, 'Dicionário', 'Aurélio - O dicionário da Língua Portuguesa', null, 'Ciranda Cultural', null, '9786526132654', 'Sugestão da escola.'),
  (3, 'Leitura complementar', 'O bairro do Marcelo', 'Ruth Rocha', 'Salamandra', null, null, null),
  (4, 'Leitura complementar', 'A zebrinha preocupada', 'Lucia Reis', 'FTD', null, null, null),
  (5, 'Ciências', 'Porta Aberta para o Mundo: Ciências 2', 'Daniela Muramatsu; Nathália Fernandes de Azevedo; Paula Yumi Hirata', 'FTD', '1ª edição, 2025', '9788596052634', null),
  (6, 'Matemática', 'Matemática 2', 'Ênio Silveira; Cláudio Marques', 'Moderna', null, '9788516119751', null),
  (7, 'Educação financeira', 'Educação Financeira para Crianças - Volume 2', 'Luiz Roberto Dante; Iraci Müller', 'Ática', null, '9788508196173', null),
  (8, 'Geografia', 'Ligamundo - Geografia', 'Elian Alabi Lucci; Anselmo Lazaro Branco', 'Saraiva', null, '9788547234331', null),
  (9, 'História', 'Ligamundo - História', 'Alexandre Alves; Letícia Fagundes de Oliveira', 'Saraiva', null, '9788547234430', null),
  (10, 'Inglês', 'Sistema de Ensino Eduall, 2º ano', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-ano', '3º ano', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_393bf4bca40e4d71b984a41c1178b1f3.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Porta Aberta para o Mundo 3 - Língua Portuguesa'::text, 'Isabella Carpaneda'::text, 'FTD'::text, '2025'::text, '9788596051217'::text, null::text),
  (2, 'Dicionário', 'Dicionário da Língua Portuguesa atualizado com o novo acordo ortográfico', null, null, null, null, 'À escolha da família.'),
  (3, 'Leitura complementar, 1º período', 'O menino que entregava leite', 'Regina Rennó', 'FTD', null, null, null),
  (4, 'Leitura complementar, 2º período', 'A colcha de retalhos', 'Conceil Corrêa da Silva', 'Editora do Brasil', null, null, null),
  (5, 'Leitura complementar, 3º período', 'Terra costurada com água', 'Lúcia Hiratsuka', 'SM', null, null, null),
  (6, 'Ciências', 'Porta Aberta para o Mundo: Ciências 3', 'Daniela Muramatsu; Nathália Fernandes de Azevedo; Paula Yumi Hirata', 'FTD', '1ª edição, 2025', '9788596052658', null),
  (7, 'Matemática', 'Matemática 3', 'Ênio Silveira; Cláudio Marques', 'Moderna', null, '9788516119782', null),
  (8, 'Educação financeira', 'Programa Oficina das Finanças na Escola 3', 'Carolina Ligocki; Leonardo Silva; Silvana Iunes', 'Oficina', '4. ed., 2026', '9786586833430', null),
  (9, 'História e Geografia', 'O município de Niterói - Geografia e História', 'Aracy do Rego Antunes; Maria de Lourdes de Araújo Trindade; Tomoko Iyda Paganelli', 'Access', '8ª edição', '9786588533420', null),
  (10, 'Inglês', 'Sistema de Ensino Eduall, 3º ano', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '4-ano', '4º ano', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_04e0cc4ae5f54f319ef734128be17c99.pdf', 'parcial', 'A escola avisa que os demais livros de leitura serão pedidos no início do ano letivo. O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Porta Aberta para o Mundo - Língua Portuguesa - 4º ano'::text, 'Isabella Carpaneda'::text, 'FTD'::text, '2025'::text, '9788596051231'::text, null::text),
  (2, 'Dicionário', 'Dicionário da Língua Portuguesa atualizado com o novo acordo ortográfico', null, null, null, null, 'À escolha da família.'),
  (3, 'Leitura complementar', 'Eu e os Outros - Melhorando as Relações', 'Liliana Iacocca; Michele Iacocca', 'Ática', null, '9788508166176', null),
  (4, 'Ciências', 'Porta Aberta para o Mundo: Ciências 4', 'Daniela Muramatsu; Nathália Fernandes de Azevedo; Paula Yumi Hirata', 'FTD', '1ª edição, 2025', '9788596052672', null),
  (5, 'Matemática', 'Matemática 4', 'Ênio Silveira; Cláudio Marques', 'Moderna', null, '9788516119812', null),
  (6, 'Educação financeira', 'Programa Oficina das Finanças na Escola 4', 'Carolina Ligocki; Leonardo Silva; Silvana Iunes', 'Oficina', '4. ed., 2026', '9786586833409', null),
  (7, 'História', 'Ligamundo História - 4º ano', 'Alexandre Alves; Letícia Fagundes de Oliveira', 'Saraiva/Plurall', '1ª edição, 2018', '9788547234478', null),
  (8, 'Geografia', 'Bem-me-quer mais: geografia, 4', 'Andressa Turcatel; Camila Alves; Levon Boligian', 'Editora do Brasil', '1. ed., 2023', '9788510089678', null),
  (9, 'Inglês', 'Sistema de Ensino Eduall, 4º ano', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '5-ano', '5º ano', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_2193b6da49fd45de9c6e12138e28e39a.pdf', 'parcial', 'O livro da Roda de Leitura será pedido no decorrer do 1º período. O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Português Linguagens 5'::text, 'William Cereja; Carolina Dias Vianna; Paula Baracat'::text, 'Atual'::text, null::text, '9788557692374'::text, null::text),
  (2, 'Português', 'Língua Portuguesa 5 - Caderno de Atividades', null, 'Atual', null, '9788557692473', null),
  (3, 'Dicionário', 'Dicionário da Língua Portuguesa atualizado com o novo acordo ortográfico', null, null, null, null, 'À escolha da família.'),
  (4, 'Ciências', 'Porta Aberta para o Mundo: Ciências 5', 'Daniela Muramatsu; Nathália Fernandes de Azevedo; Paula Yumi Hirata', 'FTD', '1ª edição, 2025', '9788596052696', null),
  (5, 'Matemática', 'Matemática 5', 'Ênio Silveira; Cláudio Marques', 'Moderna', null, '9788516119843', null),
  (6, 'Educação financeira', 'Programa Oficina das Finanças na Escola 5', 'Carolina Ligocki; Leonardo Silva; Silvana Iunes', 'Oficina', '4. ed., 2026', '9786586833362', null),
  (7, 'História', 'Ligamundo - História - 5º ano', 'Alexandre Alves; Letícia Fagundes de Oliveira', 'Saraiva', '1ª edição, 2018', '9788547234492', null),
  (8, 'Geografia', 'Bem-me-quer mais: geografia, 5', 'Andressa Turcatel; Camila Alves; Levon Boligian', 'Editora do Brasil', '1. ed., 2023', '9788510089647', null),
  (9, 'Inglês', 'Sistema de Ensino Eduall, 5º ano', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '6-ano', '6º ano', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_21145418ad124e36a1d68e398fceb49d.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'PL - Português: Linguagens, 6º ano'::text, 'William Cereja; Carolina Dias Vianna'::text, 'Atual'::text, '10ª ed., 2023'::text, '9786559450879'::text, null::text),
  (2, 'Gramática', 'Gramática: Texto, Reflexão e Uso - Volume único', 'William Cereja; Carolina Dias Vianna', 'Atual', null, '9786559451357', 'Sugestão da escola.'),
  (3, 'Dicionário', 'Minidicionário Soares Amora da Língua Portuguesa', 'Antônio Soares Amora', 'Saraiva', '20ª ed., 2014', '9788502616127', null),
  (4, 'Leitura, 1º período', 'Não era uma vez: contos clássicos recontados', 'Coedição latino-americana; ilustrações de Mariana Massarani', 'Melhoramentos', '2023', '9788506054451', null),
  (5, 'Leitura, 2º período', 'O livro das palavras', 'Ricardo Azevedo', 'Editora do Brasil', '2020', '9788510038140', null),
  (6, 'Leitura, 3º período', 'Malala, a menina que queria ir para a escola', 'Adriana Carranca', 'Companhia das Letrinhas', null, '9788574066707', null),
  (7, 'Redação, 1º período', 'A geração incrível', 'Catherine Price; Jonathan Haidt', 'Companhia das Letrinhas', null, '9786554851831', null),
  (8, 'Redação, 2º período', 'As aventuras de Dom Quixote e seu fiel escudeiro Sancho Pança', 'Miguel de Cervantes; adaptação de Luciana Sandroni', 'Escarlate', null, '9786587724034', null),
  (9, 'Redação, 3º período', 'Fábrica de poesia', 'Roseana Murray', 'Scipione', null, '9788526270367', null),
  (10, 'Matemática', 'Matemática: compreensão e prática 6', 'Ênio Silveira; Cláudio Marques', 'Moderna', '6ª edição', '9788516120320', 'Não é necessário o caderno de atividades.'),
  (11, 'Ciências', 'Araribá Plus - Ciências - 6º ano', null, 'Moderna', '5ª ed., 2018', '9788516112356', null),
  (12, 'Ciências, laboratório', 'Experienciando Plus 6 - Livro didático de laboratório', 'Rafael Barbosa da Cunha', 'Edição do Autor', '1ª ed., 2026', '9786502363836', 'Vendido a partir de 05/01/2027 no site Clube de Autores.'),
  (13, 'História', 'História, Sociedade & Cidadania - 6º ano', 'Alfredo Boulos Júnior', 'FTD', 'Edição 2022', '9788596037174', null),
  (14, 'História', 'História, Sociedade & Cidadania - 6º ano - Caderno de atividades', 'Alfredo Boulos Júnior', 'FTD', null, '9788596037440', null),
  (15, 'Geografia', 'Geração Alpha Geografia - 6º ano', null, 'SM', '6ª edição, 2027', '9788541840415', 'Edição atualizada.'),
  (16, 'Inglês', 'Sistema de Ensino Eduall, 6º ano', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '7-ano', '7º ano', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_755392063bc44997b71fe225dedc56c4.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'PL - Português: Linguagens, 7º ano'::text, 'William Cereja; Carolina Dias Vianna'::text, 'Atual'::text, '10ª ed., 2023'::text, '9786559450886'::text, null::text),
  (2, 'Gramática', 'Gramática: Texto, Reflexão e Uso - Volume único', 'William Cereja; Carolina Dias Vianna', 'Atual', null, '9786559451357', 'Sugestão da escola.'),
  (3, 'Dicionário', 'Minidicionário Soares Amora da Língua Portuguesa', 'Antônio Soares Amora', 'Saraiva', '20ª ed., 2014', '9788502616127', null),
  (4, 'Leitura, 1º período', 'Da minha janela', 'Otávio Júnior', 'Companhia das Letrinhas', '1ª ed., 2019', '9788574068749', null),
  (5, 'Leitura, 2º período', 'A Metamorfose - Mangá', 'Franz Kafka', 'L&PM', '2014', '9788525430694', null),
  (6, 'Leitura, 3º período', 'A Ilíada', 'Frederico Lourenço', 'Claro Enigma', '1ª ed.', '9788581661292', null),
  (7, 'Redação, 1º período', 'O ladrão de raios (Percy Jackson e os Olimpianos 1)', 'Rick Riordan', 'Intrínseca', null, '9786555606539', null),
  (8, 'Redação, 2º período', 'A vida que ninguém vê', 'Eliane Brum', 'Arquipélago Editorial', null, '9788560171002', null),
  (9, 'Redação, 3º período', 'Classificados poéticos', 'Roseana Murray', 'Moderna', null, '9788516067205', null),
  (10, 'Matemática', 'Matemática: compreensão e prática 7', 'Ênio Silveira; Cláudio Marques', 'Moderna', '6ª edição', '9788516120368', 'Não é necessário o caderno de atividades.'),
  (11, 'Ciências', 'Araribá Plus - Ciências - 7º ano', null, 'Moderna', '5ª ed., 2018', '9788516112394', null),
  (12, 'Ciências, laboratório', 'Experienciando Plus 7 - Livro didático de laboratório', 'Rafael Barbosa da Cunha', 'Edição do Autor', '1ª ed., 2026', '9786502364208', 'Vendido a partir de 05/01/2027 no site Clube de Autores.'),
  (13, 'História', 'História, Sociedade & Cidadania - 7º ano', 'Alfredo Boulos Júnior', 'FTD', 'Edição 2022', '9788596037198', null),
  (14, 'História', 'História, Sociedade & Cidadania - 7º ano - Caderno de atividades', 'Alfredo Boulos Júnior', 'FTD', 'Edição 2022', null, 'ISBN impresso na lista: 978859603746. O número não confere, então verifique com a escola.'),
  (15, 'Geografia', 'Geração Alpha Geografia - 7º ano', null, 'SM', '6ª edição, 2027', '9788541840354', 'Edição atualizada.'),
  (16, 'Inglês', 'Sistema de Ensino Eduall, 7º ano', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '8-ano', '8º ano', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_d48a408cecff45099511b27739f5e835.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'PL - Português: Linguagens, 8º ano'::text, 'William Cereja; Carolina Dias Vianna'::text, 'Atual'::text, '10ª ed., 2023'::text, '9786559450893'::text, null::text),
  (2, 'Gramática', 'Gramática: Texto, Reflexão e Uso - Volume único', 'William Cereja; Carolina Dias Vianna', 'Atual', null, '9786559451357', 'Sugestão da escola.'),
  (3, 'Dicionário', 'Minidicionário Soares Amora da Língua Portuguesa', 'Antônio Soares Amora', 'Saraiva', '20ª ed., 2014', '9788502616127', null),
  (4, 'Leitura, 1º período', 'O pequeno príncipe', 'Antoine de Saint-Exupéry', 'HarperCollins', '2018', '9788595081512', null),
  (5, 'Leitura, 2º período', 'O dom da infância: memórias de um garoto africano', 'Baba Wagné Diakité; tradução de Marcos Bagno', 'SM', '1ª ed., 2012', '9788576758136', null),
  (6, 'Leitura, 3º período', 'Os meninos da Rua Paulo', 'Ferenc Molnár; tradução de Paulo Rónai', 'Companhia das Letras', '2017', '9788535928464', null),
  (7, 'Redação, 1º período', 'A mágica mortal: uma aventura do Esquadrão Zero', 'Raphael Montes', 'Companhia das Letras', null, '9788555342639', null),
  (8, 'Redação, 2º período', 'O menino que descobriu o vento', 'William Kamkwamba; Bryan Mealer', 'Principis', null, '9786555526240', null),
  (9, 'Redação, 3º período', 'O perigo de uma história única', 'Chimamanda Ngozi Adichie', 'Companhia das Letras', null, '9788535932539', null),
  (10, 'Matemática', 'Matemática: compreensão e prática 8', 'Ênio Silveira; Cláudio Marques', 'Moderna', '6ª edição', '9788516120405', 'Não é necessário o caderno de atividades.'),
  (11, 'Ciências', 'Araribá Plus - Ciências - 8º ano', null, 'Moderna', '5ª ed., 2018', '9788516112431', null),
  (12, 'Ciências, laboratório', 'Experienciando Plus 8 - Livro didático de laboratório', 'Rafael Barbosa da Cunha', 'Edição do Autor', '1ª ed., 2026', '9786502364192', 'Vendido a partir de 05/01/2027 no site Clube de Autores.'),
  (13, 'História', 'História, Sociedade & Cidadania - 8º ano', 'Alfredo Boulos Júnior', 'FTD', 'Edição 2022', '9788596037211', null),
  (14, 'Geografia', 'Geração Alpha Geografia - 8º ano', 'Fernando dos Santos Sampaio; Marlon Clovis Medeiros', 'SM', '6ª edição, 2027', '9788541840347', 'Edição atualizada.'),
  (15, 'Inglês', 'Sistema de Ensino Eduall, 8º ano', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '9-ano', '9º ano', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_e7723b075302469b9698cfd1fccd9b56.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'PL - Português: Linguagens, 9º ano'::text, 'William Cereja; Carolina Dias Vianna'::text, 'Atual'::text, '10ª ed., 2023'::text, '9786559450909'::text, null::text),
  (2, 'Gramática', 'Gramática: Texto, Reflexão e Uso - Volume único', 'William Cereja; Carolina Dias Vianna', 'Atual', null, '9786559451357', 'Sugestão da escola.'),
  (3, 'Dicionário', 'Minidicionário Soares Amora da Língua Portuguesa', 'Antônio Soares Amora', 'Saraiva', '20ª ed., 2014', '9788502616127', null),
  (4, 'Leitura, 1º período', 'Kafka e a boneca viajante', 'Jordi Sierra i Fabra', 'Martins Fontes', '2019', '9788561635503', null),
  (5, 'Leitura, 2º período', 'Heroínas negras brasileiras em 15 cordéis', null, 'Seguinte', '1ª ed., 2020', '9788555341120', null),
  (6, 'Leitura, 3º período', 'O Alienista', 'Machado de Assis', null, null, null, 'Obra em domínio público. A escola aceita qualquer edição.'),
  (7, 'Redação, 1º período', 'Felicidade clandestina', 'Clarice Lispector', 'Rocco', null, '9788532531735', null),
  (8, 'Redação, 2º período', 'Futuro ancestral', 'Ailton Krenak', 'Companhia das Letras', null, '9786559211548', null),
  (9, 'Redação, 3º período', 'Na minha pele', 'Lázaro Ramos', 'Companhia das Letras', null, '9788547000417', null),
  (10, 'Matemática', 'Matemática: compreensão e prática 9', 'Ênio Silveira; Cláudio Marques', 'Moderna', '6ª edição', '9788516120443', 'Não é necessário o caderno de atividades.'),
  (11, 'Física', 'Física Conceitual', 'Paul G. Hewitt', 'Bookman', '13ª edição', '9788582605882', 'Livro único para todas as séries.'),
  (12, 'Química', 'Conecte Live - Química - Volume único', 'João Usberco; Philippe Spitaleri', 'Saraiva', '1ª edição, 2020', '9788547237202', null),
  (13, 'Biologia', 'Box Conecte Live: Biologia - Volume único', 'César da Silva Jr.; Sezar Sasson; Tereza Amorim Costa', 'Saraiva', '1ª ed., 2020', '9788547237608', null),
  (14, 'História', 'História, Sociedade & Cidadania - 9º ano', 'Alfredo Boulos Júnior', 'FTD', 'Edição 2022', '9788596037235', null),
  (15, 'Geografia', 'Geração Alpha Geografia - 9º ano', null, 'SM', '6ª edição, 2027', '9788541840293', 'Edição atualizada.'),
  (16, 'Inglês', 'Sistema de Ensino Eduall, 9º ano', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '1-serie', '1ª série', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_5385b0bfd7ca4e1785e070030e9f9ca2.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Identidade Saraiva Vol 1'::text, 'William Cereja; Carolina Dias Vianna; Christiane Damien'::text, 'Atual'::text, '2024'::text, '9786557664506'::text, null::text),
  (2, 'Gramática', 'Gramática Reflexiva: Texto, Semântica e Interação - Volume único', 'William Cereja; Carolina Dias Vianna', 'Atual', null, '9786559450282', 'Sugestão da escola.'),
  (3, 'Dicionário', 'Minidicionário Soares Amora da Língua Portuguesa', 'Antônio Soares Amora', 'Saraiva', '20ª ed., 2014', '9788502616127', null),
  (4, 'Leitura, 1º período', 'Vamos comprar um poeta', 'Afonso Cruz', 'Dublinense', '2020', '9788583181408', null),
  (5, 'Leitura, 2º período', 'Originárias: uma antologia feminina de literatura indígena', 'Trudruá Dorrico; Maurício Negro', 'Companhia das Letrinhas', null, '9786581776411', null),
  (6, 'Leitura, 3º período', 'A cartomante e outros contos', 'Machado de Assis', 'Lafonte', '2022', '9786558702795', null),
  (7, 'Redação, 1º período', 'Capitães da areia', 'Jorge Amado', 'Companhia das Letras', null, '9788535911695', null),
  (8, 'Redação, 2º período', 'Cartas para minha avó', 'Djamila Ribeiro', 'Companhia das Letras', null, '9786559210916', null),
  (9, 'Redação, 3º período', 'Contos africanos de Língua Portuguesa', null, 'Ática', null, '9788508120536', null),
  (10, 'Matemática', 'Moderna Plus Matemática - Volume 1 (Parte 1)', 'Manoel Paiva', 'Moderna', '4ª edição', '9788516134570', null),
  (11, 'Física', 'Física Conceitual', 'Paul G. Hewitt', 'Bookman', '13ª edição', '9788582605882', 'Livro único para todas as séries. A escola aceita a 12ª edição.'),
  (12, 'Química', 'Conecte Live - Química - Volume único', 'João Usberco; Philippe Spitaleri', 'Saraiva', '1ª edição, 2020', '9788547237202', null),
  (13, 'Biologia', 'Ser Protagonista Box: Biologia - Volume único', 'Obra coletiva', 'SM', '1ª edição, 2014', '9788541804127', 'A lista traz também o Box Conecte Live: Biologia. Confirme com a escola se são os dois ou um deles.'),
  (14, 'Biologia', 'Box Conecte Live: Biologia - Volume único', 'César da Silva Jr.; Sezar Sasson; Tereza Amorim Costa', 'Saraiva', '1ª ed., 2020', '9788547237608', 'A lista traz também o Ser Protagonista Box: Biologia. Confirme com a escola se são os dois ou um deles.'),
  (15, 'História', 'Democracia e Protagonismo - Volume único', 'Cristiano Campos; Lier Ferreira; Renata Silva (coord.)', 'Editora do Brasil', '1ª edição, 2024', '9788510104678', null),
  (16, 'Filosofia', 'Confluências e Perspectivas - Volume único', 'Germano Nogueira Prado; Lier Pires Ferreira; Maria Helena Silva Soares (coord.)', 'Editora do Brasil', '1ª edição, 2024', '9788510104630', null),
  (17, 'Sociologia', 'Sociologia para Jovens do Século XXI - Volume único', 'Luiz Fernandes de Oliveira; Ricardo César Rocha da Costa', 'Editora do Brasil', '1ª edição, 2024', '9788510104616', null),
  (18, 'Geografia', 'Moderna Plus: Geografia - Volume único', 'Regina Araujo; Lygia Terra; Raul Borges Guimarães', 'Moderna', '4ª edição', '9788516134549', null),
  (19, 'Inglês', 'Sistema de Ensino Eduall, 1ª série', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '2-serie', '2ª série', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_d1f2aa83237147f48740271b953e9110.pdf', 'parcial', 'O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Linguagens e suas tecnologias - Conecte Live - Língua Portuguesa - Volume único'::text, 'William Roberto Cereja; Carolina Dias Vianna'::text, 'Saraiva'::text, null::text, '9788547237301'::text, null::text),
  (2, 'Gramática', 'Gramática Reflexiva: Texto, Semântica e Interação - Volume único', 'William Cereja; Carolina Dias Vianna', 'Atual', null, '9786559450282', 'Sugestão da escola.'),
  (3, 'Dicionário', 'Minidicionário Soares Amora da Língua Portuguesa', 'Antônio Soares Amora', 'Saraiva', '20ª ed., 2014', '9788502616127', null),
  (4, 'Leitura, 1º período', 'Iracema', 'José de Alencar', null, null, null, 'A lista não indica editora e informa que as obras podem ser baixadas na internet.'),
  (5, 'Leitura, 2º período', 'Dom Casmurro', 'Machado de Assis', null, null, null, 'A lista não indica editora e informa que as obras podem ser baixadas na internet.'),
  (6, 'Leitura, 3º período', 'Vidas Secas', 'Graciliano Ramos', null, null, null, 'A lista não indica editora e informa que as obras podem ser baixadas na internet.'),
  (7, 'Redação, 1º período', 'A geração ansiosa', 'Jonathan Haidt', 'Companhia das Letras', null, '9788535938531', null),
  (8, 'Redação, 2º período', 'A vida não é útil', 'Ailton Krenak', 'Companhia das Letras', null, null, null),
  (9, 'Redação, 3º período', 'Opúsculo humanitário', 'Nísia Floresta', 'Companhia das Letras', null, '9788582852088', null),
  (10, 'Matemática', 'Moderna Plus Matemática - Volume 2 (Parte 1 e Parte 2)', 'Manoel Paiva', 'Moderna', '4ª edição', null, 'ISBN impresso na lista: 97885161134587. O número não confere, então verifique com a escola.'),
  (11, 'Física', 'Física Conceitual', 'Paul G. Hewitt', 'Bookman', '13ª edição', '9788582605882', 'Livro único para todas as séries. A escola aceita a 12ª edição.'),
  (12, 'Química', 'Conecte Live - Química - Volume único', 'João Usberco; Philippe Spitaleri', 'Saraiva', '1ª edição, 2020', '9788547237202', null),
  (13, 'Biologia', 'Ser Protagonista Box: Biologia - Volume único', 'Obra coletiva', 'SM', '1ª edição, 2014', '9788541804127', 'A lista traz também o Box Conecte Live: Biologia. Confirme com a escola se são os dois ou um deles.'),
  (14, 'Biologia', 'Box Conecte Live: Biologia - Volume único', 'César da Silva Jr.; Sezar Sasson; Tereza Amorim Costa', 'Saraiva', '1ª ed., 2020', '9788547237608', 'A lista traz também o Ser Protagonista Box: Biologia. Confirme com a escola se são os dois ou um deles.'),
  (15, 'História', 'Democracia e Protagonismo - Volume único', 'Cristiano Campos; Lier Ferreira; Renata Silva (coord.)', 'Editora do Brasil', '1ª edição, 2024', '9788510104678', null),
  (16, 'Filosofia', 'Confluências e Perspectivas - Volume único', 'Germano Nogueira Prado; Lier Pires Ferreira; Maria Helena Silva Soares (coord.)', 'Editora do Brasil', '1ª edição, 2024', '9788510104630', null),
  (17, 'Sociologia', 'Sociologia para Jovens do Século XXI - Volume único', 'Luiz Fernandes de Oliveira; Ricardo César Rocha da Costa', 'Editora do Brasil', '1ª edição, 2024', '9788510104616', null),
  (18, 'Geografia', 'Moderna Plus: Geografia - Volume único', 'Regina Araujo; Lygia Terra; Raul Borges Guimarães', 'Moderna', '4ª edição', '9788516134549', null),
  (19, 'Inglês', 'Sistema de Ensino Eduall, 2ª série', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

with l as (insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)
  select id, 2027, '3-serie', '3ª série', '', 'https://www.csvp.com.br/_files/ugd/1e0e11_1078ff40b7f446a2b06d7e5681b87103.pdf', 'parcial', 'Os livros pedidos pela UERJ serão informados quando a universidade divulgar as leituras obrigatórias. O documento oficial traz também cadernos, papelaria, jaleco e materiais de arte, que não transcrevemos.', true, '2026-12-22' from public.schools where slug = 'sao-vicente-de-paulo'
  on conflict (school_id, school_year, grade, variant) do nothing returning id)
insert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)
select l.id, 'livro', v.* from l, (values
  (1, 'Português'::text, 'Linguagens e suas tecnologias - Conecte Live - Língua Portuguesa - Volume único'::text, 'William Roberto Cereja; Carolina Dias Vianna'::text, 'Saraiva'::text, null::text, '9788547237301'::text, null::text),
  (2, 'Dicionário', 'Minidicionário Soares Amora da Língua Portuguesa', 'Antônio Soares Amora', 'Saraiva', '20ª ed., 2014', '9788502616127', null),
  (3, 'Leitura, 3º período', 'Quarto de despejo: diário de uma favelada', 'Carolina Maria de Jesus', null, null, null, null),
  (4, 'Geografia', 'Ser Protagonista (Box) - Volume único', null, 'SM', null, '9788541802192', 'A escola informa que só alunos novos precisam comprar.'),
  (5, 'Filosofia', 'Confluências e Perspectivas - Volume único', 'Germano Nogueira Prado; Lier Pires Ferreira; Maria Helena Silva Soares (coord.)', 'Editora do Brasil', '1ª edição, 2024', '9788510104630', 'Mesmo livro usado na 2ª série.'),
  (6, 'Física', 'Física Conceitual', 'Paul G. Hewitt', 'Bookman', '13ª edição', '9788582605882', 'Livro único para todas as séries. A escola aceita a 12ª edição.'),
  (7, 'Sociologia', 'Sociologia para Jovens do Século XXI - Volume único', 'Luiz Fernandes de Oliveira; Ricardo César Rocha da Costa', 'Editora do Brasil', '1ª edição, 2024', '9788510104616', 'Mesmo livro usado na 2ª série.'),
  (8, 'Inglês', 'Sistema de Ensino Eduall, 3ª série', null, 'Eduall', null, null, 'Vendido em site próprio com chave de acesso da escola.')
) v (position, subject, title, author, publisher, edition, isbn, notes);

