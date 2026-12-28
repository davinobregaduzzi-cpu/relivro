import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import casa from '../assets/casa.webp';
import estante from '../assets/estante.webp';
import { BookEntry, BookSkeletons, SlotCard } from '../components/Books';
import { SchoolPicker } from '../components/SchoolPicker';
import { Failure, useMeta } from '../components/ui';
import { listState, useSchools, useSearch, useSettings } from '../lib/api';
import { GRADES, STAGES, gradesOf, type Stage } from '../lib/constants';
import { plural } from '../lib/format';

export default function Home() {
  useMeta('ReLê', 'Compre e venda livros escolares usados em Niterói e veja quais livros da lista da sua escola já estão anunciados.');
  const nav = useNavigate();
  const [q, setQ] = useState(''), [grade, setGrade] = useState('');
  const recent = useSearch({ p_limit: 8 });
  const schools = useSchools();
  const target = useSettings().data?.target_school_year;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (grade) p.set('serie', grade);
    nav(`/livros${p.size ? `?${p}` : ''}`);
  };
  const withList = target && schools.data ? schools.data.map((s) => ({ s, ...listState(s, s.lists, target) })).filter((r) => r.state === 'atual' || r.state === 'anterior') : [];
  const books = recent.data ?? [];

  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <h1>Livro bom a gente relê.</h1>
            <p>Compre e venda livros escolares usados em Niterói, de família para família.</p>
          </div>
          <div className="hero-pick"><h2>Escolha a escola e a série</h2><SchoolPicker /></div>
          <form role="search" className="search search-hero" onSubmit={submit}>
            <label htmlFor="busca" className="sr">Buscar por título, autor, editora ou ISBN</label>
            <input id="busca" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Título, autor ou ISBN" />
            <select aria-label="Ano escolar" value={grade} onChange={(e) => setGrade(e.target.value)}><option value="">Todas as séries</option>{GRADES.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select>
            <button className="btn">Buscar</button>
          </form>
          <img className="hero-photo tent" src={estante} width={960} height={1037} alt="Pessoa de costas escolhe um livro diante de uma estante cheia" fetchPriority="high" />
        </div>
      </section>

      <section className="wrap section recent">
        <div className="section-head"><h2>{books.length || recent.isPending ? 'Acabaram de chegar' : 'A estante está abrindo'}</h2>{books.length > 0 && <Link to="/livros">Ver todos</Link>}</div>
        {recent.isPending ? <BookSkeletons n={4} /> : recent.error ? <Failure error={recent.error} retry={() => recent.refetch()} />
          : books.length ? <div className="book-grid">{books.map((b, i) => <BookEntry key={b.id} book={b} eager={i < 4} />)}{books.length % 4 > 0 && <SlotCard>Seu livro cabe aqui</SlotCard>}</div>
          : <div className="opening"><p>Ainda não há livros à venda. Separe os que sobraram do ano passado e publique o primeiro anúncio.</p><SlotCard>Anunciar o primeiro livro</SlotCard><span className="slot-ghost" /><span className="slot-ghost" /></div>}
      </section>

      <section className="by-grade">
        <div className="wrap">
          <h2>Vá direto à série</h2>
          <ul>{(Object.keys(STAGES) as Stage[]).map((s) => (
            <li key={s}><Link className="stage" to={`/livros?${gradesOf(s).map((g) => `serie=${g.id}`).join('&')}`}>{STAGES[s]}</Link>
              <span>{gradesOf(s).map((g) => <Link key={g.id} to={`/livros?serie=${g.id}`}>{g.short}</Link>)}</span></li>))}</ul>
        </div>
      </section>

      <section className="lists-band">
        <div className="wrap lists-in">
          <div>
            <h2>A lista da escola, com os livros à venda ao lado</h2>
            <p>Escolha a escola e a série. O ReLê compara cada livro pedido com os anúncios abertos e mostra preço, estado e vendedor.</p>
            <Link className="btn btn-light" to="/listas">Ver as listas</Link>
          </div>
          {withList.length > 0 && <div className="lists-now"><h3>Escolas com lista publicada</h3>
            <ul>{withList.slice(0, 6).map(({ s, year }) => <li key={s.id}><Link to={`/listas/${s.slug}`}>{s.name}</Link><span>lista de {year}</span></li>)}</ul>
            <Link to="/listas">Ver {plural(schools.data!.length, 'escola', 'escolas')}</Link></div>}
        </div>
      </section>

      <section className="wrap section how" id="como-funciona">
        <h2>Do seu armário para a mochila de outra pessoa</h2>
        <ol>
          <li><h3>Encontre ou anuncie</h3><p>Busque pelo ISBN ou pela lista da escola. Para vender, tire fotos do livro e escolha o preço.</p></li>
          <li><h3>Converse no WhatsApp</h3><p>Entre na sua conta para falar com quem vende. Confirme a edição e peça mais fotos se precisar.</p></li>
          <li><h3>Combinem a retirada</h3><p>Vocês acertam pagamento e local. Prefira lugares movimentados e pague só depois de ver o livro.</p></li>
        </ol>
      </section>

      <section className="wrap sell">
        <img src={casa} width={1024} height={819} alt="Estante de casa com livros de várias cores" loading="lazy" />
        <div className="sell-card"><h2>Tem livro do ano passado parado em casa?</h2><p>Anunciar é grátis e o ReLê não cobra comissão.</p><Link className="btn" to="/anunciar">Anunciar livro</Link><p className="sell-many"><Link to="/anunciar-varios">Vender vários de uma vez</Link></p></div>
      </section>
    </>
  );
}
