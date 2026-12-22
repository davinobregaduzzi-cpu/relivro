import { AccountNav } from '../components/AccountNav';
import { BookEntry, BookSkeletons } from '../components/Books';
import { Empty, Failure, useMeta } from '../components/ui';
import { useFavorites, useSearch } from '../lib/api';
import { plural } from '../lib/format';

export default function Favorites() {
  useMeta('Favoritos');
  const { ids, query } = useFavorites();
  const books = useSearch({ p_ids: ids.slice(0, 60), p_limit: 60 }, ids.length > 0);
  const err = query.error ?? books.error;
  const shown = books.data?.filter((b) => ids.includes(b.id)) ?? [];
  const missing = ids.length - shown.length;
  return (
    <div className="wrap page"><AccountNav /><h1 className="area-title">Favoritos</h1>
      {err ? <Failure error={err} retry={() => { query.refetch(); books.refetch(); }} /> : query.isPending || (ids.length > 0 && books.isPending) ? <BookSkeletons n={4} />
        : !ids.length ? <Empty title="Nenhum favorito ainda" action={{ to: '/livros', label: 'Explorar livros' }}>Toque no marcador de um livro para guardá-lo aqui.</Empty>
        : <>{shown.length > 0 && <div className="book-grid">{shown.map((b) => <BookEntry key={b.id} book={b} />)}</div>}{missing > 0 && !books.isFetching && <p className="quiet">{plural(missing, 'favorito está pausado ou saiu do ar', 'favoritos estão pausados ou saíram do ar')}.</p>}</>}
    </div>
  );
}
