import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Empty, Failure, Field, Loading, useFeedback } from '../../components/ui';
import { useSettings, type NewPriceRow } from '../../lib/api';
import { REPORT_REASONS, gradeLabel } from '../../lib/constants';
import { date, isbn13, money, parseMoney } from '../../lib/format';
import { db, run } from '../../lib/supabase';
import { RemoveListing, useAct } from './common';

type Stats = Record<'usuarios' | 'usuarios_30d' | 'ativos' | 'pausados' | 'vendidos' | 'vendidos_30d' | 'valor_vendido' | 'removidos' | 'contatos_30d' | 'denuncias' | 'mensagens' | 'sugestoes', number> & { uso_30d: Record<string, number> };
export function Overview() {
  const q = useQuery({ queryKey: ['admin', 'stats'], queryFn: () => run<Stats>(db.rpc('admin_stats')) });
  const log = useQuery({ queryKey: ['admin', 'log'], queryFn: () => run(db.from('moderation_log').select('id, action, target, detail, created_at, profiles(name)').order('id', { ascending: false }).limit(15)) as unknown as Promise<{ id: number; action: string; target: string; detail: string | null; created_at: string; profiles: { name: string } | null }[]> });
  if (q.isPending) return <Loading />;
  if (q.error) return <Failure error={q.error} retry={() => q.refetch()} />;
  const s = q.data, n = (x = 0) => x.toLocaleString('pt-BR');
  const rows: [string, string, string?][] = [
    ['Usuários', n(s.usuarios), `novos em 30 dias: ${n(s.usuarios_30d)}`], ['Anúncios ativos', n(s.ativos), `${n(s.pausados)} pausados, ${n(s.removidos)} removidos`],
    ['Livros vendidos', n(s.vendidos), `${n(s.vendidos_30d)} em 30 dias`], ['Soma dos preços dos vendidos', money(s.valor_vendido).replace('Doação', 'R$ 0,00'), 'Valor anunciado, não o negociado'],
    ['Contatos por WhatsApp', n(s.contatos_30d), 'em 30 dias'], ['Anúncios abertos', n(s.uso_30d.ver_anuncio), 'visitas em 30 dias'], ['Listas consultadas', n(s.uso_30d.ver_lista), 'em 30 dias'], ['Buscas', n(s.uso_30d.busca), 'em 30 dias'],
  ];
  const NAMES: Record<string, string> = { remover_anuncio: 'Removeu anúncio', suspender_usuario: 'Suspendeu usuário', reativar_usuario: 'Reativou usuário', arquivar_denuncia: 'Arquivou denúncia' };
  return <>
    <h1>Visão geral</h1>
    <p className="lead">Para resolver: <Link to="denuncias">{n(s.denuncias)} denúncias</Link>, <Link to="mensagens">{n(s.mensagens)} mensagens</Link> e <Link to="sugestoes">{n(s.sugestoes)} sugestões de lista</Link>.</p>
    <dl className="stats">{rows.map(([k, v, h]) => <div key={k}><dt>{k}</dt><dd>{v}<small>{h}</small></dd></div>)}</dl>
    <Weekly />
    <h2 className="h-small">Últimas ações da moderação</h2>
    {log.error ? <Failure error={log.error} /> : log.data?.length ? <ul className="plain">{log.data.map((l) => <li key={l.id}>{date(l.created_at)}: {l.profiles?.name ?? 'Conta excluída'}. {NAMES[l.action] ?? l.action}: {l.target}{l.detail && `. Motivo: ${l.detail}`}</li>)}</ul> : <p className="quiet">Nenhuma ação registrada.</p>}
  </>;
}

