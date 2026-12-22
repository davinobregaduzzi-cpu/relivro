import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Empty, Failure, Field, Loading, useFeedback } from '../../components/ui';
import { useSettings } from '../../lib/api';
import { GRADES, NETWORKS, STAGES, gradeLabel, gradesOf, type Stage } from '../../lib/constants';
import { date } from '../../lib/format';
import { db, run } from '../../lib/supabase';
import type { School, SchoolList } from '../../lib/types';
import { useAct } from './common';

const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
type Row = School & { lists: Pick<SchoolList, 'school_year' | 'is_published' | 'grade'>[] };

export function AdminSchools() {
  const settings = useSettings();
  const [text, setText] = useState(''), [gap, setGap] = useState('');
  const q = useQuery({ queryKey: ['admin', 'schools'], queryFn: () => run(db.from('schools').select('*, lists:school_lists(school_year, is_published, grade)').order('name')) as Promise<Row[]> });
  if (q.isPending || settings.isPending) return <Loading />;
  if (q.error || settings.error) return <Failure error={q.error ?? settings.error} retry={() => q.refetch()} />;
  const y = settings.data.target_school_year;
  const info = q.data.map((s) => ({ s, now: s.lists.filter((l) => l.school_year === y && l.is_published).length, draft: s.lists.filter((l) => !l.is_published).length, old: s.lists.filter((l) => l.school_year < y && l.is_published).length }));
  const rows = info.filter((r) => r.s.name.toLowerCase().includes(text.toLowerCase()) && (gap === '' || (gap === 'falta' && !r.now) || (gap === 'rascunho' && r.draft) || (gap === 'virar' && r.old && !r.now)));
  return <>
    <div className="section-head"><h1>Escolas e listas</h1><Link className="btn" to="/admin/escolas/nova">Cadastrar escola</Link></div>
    <p className="lead">{info.filter((r) => r.now).length} de {q.data.length} escolas têm lista publicada para {y}.</p>
    <div className="filter-line"><input type="search" aria-label="Buscar escola" placeholder="Escola" value={text} onChange={(e) => setText(e.target.value)} /><select aria-label="Situação das listas" value={gap} onChange={(e) => setGap(e.target.value)}><option value="">Todas</option><option value="falta">Sem lista de {y}</option><option value="virar">Com lista antiga, sem a de {y}</option><option value="rascunho">Com rascunho</option></select></div>
    <div className="scroll"><table><thead><tr><th>Escola</th><th>Rede</th><th>Listas de {y}</th><th>Rascunhos</th><th>Anteriores</th><th>Conferida</th></tr></thead><tbody>{rows.map(({ s, now, draft, old }) => <tr key={s.id}><td><Link to={`/admin/escolas/${s.id}`}>{s.name}</Link>{!s.is_active && ' (oculta)'}</td><td>{NETWORKS[s.network]}</td><td>{now}</td><td>{draft}</td><td>{old}</td><td>{s.verified_at ? date(s.verified_at) : 'Nunca'}</td></tr>)}</tbody></table></div>
  </>;
}

