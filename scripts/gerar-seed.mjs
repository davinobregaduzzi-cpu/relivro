#!/usr/bin/env node
// Lê dados/escolas.csv e dados/listas/<ano>/*.txt e gera supabase/seed/*.sql.
//   npm run seed                 não altera escolas e listas que já existem no banco
//   npm run seed -- --substituir regrava os dados das escolas e recria as listas dos arquivos
// O formato dos arquivos está explicado em dados/LEIAME.md.
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const replace = process.argv.includes('--substituir');
const GRADES = new Set([...[1, 2, 3, 4, 5].map((n) => `infantil-${n}`), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `${n}-ano`), ...[1, 2, 3].map((n) => `${n}-serie`)]);
const problems = [], warnings = [];
const q = (v) => (v == null || v === '' ? 'null' : `'${String(v).replaceAll("'", "''")}'`);

function csv(text) {
  const rows = [[]]; let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ';') { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell.replace(/\r$/, '')); cell = ''; rows.push([]); }
    else cell += c;
  }
  if (cell || rows.at(-1).length) rows.at(-1).push(cell);
  const [head, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.replace(/^\uFEFF/, '').trim(), (r[i] ?? '').trim()])));
}

const digit13 = (s) => String((10 - ([...s.slice(0, 12)].reduce((t, d, i) => t + d * (i % 2 ? 3 : 1), 0) % 10)) % 10);
function isbn13(raw) {
  const s = raw.replace(/[^0-9Xx]/g, '').toUpperCase();
  if (/^97[89]\d{10}$/.test(s)) return digit13(s) === s[12] ? s : null;
  if (/^\d{9}[\dX]$/.test(s)) {
    const sum = [...s].reduce((t, d, i) => t + (d === 'X' ? 10 : Number(d)) * (10 - i), 0);
    return sum % 11 ? null : `978${s.slice(0, 9)}${digit13(`978${s.slice(0, 9)}`)}`;
  }
  return null;
}

const schools = csv(readFileSync(join(root, 'dados/escolas.csv'), 'utf8'));
const slugs = new Set();
for (const s of schools) {
  if (slugs.has(s.slug)) problems.push(`escolas.csv: slug repetido "${s.slug}"`);
  slugs.add(s.slug);
  if (!s.fonte) problems.push(`escolas.csv: ${s.nome} está sem fonte`);
}