type Week = Record<'week', string> & Record<'anuncios' | 'cliques_vendedor' | 'cliques_convite' | 'familias' | 'conversas' | 'vendidos', number>;
function Weekly() {
  const q = useQuery({ queryKey: ['admin', 'weekly'], queryFn: () => run<Week[]>(db.rpc('admin_weekly')) });
  const cols: [keyof Omit<Week, 'week'>, string][] = [['anuncios', 'Livros anunciados'], ['cliques_vendedor', 'Cliques em Chamar no WhatsApp (anúncio)'], ['cliques_convite', 'Cliques em Chamar no WhatsApp (convite)'], ['familias', 'Famílias por convite'], ['conversas', 'Conversas iniciadas'], ['vendidos', 'Livros vendidos']];
  return <><h2 className="h-small">Por semana</h2>
    {q.error ? <Failure error={q.error} /> : !q.data ? <Loading /> : <div className="scroll"><table><thead><tr><th scope="col">Semana de</th>{cols.map(([k, t]) => <th scope="col" key={k}>{t}</th>)}</tr></thead><tbody>{q.data.map((w) => <tr key={w.week}><th scope="row">{date(w.week)}</th>{cols.map(([k]) => <td key={k}>{w[k]}</td>)}</tr>)}</tbody></table></div>}
    <p className="quiet">De segunda a domingo, só totais. Conversa iniciada é quem abriu o contato de quem vende: o site não vê o que acontece no WhatsApp. Anúncio excluído sai da conta.</p></>;
}

export function Prices() {
  const { act, busy } = useAct();
  const q = useQuery({ queryKey: ['admin', 'prices'], queryFn: () => run(db.from('new_prices').select('*').order('checked_on')) as Promise<NewPriceRow[]> });
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), isbn = isbn13(String(f.get('isbn'))), price_cents = parseMoney(String(f.get('price')));
    void act(async () => {
      if (!isbn) throw new Error('ISBN_INVALIDO');
      if (!price_cents) throw new Error('PRECO_INVALIDO');
      await db.from('new_prices').upsert({ isbn, price_cents, store: String(f.get('store')).trim(), url: String(f.get('url')).trim(), checked_on: f.get('day') }).throwOnError(); form.reset();
    }, 'Preço salvo.');
  };
  return <><h1>Preço do livro novo</h1><p className="lead">Aparece ao lado do usado, com a loja e a data. Depois de 60 dias some do site até você conferir de novo.</p>
    <form onSubmit={save}><div className="cols"><Field label="ISBN">{(p) => <input {...p} name="isbn" required inputMode="numeric" />}</Field><Field label="Preço (R$)">{(p) => <input {...p} name="price" required inputMode="decimal" />}</Field><Field label="Loja">{(p) => <input {...p} name="store" required minLength={2} maxLength={80} />}</Field><Field label="Data em que você viu">{(p) => <input {...p} name="day" type="date" required max={new Date().toISOString().slice(0, 10)} />}</Field></div>
      <Field label="Link do livro na loja">{(p) => <input {...p} name="url" type="url" required pattern="https://.*" maxLength={500} />}</Field><button className="btn" disabled={busy}>Salvar preço</button></form>
    {q.isPending ? <Loading /> : q.error ? <Failure error={q.error} /> : <ul className="records">{q.data.map((r) => <li key={r.isbn}><div><strong>{r.isbn}</strong><p>{money(r.price_cents)}, <a href={r.url} target="_blank" rel="noopener">{r.store}</a>, visto em {date(r.checked_on)}{Date.now() - new Date(r.checked_on).getTime() > 60 * 864e5 && <strong className="bad"> Vencido, não aparece</strong>}</p></div><button className="btn btn-small btn-line btn-red" disabled={busy} onClick={() => act(() => db.from('new_prices').delete().eq('isbn', r.isbn).throwOnError(), 'Preço excluído.')}>Excluir</button></li>)}</ul>}</>;
}

interface ReportRow { id: string; reason: string; details: string | null; status: string; created_at: string; profiles: { name: string } | null; listings: { id: string; title: string; slug: string; status: string } | null }
export function Reports() {
  const [open, setOpen] = useState(true);
  const [target, setTarget] = useState<{ id: string; title: string }>();
  const { act, busy } = useAct();
  const q = useQuery({ queryKey: ['admin', 'reports', open], queryFn: () => { const b = db.from('reports').select('*, profiles(name), listings(id, title, slug, status)').order('created_at', { ascending: open }).limit(200); return run(open ? b.eq('status', 'aberta') : b.neq('status', 'aberta')) as unknown as Promise<ReportRow[]>; } });
  return <>
    <div className="section-head"><h1>Denúncias</h1><label className="check"><input type="checkbox" checked={!open} onChange={(e) => setOpen(!e.target.checked)} />Ver resolvidas</label></div>
    {q.isPending ? <Loading /> : q.error ? <Failure error={q.error} retry={() => q.refetch()} /> : !q.data.length ? <Empty title={open ? 'Nenhuma denúncia aberta' : 'Nenhuma denúncia resolvida'} /> : <ul className="records">{q.data.map((r) => (
      <li key={r.id}><div><Link to={`/livro/${r.listings?.slug}`}>{r.listings?.title}</Link><p><strong>{REPORT_REASONS[r.reason]}</strong>{r.details && `: ${r.details}`}</p><p className="quiet">{r.profiles?.name}, {date(r.created_at)}{!open && `, ${r.status}`}</p></div>
        {open && <div className="mine-actions"><button className="btn btn-small btn-danger" onClick={() => setTarget(r.listings!)}>Remover anúncio</button><button className="btn btn-small btn-line" disabled={busy} onClick={() => act(() => db.rpc('admin_dismiss_report', { p_report: r.id }).throwOnError(), 'Denúncia arquivada.')}>Arquivar denúncia</button></div>}</li>))}</ul>}
    <RemoveListing target={target} onClose={() => setTarget(undefined)} />
  </>;
}

