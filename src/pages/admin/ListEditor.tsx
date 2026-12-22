import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Empty, Failure, Field, Loading, useFeedback } from '../../components/ui';
import { gradeLabel } from '../../lib/constants';
import { isbn13 } from '../../lib/format';
import { COLUMNS, parseItems, type DraftItem } from '../../lib/importItems';
import { db, run } from '../../lib/supabase';
import type { ListItem, SchoolList } from '../../lib/types';
import { useAct } from './common';

type Full = SchoolList & { schools: { id: string; name: string; slug: string }; list_items: ListItem[] };
export function AdminLists() {
  const { id = '' } = useParams();
  const q = useQuery({ queryKey: ['admin', 'list', id], queryFn: async () => (await db.from('school_lists').select('*, schools(id, name, slug), list_items(*)').eq('id', id).order('position', { referencedTable: 'list_items' }).maybeSingle().throwOnError()).data as unknown as Full | null });
  if (q.isPending) return <Loading />;
  if (q.error) return <Failure error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Empty title="Lista não encontrada" action={{ to: '/admin/escolas', label: 'Ver escolas' }} />;
  return <Editor key={q.data.updated_at} l={q.data} />;
}

type Row = DraftItem & { key: string };
const blank = (kind: DraftItem['kind']): Row => ({ key: crypto.randomUUID(), kind, title: '', author: null, publisher: null, isbn: null, edition: null, subject: null, quantity: null, notes: null });
const COLS: [keyof DraftItem, string][] = [['subject', 'Disciplina'], ['title', 'Título ou item'], ['author', 'Autor'], ['publisher', 'Editora'], ['isbn', 'ISBN'], ['edition', 'Edição'], ['quantity', 'Quantidade'], ['notes', 'Observação']];

