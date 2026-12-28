import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { arrival, claimArrival } from '../lib/invite';
import { useSignOut } from './AccountNav';
import { Logo } from './Brand';

const ICONS = {
  inicio: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', livros: 'M12 6.500C10 5 7 4.500 3.500 4.800v13.500C7 18 10 18.500 12 20c2-1.500 5-2 8.500-1.700V4.800C17 4.500 14 5 12 6.500zM12 6.500V20', anunciar: 'M12 5v14M5 12h14',
  listas: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4', conta: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.6-4 3.800-6 8-6s7.400 2 8 6',
  busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5', favoritos: 'M6 3h12v18l-6-5-6 5z',
};
const Icon = ({ name }: { name: keyof typeof ICONS }) => <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={ICONS[name]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>;
const Tab = ({ to, icon, children }: { to: string; icon: keyof typeof ICONS; children: string }) => (
  <NavLink to={to} end={to === '/'} className={({ isActive }) => `tab tab-${icon}${isActive ? ' active' : ''}`}><Icon name={icon} />{children}</NavLink>
);
const Out = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener">{children}</a>;

export function Layout() {
  const { session, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const signOut = useSignOut();
  const nav = useNavigate();
  // Link de convite: guarda o código e tira do endereço
  useEffect(() => { const rest = arrival.read(loc.search); if (rest !== null) nav(loc.pathname + rest + loc.hash, { replace: true, state: loc.state }); }, [loc.search]); // eslint-disable-line react-hooks/exhaustive-deps
  const user = session?.user;
  useEffect(() => { if (user) void claimArrival(user.created_at); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setOpen(false), [loc.pathname, loc.search]);
  useEffect(() => {
    if (!loc.hash) { window.scrollTo(0, 0); return; }
    // O que carrega acima da seção empurra o destino: acompanha por 3 s ou até a pessoa mexer na página
    const go = () => document.getElementById(loc.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    const ro = new ResizeObserver(go), acts = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const stop = () => { ro.disconnect(); clearTimeout(t); acts.forEach((n) => removeEventListener(n, stop)); };
    const t = setTimeout(stop, 3000);
    ro.observe(document.body); acts.forEach((n) => addEventListener(n, stop, { passive: true })); go();
    return stop;
  }, [loc.pathname, loc.hash, loc.hash && loc.key]);
  return (
    <>
      <a className="skip" href="#conteudo">Ir para o conteúdo</a>
      <header className="top">
        <div className="wrap top-in">
          <Link to="/" className="top-logo" aria-label="ReLê, página inicial"><Logo /></Link>
          <nav className="top-nav" aria-label="Principal">
            <NavLink to="/livros">Livros</NavLink><NavLink to="/listas">Listas escolares</NavLink>{isAdmin && <NavLink to="/admin">Administração</NavLink>}
          </nav>
          <div className="top-end">
            <Link className="icon-link" to="/livros" state={{ buscar: true }} aria-label="Ir para a busca de livros"><Icon name="busca" /></Link>
            {session && <NavLink className="icon-link only-wide" to="/favoritos" aria-label="Favoritos"><Icon name="favoritos" /></NavLink>}
            <NavLink className="top-account only-wide" to={session ? '/conta' : '/entrar'}>{session ? 'Minha conta' : 'Entrar'}</NavLink>
            <Link className="btn btn-small only-wide" to="/anunciar">Anunciar livro</Link>
            <button className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Fechar' : 'Menu'}</button>
          </div>
        </div>
        {/* No celular, os destinos principais ficam na barra de baixo; aqui entra só o que falta nela. */}
        <nav id="menu" className="menu" aria-label="Mais opções" hidden={!open}>
          {session ? <><Link to="/meus-anuncios">Meus anúncios</Link><Link to="/favoritos">Favoritos</Link><Link to="/avisos">Avisos</Link></> : <Link to="/entrar?modo=cadastrar">Criar conta</Link>}
          {isAdmin && <Link to="/admin">Administração</Link>}
          <Link to="/#como-funciona">Como funciona</Link><Link to="/contato">Contato</Link>
          {session && <button onClick={signOut}>Sair</button>}
        </nav>
      </header>
      <main id="conteudo" tabIndex={-1}><Outlet /></main>
      <footer className="foot">
        <div className="wrap foot-in">
          <div className="foot-brand"><Logo height={58} /><p>Livro bom não termina na primeira leitura.</p></div>
          <nav aria-label="Livros"><h2>Livros</h2><Link to="/livros">Explorar livros</Link><Link to="/listas">Listas escolares</Link><Link to="/anunciar">Anunciar livro</Link></nav>
          <nav aria-label="ReLê"><h2>ReLê</h2><Link to="/#como-funciona">Como funciona</Link><Link to="/contato">Contato</Link><Link to="/termos">Termos de uso</Link><Link to="/privacidade">Privacidade</Link></nav>
          <div className="foot-note"><p>O ReLê aproxima quem vende e quem compra em Niterói. Pagamento e retirada são combinados direto entre as pessoas. O site não representa nem é vinculado às escolas citadas.</p>
            <p>Fotos recortadas de <Out href="https://www.flickr.com/photos/chasblackman/6869969531">Chase Elliott Clark</Out>, <Out href="https://www.flickr.com/photos/saltygal/1289079855">Saltygal</Out> e <Out href="https://www.flickr.com/photos/paullyoung/324330957">Paull Young</Out>, licença <Out href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</Out>.</p></div>
        </div>
      </footer>
      <nav className="tabbar" aria-label="Atalhos">
        <Tab to="/" icon="inicio">Início</Tab><Tab to="/livros" icon="livros">Livros</Tab><Tab to="/anunciar" icon="anunciar">Anunciar</Tab><Tab to="/listas" icon="listas">Listas</Tab>
        {session ? <Tab to="/conta" icon="conta">Conta</Tab> : <Tab to="/entrar" icon="conta">Entrar</Tab>}
      </nav>
    </>
  );
}