interface UserRow { id: string; name: string; email: string; created_at: string; suspended_at: string | null; is_admin: boolean; listings: number; sold: number; total: number }
export function Users() {
  const [text, setText] = useState(''), [page, setPage] = useState(0);
  const { act, busy } = useAct();
  const { confirm } = useFeedback();
  const q = useQuery({ queryKey: ['admin', 'users', text, page], queryFn: () => run<UserRow[]>(db.rpc('admin_users', { p_query: text, p_offset: page * 50 })) });
  const toggle = async (u: UserRow) => {
    const on = !u.suspended_at;
    if (await confirm(on ? { title: `Suspender ${u.name}?`, body: 'Os anúncios saem do ar e a pessoa não consegue anunciar, denunciar nem ver contatos.', action: 'Suspender', danger: true } : { title: `Reativar ${u.name}?`, body: 'Os anúncios ativos voltam ao ar.', action: 'Reativar' }))
      await act(() => db.rpc('admin_set_suspended', { p_user: u.id, p_suspended: on }).throwOnError(), on ? 'Usuário suspenso.' : 'Usuário reativado.');
  };
  const total = Number(q.data?.[0]?.total ?? 0);
  return <>
    <h1>Usuários</h1>
    <form className="filter-line" onSubmit={(e) => { e.preventDefault(); setPage(0); setText(String(new FormData(e.currentTarget).get('q')).trim()); }}><input type="search" name="q" aria-label="Buscar por nome ou e-mail" placeholder="Nome ou e-mail" /><button className="btn">Buscar</button></form>
    {q.isPending ? <Loading /> : q.error ? <Failure error={q.error} retry={() => q.refetch()} /> : !q.data.length ? <Empty title="Nenhum usuário encontrado" /> : <div className="scroll"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Desde</th><th>Anúncios</th><th>Vendidos</th><th>Situação</th><th></th></tr></thead><tbody>{q.data.map((u) => <tr key={u.id}><td><Link to={`/vendedor/${u.id}`}>{u.name}</Link></td><td>{u.email}</td><td>{date(u.created_at)}</td><td>{u.listings}</td><td>{u.sold}</td><td>{u.is_admin ? 'Administrador' : u.suspended_at ? `Suspenso em ${date(u.suspended_at)}` : 'Ativo'}</td><td>{!u.is_admin && <button className="linkish" disabled={busy} onClick={() => toggle(u)}>{u.suspended_at ? 'Reativar' : 'Suspender'}</button>}</td></tr>)}</tbody></table></div>}
    <Pager page={page} size={50} total={total} go={setPage} />
  </>;
}
export const Pager = ({ page, size, total, go }: { page: number; size: number; total: number; go(n: number): void }) => total > size ? <div className="pager"><button className="btn btn-line" disabled={!page} onClick={() => go(page - 1)}>Anterior</button><span>Página {page + 1} de {Math.ceil(total / size)}</span><button className="btn btn-line" disabled={(page + 1) * size >= total} onClick={() => go(page + 1)}>Próxima</button></div> : null;

