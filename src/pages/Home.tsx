import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookEntry, BookSkeletons } from '../components/Books';
import { SchoolPicker } from '../components/SchoolPicker';
import { Shelf } from '../components/Shelf';
import { Failure, useMeta } from '../components/ui';
import { listState, useSchools, useSearch, useSettings } from '../lib/api';
import { plural } from '../lib/format';

export default function Home() {
  useMeta('ReLivro', 'Compre e venda livros escolares usados em Niterói e veja quais livros da lista da sua escola já estão anunciados.');
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const recent = useSearch({ p_limit: 7 });
  const schools = useSchools();
  const target = useSettings().data?.target_school_year;
  const submit = (e: FormEvent) => { e.preventDefault(); nav(q.trim() ? `/livros?q=${encodeURIComponent(q.trim())}` : '/livros'); };
  const withList = target && schools.data ? schools.data.filter((s) => ['atual', 'anterior'].includes(listState(s, s.lists, target).state)).length : 0;

  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <h1>Livro bom não termina na primeira leitura.</h1>
          <div className="hero-side">
            <p>Livros escolares usados, de família para família, em Niterói.</p>
            <form role="search" className="search" onSubmit={submit}>
              <label htmlFor="busca" className="sr">Buscar por título, autor, editora ou ISBN</label>
              <input id="busca" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Título, autor, editora ou ISBN" />
              <button className="btn btn-coral">Buscar</button>
            </form>
          </div>
        </div>
        <div className="wrap shelf-scroll"><Shelf /></div>
      </section>

      <section className="wrap section">
        <div className="section-head"><h2>Recém-chegados à estante</h2><Link to="/livros">Ver todos os livros</Link></div>
        {recent.isPending ? <BookSkeletons n={4} /> : recent.error ? <Failure error={recent.error} retry={() => recent.refetch()} />
          : recent.data.length ? <div className="book-grid book-grid-lead">{recent.data.map((b, i) => <BookEntry key={b.id} book={b} eager={i < 3} />)}</div>
          : <div className="first-book"><p>A estante ainda está vazia. O primeiro livro pode ser o seu.</p><Link className="btn" to="/anunciar">Anunciar livro</Link></div>}
      </section>

      <section className="lists-band">
        <div className="wrap lists-in">
          <div>
            <h2>A lista da escola, já com os livros à venda ao lado</h2>
            <p>Escolha a escola e a série. O ReLivro compara cada livro pedido com os anúncios abertos e mostra preço, estado e vendedor.</p>
            {schools.data && schools.data.length > 0 && <p className="quiet">{plural(schools.data.length, 'escola cadastrada', 'escolas cadastradas')}, {withList} com lista publicada no ReLivro. Toda lista traz o link da fonte oficial.</p>}
          </div>
          <div className="paper"><SchoolPicker /><Link to="/listas">Ver todas as escolas</Link></div>
        </div>
      </section>

      <section className="wrap section how" id="como-funciona">
        <h2>Como funciona</h2>
        <ol>
          <li><h3>Encontre ou anuncie</h3><p>Busque pelo ISBN ou pela lista da escola. Para vender, tire fotos do livro e escolha o preço.</p></li>
          <li><h3>Converse no WhatsApp</h3><p>Entre na sua conta para falar com quem vende. Confirme a edição e peça mais fotos se precisar.</p></li>
          <li><h3>Combinem a entrega</h3><p>Vocês acertam pagamento e local. Prefira lugares movimentados e pague só depois de ver o livro.</p></li>
        </ol>
      </section>

      <section className="wrap"><div className="sell">
        <h2>Tem livro do ano passado parado em casa?</h2>
        <div><p>Alguém em Niterói está procurando por ele agora. Anunciar é grátis e o ReLivro não cobra comissão.</p><Link className="btn btn-coral" to="/anunciar">Anunciar livro</Link></div>
      </div></section>
    </>
  );
}
