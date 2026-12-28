import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AccountNav } from '../components/AccountNav';
import { ShareWhats, saleText } from '../components/ShareWhats';
import { Empty, Failure, Loading, useFeedback, useMeta } from '../components/ui';
import { useStatus } from '../components/useStatus';
import { useMyListings } from '../lib/api';
import { ago, date, money, plural } from '../lib/format';
import { removePhotos } from '../lib/images';
import { db, thumbUrl } from '../lib/supabase';
import type { Listing } from '../lib/types';

const STATUS = { ativo: 'Ativo', pausado: 'Pausado', vendido: 'Vendido', removido: 'Removido' } as const;

export default function MyListings() {
  useMeta('Meus anúncios');
  const q = useMyListings();
  const { confirm } = useFeedback();
  const { busy, act, status, sell, reopen } = useStatus();
  const [tab, setTab] = useState<'todos' | Listing['status']>('todos');
  if (q.isPending) return <Loading />;
  if (q.error) return <div className="wrap page"><Failure error={q.error} retry={() => q.refetch()} /></div>;
  const all = q.data;
  const count = (s: Listing['status']) => all.filter((l) => l.status === s).length;
  const earned = all.filter((l) => l.status === 'vendido').reduce((a, l) => a + l.price_cents, 0);
  const shown = tab === 'todos' ? all : all.filter((l) => l.status === tab);

  const remove = async (l: Listing) => {
    if (!(await confirm({ title: 'Excluir anúncio?', body: `“${l.title}” e as fotos serão apagados para sempre.`, action: 'Excluir anúncio', danger: true }))) return;
    await act(l.id, async () => { await db.from('listings').delete().eq('id', l.id).throwOnError(); await removePhotos(l.listing_photos.map((p) => p.path)); }, 'Anúncio excluído.');
  };
  if (!all.length) return <div className="wrap page"><AccountNav /><Empty title="Você ainda não anunciou" action={{ to: '/anunciar', label: 'Anunciar livro' }}>Separe os livros do ano passado, tire uma foto da capa e publique em poucos minutos.</Empty></div>;
  return (
    <div className="wrap page">
      <AccountNav />
      <div className="section-head"><h1>Meus anúncios</h1><Link className="btn" to="/anunciar">Anunciar livro</Link></div>
      <p className="row"><Link className="btn btn-line btn-small" to="/chamar">Chamar outra família</Link><Link className="btn btn-line btn-small" to="/anunciar-varios">Vender vários de uma vez</Link></p>
      <p className="lead">{plural(count('ativo'), 'livro à venda', 'livros à venda')} e {plural(count('vendido'), 'vendido', 'vendidos')}{earned > 0 && `, somando ${money(earned)} em preços anunciados`}.</p>
      <div className="tabs" role="group" aria-label="Filtrar anúncios">{(['todos', 'ativo', 'pausado', 'vendido', 'removido'] as const).map((t) => (t === 'todos' || count(t) > 0) && <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t === 'todos' ? `Todos (${all.length})` : `${STATUS[t]} (${count(t)})`}</button>)}</div>
      <ul className="mine">
        {shown.map((l) => { const cover = [...l.listing_photos].sort((a, b) => a.position - b.position)[0]; return (
          <li key={l.id} aria-busy={busy === l.id}>
            {cover ? <img src={thumbUrl(cover.path)} alt="" width={66} height={88} loading="lazy" /> : <span className="cover-none" />}
            <div className="mine-text"><Link to={`/livro/${l.slug}`}>{l.title}</Link><p><strong>{money(l.price_cents)}</strong> anunciado {ago(l.created_at)}</p>
              <p><span className={`tag tag-${l.status}`}>{STATUS[l.status]}</span>{l.status === 'vendido' && l.sold_at && ` em ${date(l.sold_at)}`}{l.status === 'removido' && ` pela moderação. Motivo: ${l.removal_reason}`}</p></div>
            <div className="mine-actions">
              {l.status === 'ativo' && <><button className="btn btn-small" disabled={Boolean(busy)} onClick={() => sell(l)}>Marcar como vendido</button><ShareWhats small label="Divulgar no WhatsApp" text={saleText(l, money(l.price_cents))} path={`/livro/${l.slug}`} /><button className="btn btn-line btn-small" disabled={Boolean(busy)} onClick={() => status(l, 'pausado', 'Anúncio pausado.')}>Pausar</button></>}
              {(l.status === 'pausado' || l.status === 'vendido') && <button className="btn btn-line btn-small" disabled={Boolean(busy)} onClick={() => reopen(l)}>Reativar</button>}
              {l.status !== 'removido' && <Link className="btn btn-line btn-small" to={`/anunciar/${l.slug}`}>Editar</Link>}
              <button className="btn btn-line btn-small btn-red" disabled={Boolean(busy)} onClick={() => remove(l)}>Excluir</button>
            </div>
          </li>); })}
      </ul>
    </div>
  );
}
