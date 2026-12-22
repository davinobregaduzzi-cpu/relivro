import { useEffect, type MouseEvent } from 'react';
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

/** Favorito pedido antes do login. Fica no aparelho por uma hora, porque o link do e-mail abre outra aba. */
const KEY = 'favoritar';
const pending = {
  set: (id: string) => { try { localStorage.setItem(KEY, `${id} ${Date.now()}`); } catch { /* sem armazenamento, a pessoa toca de novo */ } },
  take: (id: string) => {
    try {
      const [want, at] = (localStorage.getItem(KEY) ?? '').split(' ');
      if (want !== id) return false;
      localStorage.removeItem(KEY);
      return Date.now() - Number(at) < 36e5;
    } catch { return false; }
  },
};

export function FavoriteButton({ id, title, wide }: { id: string; title: string; wide?: boolean }) {
  const { session } = useAuth();
  const { ids, toggle } = useFavorites();
  const { toast } = useFeedback();
  const nav = useNavigate();
  const loc = useLocation();
  const on = ids.includes(id);
  const save = (value: boolean) => toggle.mutate({ id, on: value }, { onError: (err) => toast(errorText(err), true) });
  const click = (e: MouseEvent) => {
    e.preventDefault();
    if (!session) { pending.set(id); return nav(loginPath(loc.pathname + loc.search)); }
    save(!on);
  };
  // Quem tocou em favoritar antes de entrar não precisa tocar de novo na volta.
  useEffect(() => { if (session && pending.take(id)) save(true); }, [session, id]); // eslint-disable-line react-hooks/exhaustive-deps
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