export function SchoolAdmin() {
  const { id = '' } = useParams();
  const isNew = id === 'nova';
  const nav = useNavigate();
  const settings = useSettings();
  const { act, busy } = useAct();
  const { confirm } = useFeedback();
  const q = useQuery({ queryKey: ['admin', 'school', id], enabled: !isNew, queryFn: async () => (await db.from('schools').select('*, lists:school_lists(*)').eq('id', id).maybeSingle().throwOnError()).data as unknown as (School & { lists: SchoolList[] }) | null });
  if (settings.isPending || (!isNew && q.isPending)) return <Loading />;
  if (q.error) return <Failure error={q.error} retry={() => q.refetch()} />;
  const s = q.data;
  if (!isNew && !s) return <Empty title="Escola não encontrada" action={{ to: '/admin/escolas', label: 'Ver escolas' }} />;
  const y = settings.data?.target_school_year ?? new Date().getFullYear();
  const lists = [...(s?.lists ?? [])].sort((a, b) => b.school_year - a.school_year || GRADES.findIndex((g) => g.id === a.grade) - GRADES.findIndex((g) => g.id === b.grade));
  const lastYear = Math.max(0, ...lists.filter((l) => l.school_year < y && l.is_published).map((l) => l.school_year));

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget), v = (k: string) => String(fd.get(k) ?? '').trim() || null;
    const grades = fd.getAll('grades').map(String);
    const row = { name: v('name'), slug: v('slug') ?? slugify(v('name') ?? ''), network: v('network'), address: v('address'), neighborhood: v('neighborhood'), phone: v('phone'), website: v('website'), grades, stages: (Object.keys(STAGES) as Stage[]).filter((st) => fd.getAll('stages').includes(st) || gradesOf(st).some((g) => grades.includes(g.id))),
      list_status: v('list_status'), list_status_note: v('list_status_note'), list_page_url: v('list_page_url'), data_source_url: v('data_source_url'), verified_at: v('verified_at'), is_active: fd.get('is_active') === 'on' };
    void act(async () => {
      if (isNew) { const d = await run<{ id: string }>(db.from('schools').insert(row).select('id').single()); nav(`/admin/escolas/${d.id}`, { replace: true }); }
      else await db.from('schools').update(row).eq('id', id).throwOnError();
    }, 'Escola salva.');
  };
  const addList = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void act(async () => { const d = await run<{ id: string }>(db.from('school_lists').insert({ school_id: id, school_year: Number(f.get('year')), grade: f.get('grade'), variant: String(f.get('variant')).trim() }).select('id').single()); nav(`/admin/listas/${d.id}`); }, 'Rascunho criado.');
  };
  const roll = async () => { if (await confirm({ title: `Preparar ${y} a partir de ${lastYear}?`, body: 'As listas são copiadas como rascunho, sem fonte. Nada vai ao ar até você conferir cada uma com o documento oficial.', action: 'Copiar como rascunho' })) await act(() => db.rpc('admin_roll_year', { p_school: id, p_from: lastYear, p_to: y }).throwOnError(), 'Rascunhos criados.'); };
  const del = async () => { if (await confirm({ title: 'Excluir escola?', body: `“${s!.name}” e todas as listas serão apagadas para sempre. Para só esconder, desmarque “Visível no site”.`, action: 'Excluir escola', danger: true })) if (await act(() => db.from('schools').delete().eq('id', id).throwOnError(), 'Escola excluída.')) nav('/admin/escolas'); };
  return <>
    <p className="crumb"><Link to="/admin/escolas">Escolas e listas</Link></p>
    <h1>{s?.name ?? 'Cadastrar escola'}</h1>
    {s && <section className="admin-block"><div className="section-head"><h2>Listas</h2>{lastYear > 0 && <button className="btn btn-line" disabled={busy} onClick={roll}>Preparar {y} a partir de {lastYear}</button>}</div>
      {lists.length ? <div className="scroll"><table><thead><tr><th>Ano</th><th>Série</th><th>Situação</th><th>Conferida</th></tr></thead><tbody>{lists.map((l) => <tr key={l.id}><td>{l.school_year}</td><td><Link to={`/admin/listas/${l.id}`}>{gradeLabel(l.grade)}{l.variant && `, ${l.variant}`}</Link></td><td>{l.is_published ? 'Publicada' : 'Rascunho'}</td><td>{l.last_verified_at ? date(l.last_verified_at) : ''}</td></tr>)}</tbody></table></div> : <p className="quiet">Nenhuma lista cadastrada.</p>}
      <form className="filter-line" onSubmit={addList}><input name="year" type="number" aria-label="Ano letivo" defaultValue={y} min={2020} max={2100} required /><select name="grade" aria-label="Série" required defaultValue=""><option value="" disabled>Série</option>{GRADES.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select><input name="variant" aria-label="Variação" placeholder="Variação, como Bilíngue" maxLength={80} /><button className="btn" disabled={busy}>Criar lista</button></form></section>}
    <form onSubmit={save} className="admin-block" key={s?.updated_at ?? 'nova'}>
      <h2>Dados da escola</h2>
      <Field label="Nome">{(p) => <input {...p} name="name" defaultValue={s?.name} required minLength={3} maxLength={140} />}</Field>
      <div className="cols">
        <Field label="Rede">{(p) => <select {...p} name="network" defaultValue={s?.network ?? 'particular'}>{Object.entries(NETWORKS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}</Field>
        <Field label="Endereço da página" hint="Vazio: criado a partir do nome">{(p) => <input {...p} name="slug" defaultValue={s?.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" />}</Field>
        <Field label="Endereço" optional>{(p) => <input {...p} name="address" defaultValue={s?.address ?? ''} maxLength={200} />}</Field>
        <Field label="Bairro" optional>{(p) => <input {...p} name="neighborhood" defaultValue={s?.neighborhood ?? ''} maxLength={80} />}</Field>
        <Field label="Telefone" optional>{(p) => <input {...p} name="phone" defaultValue={s?.phone ?? ''} maxLength={40} />}</Field>
        <Field label="Site" optional>{(p) => <input {...p} name="website" type="url" defaultValue={s?.website ?? ''} />}</Field>
        <Field label="Página de listas da escola" optional>{(p) => <input {...p} name="list_page_url" type="url" defaultValue={s?.list_page_url ?? ''} />}</Field>
        <Field label="Fonte dos dados da escola" optional>{(p) => <input {...p} name="data_source_url" type="url" defaultValue={s?.data_source_url ?? ''} />}</Field>
        <Field label="Quando não há lista publicada">{(p) => <select {...p} name="list_status" defaultValue={s?.list_status ?? 'nao_encontrada'}><option value="nao_encontrada">Lista não encontrada</option><option value="solicitar">Precisa ser pedida à escola</option></select>}</Field>
        <Field label="Data da conferência" optional>{(p) => <input {...p} name="verified_at" type="date" defaultValue={s?.verified_at ?? ''} />}</Field>
      </div>
      <Field label="Observação sobre a lista" optional>{(p) => <textarea {...p} name="list_status_note" rows={2} maxLength={500} defaultValue={s?.list_status_note ?? ''} />}</Field>
      <fieldset><legend>Etapas</legend><div className="checks">{Object.entries(STAGES).map(([k, v]) => <label className="check" key={k}><input type="checkbox" name="stages" value={k} defaultChecked={s?.stages.includes(k)} />{v}</label>)}</div></fieldset>
      <fieldset><legend>Séries atendidas</legend><div className="checks">{GRADES.map((g) => <label className="check" key={g.id}><input type="checkbox" name="grades" value={g.id} defaultChecked={s?.grades.includes(g.id)} />{g.short}</label>)}</div></fieldset>
      <label className="check"><input type="checkbox" name="is_active" defaultChecked={s?.is_active ?? true} />Visível no site</label>
      <div className="row-end">{s && <button type="button" className="btn btn-line btn-red" onClick={del}>Excluir escola</button>}<button className="btn" disabled={busy}>Salvar escola</button></div>
    </form>
  </>;
}