interface SuggestionRow { id: string; school_name: string | null; school_year: number; grade: string | null; url: string | null; message: string | null; created_at: string; schools: { id: string; name: string } | null; profiles: { name: string } | null }
export function Suggestions() {
  const { act, busy } = useAct();
  const q = useQuery({ queryKey: ['admin', 'suggestions'], queryFn: () => run(db.from('list_suggestions').select('*, schools(id, name), profiles(name)').eq('status', 'aberta').order('created_at').limit(200)) as unknown as Promise<SuggestionRow[]> });
  const set = (id: string, status: string, ok: string) => act(() => db.from('list_suggestions').update({ status }).eq('id', id).throwOnError(), ok);
  return <><h1>Sugestões de lista</h1><p className="lead">Confira sempre no site da escola antes de publicar.</p>
    {q.isPending ? <Loading /> : q.error ? <Failure error={q.error} retry={() => q.refetch()} /> : !q.data.length ? <Empty title="Nenhuma sugestão aberta" /> : <ul className="records">{q.data.map((s) => <li key={s.id}><div>{s.schools ? <Link to={`/admin/escolas/${s.schools.id}`}>{s.schools.name}</Link> : <strong>{s.school_name}</strong>}<p>{s.school_year}{s.grade && `, ${gradeLabel(s.grade)}`}{s.message && `. ${s.message}`}</p>{s.url && <p><a href={s.url} target="_blank" rel="noopener noreferrer nofollow">{s.url}</a></p>}<p className="quiet">{s.profiles?.name}, {date(s.created_at)}</p></div><div className="mine-actions"><button className="btn btn-small" disabled={busy} onClick={() => set(s.id, 'aproveitada', 'Sugestão marcada como aproveitada.')}>Aproveitada</button><button className="btn btn-small btn-line" disabled={busy} onClick={() => set(s.id, 'descartada', 'Sugestão descartada.')}>Descartar</button></div></li>)}</ul>}
  </>;
}

interface MessageRow { id: string; name: string; email: string; subject: string; message: string; status: string; created_at: string }
export function Messages() {
  const { act, busy } = useAct();
  const { confirm } = useFeedback();
  const q = useQuery({ queryKey: ['admin', 'messages'], queryFn: () => run(db.from('contact_messages').select('*').order('status').order('created_at', { ascending: false }).limit(200)) as Promise<MessageRow[]> });
  const del = async (m: MessageRow) => { if (await confirm({ title: 'Excluir mensagem?', body: `A mensagem de ${m.name} será apagada para sempre.`, action: 'Excluir', danger: true })) await act(() => db.from('contact_messages').delete().eq('id', m.id).throwOnError(), 'Mensagem excluída.'); };
  return <><h1>Mensagens</h1>
    {q.isPending ? <Loading /> : q.error ? <Failure error={q.error} retry={() => q.refetch()} /> : !q.data.length ? <Empty title="Nenhuma mensagem" /> : <ul className="records">{q.data.map((m) => <li key={m.id}><div><strong>{m.subject}</strong><p className="pre">{m.message}</p><p className="quiet">{m.name}, <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>{m.email}</a>, {date(m.created_at)}, {m.status}</p></div><div className="mine-actions">{m.status === 'aberta' && <button className="btn btn-small" disabled={busy} onClick={() => act(() => db.from('contact_messages').update({ status: 'respondida' }).eq('id', m.id).throwOnError(), 'Marcada como respondida.')}>Marcar como respondida</button>}<button className="btn btn-small btn-line btn-red" onClick={() => del(m)}>Excluir</button></div></li>)}</ul>}
  </>;
}

export function Settings() {
  const q = useSettings();
  const { act, busy } = useAct();
  if (q.isPending) return <Loading />;
  if (q.error) return <Failure error={q.error} />;
  const save = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); void act(() => db.from('app_settings').update({ target_school_year: Number(f.get('year')), contact_email: String(f.get('mail')).trim() || null }).eq('id', true).throwOnError(), 'Ajustes salvos.'); };
  return <><h1>Ajustes</h1><form className="narrow" onSubmit={save}>
    <Field label="Ano letivo de referência" hint="Mude em outubro. Listas de anos anteriores passam a aparecer com aviso de que são antigas.">{(p) => <input {...p} name="year" type="number" min={2025} max={2100} required defaultValue={q.data.target_school_year} />}</Field>
    <Field label="E-mail público de contato" optional>{(p) => <input {...p} name="mail" type="email" defaultValue={q.data.contact_email ?? ''} />}</Field>
    <button className="btn" disabled={busy}>Salvar ajustes</button></form></>;
}