const lists = [], usedGrades = new Map();
for (const year of readdirSync(join(root, 'dados/listas')).filter((d) => /^\d{4}$/.test(d))) {
  for (const file of readdirSync(join(root, 'dados/listas', year)).filter((f) => f.endsWith('.txt')).sort()) {
    let school = '', base = '', note = '', verified = '', list = null;
    readFileSync(join(root, 'dados/listas', year, file), 'utf8').split('\n').forEach((line, i) => {
      const at = `${year}/${file}:${i + 1}`, t = line.trim();
      if (!t) return;
      const meta = t.match(/^#\s*(escola|base|nota|conferido):\s*(.+)$/);
      if (meta) { const v = meta[2].trim(); if (meta[1] === 'escola') school = v; else if (meta[1] === 'base') base = v; else if (meta[1] === 'nota') note = v; else verified = v; return; }
      if (t.startsWith('#')) return;
      if (t.startsWith('@')) {
        const [grade, label, src, variant = '', kind = ''] = t.slice(1).split('|').map((x) => x.trim());
        const source = /^https?:/.test(src ?? '') ? src : src ? base + src : '';
        if (!GRADES.has(grade)) problems.push(`${at}: série desconhecida "${grade}"`);
        if (!/^https:\/\//.test(source)) problems.push(`${at}: lista sem link da fonte oficial`);
        if (!slugs.has(school)) problems.push(`${at}: escola "${school}" não está em escolas.csv`);
        if (!/^\d{4}-\d\d-\d\d$/.test(verified)) problems.push(`${at}: falta "# conferido: AAAA-MM-DD" no arquivo`);
        list = { at, school, year, grade, label, source, variant, kind: kind || 'parcial', notes: [], items: [], note, verified };
        if (!['completa', 'parcial', 'link'].includes(list.kind)) problems.push(`${at}: transcrição "${list.kind}" inválida`);
        if (lists.some((l) => l.school === school && l.year === year && l.grade === grade && l.variant === variant)) problems.push(`${at}: lista repetida`);
        lists.push(list);
        usedGrades.set(school, (usedGrades.get(school) ?? new Set()).add(grade));
        return;
      }
      if (!list) { problems.push(`${at}: item antes da primeira série`); return; }
      if (t.startsWith('+')) { list.notes.push(t.slice(1).trim()); return; }
      const c = t.split('|').map((x) => x.trim());
      if (c.length < 2 || !c[1] || c.length > 7) { problems.push(`${at}: linha fora do formato`); return; }
      const [subject, title, author, publisher, edition, rawIsbn, obs] = c;
      const isbn = rawIsbn ? isbn13(rawIsbn) : null, notes = obs ? [obs] : [];
      if (rawIsbn && !isbn) { notes.push(`ISBN impresso na lista: ${rawIsbn}. O número não confere, então verifique com a escola.`); warnings.push(`${at}: ISBN não confere: ${rawIsbn} (${title})`); }
      const limits = { title: 300, author: 200, publisher: 120, edition: 80, subject: 80 };
      for (const [k, v] of Object.entries({ title, author, publisher, edition, subject })) if ((v ?? '').length > limits[k]) problems.push(`${at}: ${k} longo demais`);
      if (notes.join(' ').length > 400) problems.push(`${at}: observação longa demais`);
      list.items.push({ subject, title, author, publisher, edition, isbn, notes: notes.join(' ') });
    });
  }
}
for (const l of lists) if (l.kind === 'link' ? l.items.length : !l.items.length) problems.push(`${l.at}: ${l.kind === 'link' ? 'lista "link" não pode ter itens' : 'lista sem itens'}`);
if (warnings.length) console.warn(`Avisos (${warnings.length}):\n  ${warnings.join('\n  ')}`);
if (problems.length) { console.error(`Erros (${problems.length}):\n  ${problems.join('\n  ')}`); process.exit(1); }

const stage = (g) => (g.startsWith('infantil') ? 'infantil' : g.endsWith('serie') ? 'medio' : Number(g[0]) < 6 ? 'fundamental-1' : 'fundamental-2');
const arr = (v) => `array[${v.map(q).join(',')}]::text[]`;
const head = '-- Arquivo gerado por scripts/gerar-seed.mjs. Edite os arquivos em dados/ e rode "npm run seed".\n';
const cols = 'name, network, address, neighborhood, phone, website, grades, stages, list_status, list_status_note, list_page_url, data_source_url, verified_at';
const values = schools.map((s) => {
  const grades = [...GRADES].filter((g) => usedGrades.get(s.slug)?.has(g));
  const stages = [...new Set([...s.etapas.split(/\s+/).filter(Boolean), ...grades.map(stage)])];
  return `  (${[q(s.slug), q(s.nome), q(s.rede), q(s.endereco), q(s.bairro), q(s.telefone), q(s.site), arr(grades), arr(stages), q(s.situacao_sem_lista || 'nao_encontrada'), q(s.observacao), q(s.pagina_listas), q(s.fonte), `${q(s.conferido_em)}::date`].join(', ')})`;
});
const update = cols.split(', ').map((c) => `${c} = excluded.${c}`).join(', ');
for (const f of readdirSync(join(root, 'supabase/seed'))) if (f.endsWith('.sql')) rmSync(join(root, 'supabase/seed', f));
writeFileSync(join(root, 'supabase/seed/01_escolas.sql'), `${head}insert into public.schools (slug, ${cols}) values\n${values.join(',\n')}\non conflict (slug) do ${replace ? `update set ${update}` : 'nothing'};\n`);

let n = 2;
for (const year of [...new Set(lists.map((l) => l.year))].sort()) {
  let sql = head;
  for (const l of lists.filter((x) => x.year === year)) {
    const from = `from public.schools where slug = ${q(l.school)}`;
    if (replace) sql += `delete from public.school_lists where school_year = ${year} and grade = ${q(l.grade)} and variant = ${q(l.variant)} and school_id = (select id ${from});\n`;
    const insert = `insert into public.school_lists (school_id, school_year, grade, grade_label, variant, source_url, transcription, notes, is_published, last_verified_at)\n  select id, ${year}, ${q(l.grade)}, ${q(l.label)}, ${q(l.variant) === 'null' ? "''" : q(l.variant)}, ${q(l.source)}, ${q(l.kind)}, ${q([...l.notes, l.kind === 'link' ? '' : l.note].filter(Boolean).join(' '))}, true, ${q(l.verified)} ${from}\n  on conflict (school_id, school_year, grade, variant) do nothing`;
    if (!l.items.length) { sql += `${insert};\n\n`; continue; }
    const rows = l.items.map((i, p) => `  (${p + 1}, ${[i.subject, i.title, i.author, i.publisher, i.edition, i.isbn, i.notes].map((v) => `${q(v)}${p ? '' : '::text'}`).join(', ')})`);
    sql += `with l as (${insert} returning id)\ninsert into public.list_items (list_id, kind, position, subject, title, author, publisher, edition, isbn, notes)\nselect l.id, 'livro', v.* from l, (values\n${rows.join(',\n')}\n) v (position, subject, title, author, publisher, edition, isbn, notes);\n\n`;
  }
  writeFileSync(join(root, `supabase/seed/${String(n++).padStart(2, '0')}_listas_${year}.sql`), sql);
}
const books = lists.reduce((t, l) => t + l.items.length, 0);
console.log(`${schools.length} escolas, ${lists.length} listas de ${usedGrades.size} escolas, ${books} livros (${lists.flatMap((l) => l.items).filter((i) => i.isbn).length} com ISBN válido).`);
