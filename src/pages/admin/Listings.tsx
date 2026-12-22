import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Empty, Failure, Loading } from '../../components/ui';
import { date, money } from '../../lib/format';
import { db } from '../../lib/supabase';
import { RemoveListing } from './common';
import { Pager } from './Moderation';

interface Row { id: string; slug: string; title: string; price_cents: number; status: string; created_at: string; sold_at: string | null; removal_reason: string | null; profiles: { id: string; name: string } | null }
export function AdminListings() {
  const [status, setStatus] = useState(''), [text, setText] = useState(''), [page, setPage] = useState(0);
  const [target, setTarget] = useState<{ id: string; title: string }>();
  const q = useQuery({ queryKey: ['admin', 'listings', status, text, page], queryFn: async () => {
    let b = db.from('listings').select('id, slug, title, price_cents, status, created_at, sold_at, removal_reason, profiles!listings_seller_id_fkey(id, name)', { count: 'exact' });
    if (status) b = b.eq('status', status);
    if (text) b = b.ilike('title', `%${text.replace(/[\\%_]/g, '\\$&')}%`);
    const { data, count } = await b.order(status === 'vendido' ? 'sold_at' : 'created_at', { ascending: false }).range(page * 50, page * 50 + 49).throwOnError();
    return { rows: data as unknown as Row[], count: count ?? 0 };
  } });
  return <><h1>Anúncios</h1>
    <form className="filter-line" onSubmit={(e) => { e.preventDefault(); setPage(0); setText(String(new FormData(e.currentTarget).get('q')).trim()); }}>
      <input type="search" name="q" aria-label="Buscar título" placeholder="Título" /><select aria-label="Situação" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}><option value="">Todas as situações</option><option value="ativo">Ativos</option><option value="pausado">Pausados</option><option value="vendido">Vendidos</option><option value="removido">Removidos</option></select><button className="btn">Buscar</button></form>
    {q.isPending ? <Loading /> : q.error ? <Failure error={q.error} retry={() => q.refetch()} /> : !q.data.rows.length ? <Empty title="Nenhum anúncio encontrado" /> : <div className="scroll"><table><thead><tr><th>Título</th><th>Vendedor</th><th>Preço</th><th>Situação</th><th>Publicado</th><th></th></tr></thead><tbody>{q.data.rows.map((l) => <tr key={l.id}><td><Link to={`/livro/${l.slug}`}>{l.title}</Link></td><td><Link to={`/vendedor/${l.profiles?.id}`}>{l.profiles?.name}</Link></td><td>{money(l.price_cents)}</td><td>{l.status}{l.sold_at && ` em ${date(l.sold_at)}`}{l.removal_reason && `: ${l.removal_reason}`}</td><td>{date(l.created_at)}</td><td>{l.status !== 'removido' && <button className="linkish" onClick={() => setTarget(l)}>Remover</button>}</td></tr>)}</tbody></table></div>}
    <Pager page={page} size={50} total={q.data?.count ?? 0} go={setPage} />
    <RemoveListing target={target} onClose={() => setTarget(undefined)} />
  </>;
}