function Editor({ l }: { l: Full }) {
  const { act, busy } = useAct();
  const { confirm, toast } = useFeedback();
  const nav = useNavigate();
  const [rows, setRows] = useState<Row[]>(() => l.list_items.map((i) => ({ ...i, key: i.id })));
  const [dirty, setDirty] = useState(false);
  const [paste, setPaste] = useState('');
  const [preview, setPreview] = useState<ReturnType<typeof parseItems>>();
  const edit = (next: Row[]) => { setRows(next); setDirty(true); };
  const bad = rows.filter((r) => r.isbn && !isbn13(r.isbn));

  const saveItems = () => {
    if (rows.some((r) => !r.title.trim())) return toast('Há uma linha sem título. Preencha ou tire.', true);
    void act(() => run(db.rpc('admin_replace_items', { p_list: l.id, p_items: rows.map(({ key: _, ...r }) => r) })), 'Itens salvos.');
  };
  const saveMeta = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? '').trim() || null;
    if (dirty) return toast('Salve os itens antes de salvar a publicação.', true);
    void act(() => db.from('school_lists').update({ source_url: v('source_url'), last_verified_at: v('last_verified_at'), transcription: v('transcription'), grade_label: v('grade_label'), variant: v('variant') ?? '', notes: v('notes'), is_published: f.get('is_published') === 'on' }).eq('id', l.id).throwOnError(), 'Lista salva.');
  };
  const del = async () => { if (await confirm({ title: 'Excluir lista?', body: 'A lista e todos os itens serão apagados para sempre.', action: 'Excluir lista', danger: true })) if (await act(() => db.from('school_lists').delete().eq('id', l.id).throwOnError(), 'Lista excluída.')) nav(`/admin/escolas/${l.schools.id}`); };
  return <>
    <p className="crumb"><Link to={`/admin/escolas/${l.schools.id}`}>{l.schools.name}</Link></p>
    <div className="section-head"><h1>{gradeLabel(l.grade)}, {l.school_year}</h1>{l.is_published && <Link to={`/listas/${l.schools.slug}?serie=${l.grade}`}>Ver no site</Link>}</div>
    <section className="admin-block"><h2>Itens</h2>
      <div className="scroll"><table className="edit"><thead><tr><th>Tipo</th>{COLS.map(([k, t]) => <th key={k}>{t}</th>)}<th></th></tr></thead><tbody>{rows.map((r, i) => <tr key={r.key}>
        <td><select aria-label={`Tipo, linha ${i + 1}`} value={r.kind} onChange={(e) => edit(rows.map((x) => x.key === r.key ? { ...x, kind: e.target.value as DraftItem['kind'] } : x))}><option value="livro">Livro</option><option value="material">Material</option></select></td>
        {COLS.map(([k, t]) => <td key={k} className={`c-${k}`}><input aria-label={`${t}, linha ${i + 1}`} aria-invalid={k === 'isbn' && r.isbn && !isbn13(r.isbn) ? true : undefined} value={r[k] ?? ''} onChange={(e) => edit(rows.map((x) => x.key === r.key ? { ...x, [k]: e.target.value } : x))} /></td>)}
        <td><button type="button" className="linkish" aria-label={`Tirar linha ${i + 1}`} onClick={() => edit(rows.filter((x) => x.key !== r.key))}>Tirar</button></td></tr>)}</tbody></table></div>
      {bad.length > 0 && <p className="field-note bad" role="alert">{bad.length} ISBN com número inválido. Confira no documento oficial.</p>}
      <div className="row"><button className="btn btn-line" onClick={() => edit([...rows, blank('livro')])}>Adicionar livro</button><button className="btn btn-line" onClick={() => edit([...rows, blank('material')])}>Adicionar material</button><button className="btn" disabled={busy || !dirty || bad.length > 0} onClick={saveItems}>Salvar itens</button></div>
      <details className="suggest"><summary>Colar de uma planilha</summary>
        <p>Cole linhas do Excel, Google Planilhas ou CSV. Com a linha de cabeçalho, a ordem é livre: {COLUMNS.join(', ')}.</p>
        <textarea aria-label="Linhas da planilha" rows={6} value={paste} onChange={(e) => { setPaste(e.target.value); setPreview(undefined); }} />
        <div className="row"><button className="btn btn-line" onClick={() => setPreview(parseItems(paste))} disabled={!paste.trim()}>Conferir</button>{preview && preview.items.length > 0 && <button className="btn" onClick={() => { edit([...rows, ...preview.items.map((i) => ({ ...i, key: crypto.randomUUID() }))]); setPaste(''); setPreview(undefined); }}>Adicionar {preview.items.length} itens à tabela</button>}</div>
        {preview?.errors.map((e) => <p className="field-note bad" key={e}>{e}</p>)}
      </details>
    </section>
    <form className="admin-block" onSubmit={saveMeta}><h2>Fonte e publicação</h2>
      <Field label="Link do documento oficial" hint="Obrigatório para publicar">{(p) => <input {...p} name="source_url" type="url" defaultValue={l.source_url ?? ''} />}</Field>
      <div className="cols">
        <Field label="Conferida em" hint="Obrigatório para publicar">{(p) => <input {...p} name="last_verified_at" type="date" defaultValue={l.last_verified_at ?? ''} />}</Field>
        <Field label="Transcrição">{(p) => <select {...p} name="transcription" defaultValue={l.transcription}><option value="completa">Completa</option><option value="parcial">Parcial</option><option value="link">Só o link do documento</option></select>}</Field>
        <Field label="Nome da série na escola" optional>{(p) => <input {...p} name="grade_label" defaultValue={l.grade_label ?? ''} maxLength={80} />}</Field>
        <Field label="Variação" optional>{(p) => <input {...p} name="variant" defaultValue={l.variant} maxLength={80} />}</Field>
      </div>
      <Field label="Observações para as famílias" optional>{(p) => <textarea {...p} name="notes" rows={2} maxLength={1000} defaultValue={l.notes ?? ''} />}</Field>
      <label className="check"><input type="checkbox" name="is_published" defaultChecked={l.is_published} />Publicada no site</label>
      <div className="row-end"><button type="button" className="btn btn-line btn-red" onClick={del}>Excluir lista</button><button className="btn" disabled={busy}>Salvar lista</button></div>
    </form>
  </>;
}
