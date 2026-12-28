import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { BookEntry, FavoriteButton, Initial } from '../components/Books';
import { ShareWhats, saleText } from '../components/ShareWhats';
import { Dialog, Empty, Failure, Field, Loading, useFeedback, useMeta } from '../components/ui';
import { useStatus } from '../components/useStatus';
import { NewPrice } from '../components/NewPrice';
import { track, useListing, useNewPrices, useSearch } from '../lib/api';
import { loginPath, useAuth } from '../lib/auth';
import { CATEGORIES, CONDITIONS, REPORT_REASONS, gradeLabel } from '../lib/constants';
import { ago, date, money } from '../lib/format';
import { db, errorText, photoUrl, run, thumbUrl } from '../lib/supabase';
import { isCatalog } from '../lib/images';
import type { Listing } from '../lib/types';

export default function Book() {
  const { slug = '' } = useParams();
  const q = useListing(slug);
  const b = q.data;
  useMeta(b ? `${b.title}, ${money(b.price_cents)}` : 'Livro', b ? `${b.title}${b.author ? `, de ${b.author}` : ''}. Livro usado à venda em Niterói.` : undefined);
  useEffect(() => { if (b?.status === 'ativo') track('ver_anuncio', b.id); }, [b?.id, b?.status]);
  if (q.isPending) return <Loading label="Abrindo o livro" />;
  if (q.error) return <div className="wrap page"><Failure error={q.error} retry={() => q.refetch()} /></div>;
  if (!b) return <div className="wrap page"><Empty title="Este anúncio não está disponível" action={{ to: '/livros', label: 'Explorar livros' }}>Ele pode ter sido pausado, excluído ou removido.</Empty></div>;
  return <BookView key={b.id} b={b} />;
}

