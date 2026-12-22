import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { BookEntry, BookSkeletons, Initial } from '../components/Books';
import { Empty, Failure, Loading, useMeta } from '../components/ui';
import { useSearch } from '../lib/api';
import { plural } from '../lib/format';
import { db } from '../lib/supabase';

export default function Seller() {
  const { id = '' } = useParams();
  const valid = /^[0-9a-f-]{36}$/.test(id);
  const q = useQuery({ queryKey: ['seller', id], enabled: valid, queryFn: async () => (await db.from('profiles').select('name, bio, neighborhood, created_at').eq('id', id).maybeSingle().throwOnError()).data });
  const ads = useSearch({ p_seller: id, p_limit: 60 }, valid);
  useMeta(q.data?.name ?? 'Vendedor');
  if (valid && q.isPending) return <Loading />;
  if (q.error) return <div className="wrap page"><Failure error={q.error} retry={() => q.refetch()} /></div>;
  if (!q.data) return <div className="wrap page"><Empty title="Vendedor não encontrado" action={{ to: '/livros', label: 'Explorar livros' }} /></div>;
  const s = q.data;
  return (
    <div className="wrap page">
      <header className="seller"><Initial name={s.name} /><div><h1>{s.name}</h1><p>{s.neighborhood && `${s.neighborhood}, Niterói. `}No ReLê desde {new Date(s.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}.</p>{s.bio && <p className="seller-bio">{s.bio}</p>}</div></header>
      {ads.isPending ? <BookSkeletons n={4} /> : ads.error ? <Failure error={ads.error} /> : ads.data.length ? <section><h2 className="h-small">{plural(Number(ads.data[0].total), 'livro à venda', 'livros à venda')}</h2><div className="book-grid">{ads.data.map((b) => <BookEntry key={b.id} book={b} />)}</div></section> : <Empty title="Nenhum livro à venda no momento" />}
    </div>
  );
}
