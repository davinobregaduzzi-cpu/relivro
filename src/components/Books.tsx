import type { MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useFavorites } from '../lib/api';
import { loginPath, useAuth } from '../lib/auth';
import { CONDITIONS, gradeLabel } from '../lib/constants';
import { money } from '../lib/format';
import { errorText, thumbUrl } from '../lib/supabase';
import type { ListingCard } from '../lib/types';
import { Tent } from './Brand';
import { useFeedback } from './ui';

export const Cover = ({ path, title, eager }: { path: string | null; title: string; eager?: boolean }) =>
  path ? <img className="cover" src={thumbUrl(path)} alt={`Foto do livro ${title}`} loading={eager ? 'eager' : 'lazy'} width={360} height={480} />
    : <span className="cover cover-none">{title}</span>;

export function FavoriteButton({ id, title, wide }: { id: string; title: string; wide?: boolean }) {
  const { session } = useAuth();
  const { ids, toggle } = useFavorites();
  const { toast } = useFeedback();
  const nav = useNavigate();
  const loc = useLocation();
  const on = ids.includes(id);
  const click = (e: MouseEvent) => {
    e.preventDefault();
    if (!session) return nav(loginPath(loc.pathname + loc.search));
    toggle.mutate({ id, on: !on }, { onError: (err) => toast(errorText(err), true) });
  };
  return (
    <button className={wide ? 'btn btn-line fav-wide' : 'fav'} aria-pressed={on} onClick={click} aria-label={wide ? undefined : `${on ? 'Tirar' : 'Guardar'} ${title} ${on ? 'dos' : 'nos'} favoritos`}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
      {wide && (on ? 'Nos favoritos' : 'Favoritar')}
    </button>
  );
}

export const BookEntry = ({ book: b, eager }: { book: ListingCard; eager?: boolean }) => (
  <article className="book">
    <Link to={`/livro/${b.slug}`} className="book-link">
      <Cover path={b.photo} title={b.title} eager={eager} />
      {b.status === 'vendido' && <span className="sold-tag">Vendido</span>}
      <h3>{b.title}</h3>
      <p className="book-price">{money(b.price_cents)}</p>
      <p className="book-by">{CONDITIONS[b.condition]?.label}{b.grade && `, ${gradeLabel(b.grade)}`}</p>
    </Link>
    <FavoriteButton id={b.id} title={b.title} />
  </article>
);
export const Initial = ({ name }: { name?: string }) => <span className="initial" aria-hidden="true">{(name ?? '?').trim().charAt(0).toUpperCase()}</span>;
/** Espaço vago na estante: convida a anunciar no mesmo formato de uma capa. */
export const SlotCard = ({ children }: { children: string }) => <Link className="slot" to="/anunciar"><Tent />{children}</Link>;
export const BookSkeletons = ({ n = 8 }: { n?: number }) => (
  <div className="book-grid" role="status" aria-label="Carregando livros">{Array.from({ length: n }, (_, i) => <div className="book skeleton" key={i}><span className="cover" /><i /><i /></div>)}</div>
);