function BookView({ b }: { b: Listing }) {
  const { session } = useAuth();
  const { toast } = useFeedback();
  const nav = useNavigate();
  const loc = useLocation();
  const [photo, setPhoto] = useState(0);
  const [busy, setBusy] = useState(false);
  const [reporting, setReporting] = useState(false);
  const st = useStatus();
  const own = session?.user.id === b.seller_id;
  const more = useSearch({ p_seller: b.seller_id, p_limit: 5 });
  const others = more.data?.filter((o) => o.id !== b.id).slice(0, 4) ?? [];
  const url = `${location.origin}/livro/${b.slug}`;

  const pickup = b.neighborhood ? `Retirada em ${b.neighborhood}` : 'Local de retirada a combinar';
  const price = useNewPrices([b.isbn]).data?.get(b.isbn ?? '');

  const contact = async () => {
    track('whatsapp_vendedor', b.id);
    if (!session) return nav(loginPath(loc.pathname));
    const tab = window.open('', '_blank'); // aberta já no clique, senão o navegador bloqueia
    setBusy(true);
    try {
      const phone = await run<string>(db.rpc('get_listing_contact', { p_listing: b.id }));
      const wa = `https://wa.me/${phone}?text=${encodeURIComponent(`Olá! Vi no ReLê o anúncio de “${b.title}” por ${money(b.price_cents)}. Ainda está disponível?\n${url}`)}`;
      if (tab) { tab.opener = null; tab.location.replace(wa); } else location.href = wa;
    } catch (e) { tab?.close(); toast(errorText(e), true); } finally { setBusy(false); }
  };
  const share = async () => {
    const data = { title: b.title, text: `${b.title}, ${money(b.price_cents)} no ReLê`, url };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(url); toast('Link copiado.'); }
    } catch (e) { if ((e as Error).name !== 'AbortError') toast(`Copie o endereço: ${url}`); }
  };

  const facts: [string, string | null | undefined][] = [
    ['Autor', b.author], ['Editora', b.publisher], ['ISBN', b.isbn], ['Edição', b.edition], ['Série', gradeLabel(b.grade)],
    ['Categoria', CATEGORIES[b.category]], ['Conservação', `${CONDITIONS[b.condition].label}. ${CONDITIONS[b.condition].hint}.`],
  ];
  const main = b.listing_photos[photo];
  const touch = useRef<number>(undefined);
  const swipe = (x: number) => {
    const d = x - (touch.current ?? x);
    if (Math.abs(d) > 45) setPhoto(Math.min(b.listing_photos.length - 1, Math.max(0, photo + (d < 0 ? 1 : -1))));
  };
  return (
    <div className="wrap page">
      <p className="crumb"><Link to="/livros">Livros</Link>{b.grade && <> <span aria-hidden="true">/</span> <Link to={`/livros?serie=${b.grade}`}>{gradeLabel(b.grade)}</Link></>}</p>
      {b.status !== 'ativo' && <p className="notice">{b.status === 'vendido' ? `Este livro foi vendido${b.sold_at ? ` em ${date(b.sold_at)}` : ''}.` : b.status === 'pausado' ? 'Este anúncio está pausado. Só você consegue vê-lo.' : `Este anúncio foi removido pela moderação. Motivo: ${b.removal_reason}`}</p>}
      {own && b.status === 'ativo' && loc.state?.novo && <p className="notice notice-ok" role="status"><strong>Seu anúncio está no ar.</strong> Para vender mais rápido, mande no grupo da escola ou coloque no seu status. A mensagem já vai pronta.</p>}
      <article className="detail">
        <div className="gallery" onTouchStart={(e) => { touch.current = e.touches.length === 1 ? e.touches[0].clientX : undefined; }} onTouchEnd={(e) => swipe(e.changedTouches[0].clientX)}>
          {main && <a href={photoUrl(main.path)} target="_blank" rel="noopener" aria-label="Abrir foto em tamanho maior"><img src={photoUrl(main.path)} alt={`Foto ${photo + 1} do livro ${b.title}`} width={900} height={1200} /></a>}
          {main && isCatalog(main.path) && <p className="photo-note">Capa de catálogo, não é foto do exemplar.{b.listing_photos.every((p) => isCatalog(p.path)) && ' Peça fotos a quem vende antes de combinar.'}</p>}
          {b.listing_photos.length > 1 && <div className="thumbs">{b.listing_photos.map((p, i) => <button key={p.path} aria-label={`Ver foto ${i + 1}`} aria-pressed={i === photo} onClick={() => setPhoto(i)}><img src={thumbUrl(p.path)} alt="" loading="lazy" width={72} height={96} /></button>)}</div>}
        </div>
        <div className="detail-text">
          <h1>{b.title}</h1>
          {b.author && <p className="detail-by">{b.author}</p>}
          <p className="detail-price">{money(b.price_cents)}</p>
          <NewPrice price={price} used={b.price_cents} />
          <div className="actions">
            {own ? <>{b.status === 'ativo' ? <button className="btn btn-sell" disabled={Boolean(st.busy)} onClick={() => st.sell(b)}>Marcar como vendido</button> : b.status !== 'removido' && <button className="btn btn-sell" disabled={Boolean(st.busy)} onClick={() => st.reopen(b)}>Reativar anúncio</button>}{b.status !== 'removido' && <Link className="btn btn-line" to={`/anunciar/${b.slug}`}>Editar anúncio</Link>}</> : b.status === 'ativo' && <div className="buy"><strong aria-hidden="true">{money(b.price_cents)}</strong><button className="btn btn-green" onClick={contact} disabled={busy}>{busy ? 'Abrindo…' : session ? 'Chamar no WhatsApp' : 'Entrar para chamar no WhatsApp'}</button></div>}
            {!own && <FavoriteButton id={b.id} title={b.title} wide />}
            {own && b.status === 'ativo' && <ShareWhats label="Divulgar no WhatsApp" text={saleText(b, money(b.price_cents))} path={`/livro/${b.slug}`} />}
            <button className="btn btn-line" onClick={share}>Compartilhar</button>
          </div>
          {session ? <Link className="seller-line" to={`/vendedor/${b.seller_id}`}><Initial name={b.profiles?.name} /><span><strong>{b.profiles?.name}</strong>{pickup}</span></Link>
            : <p className="seller-line"><span><strong>{pickup}</strong><Link to={loginPath(loc.pathname)}>Entre na conta para ver quem anuncia</Link></span></p>}
          {b.description && <><h2 className="h-small">Sobre este exemplar</h2><p className="detail-desc">{b.description}</p></>}
          <dl className="facts">
            {facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            {b.schools && <div><dt>Usado na escola</dt><dd><Link to={`/listas/${b.schools.slug}`}>{b.schools.name}</Link></dd></div>}
            <div><dt>Anunciado</dt><dd>{ago(b.created_at)}</dd></div>
          </dl>
          <p className="care">Confira o livro antes de pagar e combine a retirada em local movimentado.</p>
          {!own && <button className="linkish" onClick={() => (session ? setReporting(true) : nav(loginPath(loc.pathname)))}>Denunciar anúncio</button>}
        </div>
      </article>
      {others.length > 0 && <section className="section"><div className="section-head"><h2>Do mesmo vendedor</h2>{session && <Link to={`/vendedor/${b.seller_id}`}>Ver perfil</Link>}</div><div className="book-grid">{others.map((o) => <BookEntry key={o.id} book={o} />)}</div></section>}
      <Report id={b.id} open={reporting} onClose={() => setReporting(false)} />
    </div>
  );
}

function Report({ id, open, onClose }: { id: string; open: boolean; onClose(): void }) {
  const { toast } = useFeedback();
  const [busy, setBusy] = useState(false);
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await db.from('reports').insert({ listing_id: id, reason: f.get('reason'), details: String(f.get('details')).trim() || null });
    setBusy(false);
    toast(error ? errorText(error) : 'Denúncia enviada. A equipe vai analisar.', Boolean(error));
    onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title="Denunciar anúncio">
      <form onSubmit={send}>
        <fieldset><legend>O que há de errado?</legend>{Object.entries(REPORT_REASONS).map(([k, v]) => <label className="check" key={k}><input type="radio" name="reason" value={k} required />{v}</label>)}</fieldset>
        <Field label="Detalhes" optional>{(p) => <textarea {...p} name="details" rows={3} maxLength={1000} />}</Field>
        <div className="row-end"><button type="button" className="btn btn-line" onClick={onClose}>Cancelar</button><button className="btn" disabled={busy}>Enviar denúncia</button></div>
      </form>
    </Dialog>
  );
}
