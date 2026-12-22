import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { db } from '../lib/supabase';

export const Logo = () => (
  <span className="logo"><svg viewBox="0 0 28 34" width="25" height="30" aria-hidden="true"><path d="M2 3a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v31l-12-7-12 7z" fill="var(--coral)" /><path d="M9 20V8h5.5a3.7 3.7 0 0 1 0 7.4H9m5.4 0L18.6 20" fill="none" stroke="var(--navy)" strokeWidth="2.6" /></svg>ReLivro</span>
);

const ICONS = {
  inicio: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', livros: 'M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.500-1 3.500 15.500-3.500 1z', anunciar: 'M12 5v14M5 12h14',
  listas: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4', conta: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.6-4 3.800-6 8-6s7.400 2 8 6',
};
const Tab = ({ to, icon, children }: { to: string; icon: keyof typeof ICONS; children: string }) => (
  <NavLink to={to} end={to === '/'} className={({ isActive }) => `tab tab-${icon}${isActive ? ' active' : ''}`}><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={ICONS[icon]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>{children}</NavLink>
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
      <nav className="tabbar" aria-label="Atalhos">
        <Tab to="/" icon="inicio">Início</Tab><Tab to="/livros" icon="livros">Livros</Tab><Tab to="/anunciar" icon="anunciar">Anunciar</Tab><Tab to="/listas" icon="listas">Listas</Tab>
        {session ? <Tab to="/conta" icon="conta">Conta</Tab> : <Tab to="/entrar" icon="conta">Entrar</Tab>}
      </nav>
    </>
  );
}
