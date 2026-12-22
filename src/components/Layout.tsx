import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { db } from '../lib/supabase';

export const Logo = () => (
  <span className="logo"><svg viewBox="0 0 28 34" width="25" height="30" aria-hidden="true"><path d="M2 3a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v31l-12-7-12 7z" fill="var(--coral)" /><path d="M9 20V8h5.5a3.7 3.7 0 0 1 0 7.4H9m5.4 0L18.6 20" fill="none" stroke="var(--navy)" strokeWidth="2.6" /></svg>ReLivro</span>
);

export function Layout() {
  const { session, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();
  useEffect(() => setOpen(false), [loc.pathname, loc.search]);
  useEffect(() => { if (!loc.hash) window.scrollTo(0, 0); }, [loc.pathname, loc.hash]);
  const signOut = async () => { await db.auth.signOut({ scope: 'local' }); nav('/'); };
  return (
    <>
      <a className="skip" href="#conteudo">Ir para o conteúdo</a>
      <header className="top">
        <div className="wrap top-in">
          <Link to="/" aria-label="ReLivro, página inicial"><Logo /></Link>
          <button className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Fechar' : 'Menu'}</button>
          <nav id="menu" className={open ? 'menu menu-open' : 'menu'} aria-label="Principal">
            <NavLink to="/livros">Explorar livros</NavLink>
            <NavLink to="/listas">Listas escolares</NavLink>
            {session && <><NavLink to="/favoritos">Favoritos</NavLink><NavLink to="/meus-anuncios">Meus anúncios</NavLink><NavLink to="/conta">Minha conta</NavLink></>}
            {isAdmin && <NavLink to="/admin">Administração</NavLink>}
            {session ? <button className="linkish" onClick={signOut}>Sair</button> : <NavLink to="/entrar">Entrar</NavLink>}
            <Link className="btn btn-small" to="/anunciar">Anunciar livro</Link>
          </nav>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}><Outlet /></main>
      <footer className="foot">
        <div className="wrap foot-in">
          <div><Logo /><p className="foot-line">Livro bom não termina na primeira leitura.</p></div>
          <nav aria-label="Livros"><h2>Livros</h2><Link to="/livros">Explorar livros</Link><Link to="/listas">Listas escolares</Link><Link to="/anunciar">Anunciar livro</Link><Link to="/favoritos">Favoritos</Link></nav>
          <nav aria-label="ReLivro"><h2>ReLivro</h2><Link to="/#como-funciona">Como funciona</Link><Link to="/contato">Contato</Link><Link to="/termos">Termos de uso</Link><Link to="/privacidade">Privacidade</Link></nav>
          <p className="foot-note">O ReLivro aproxima quem vende e quem compra em Niterói. Pagamento e entrega são combinados direto entre as pessoas. O site não representa nem é vinculado às escolas citadas.</p>
        </div>
      </footer>
    </>
  );
}
