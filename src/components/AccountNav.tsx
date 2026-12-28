import { NavLink, useNavigate } from 'react-router-dom';
import { useAlerts } from '../lib/api';
import { useAuth } from '../lib/auth';
import { db } from '../lib/supabase';

export function useSignOut() {
  const nav = useNavigate();
  return async () => { await db.auth.signOut({ scope: 'local' }); nav('/'); };
}

/** Navegação da área pessoal: perfil, anúncios e favoritos ficam a um toque um do outro. */
export function AccountNav() {
  const { isAdmin } = useAuth();
  const signOut = useSignOut();
  const news = useAlerts().data?.reduce((n, a) => n + a.hits.filter((h) => !h.seen_at && h.listings?.status === 'ativo').length, 0) ?? 0;
  return (
    <nav className="account-nav" aria-label="Sua conta">
      <NavLink to="/conta">Perfil</NavLink><NavLink to="/meus-anuncios">Meus anúncios</NavLink><NavLink to="/favoritos">Favoritos</NavLink><NavLink to="/avisos">Avisos{news > 0 && ` (${news})`}</NavLink>
      {isAdmin && <NavLink to="/admin">Administração</NavLink>}
      <button onClick={signOut}>Sair</button>
    </nav>
  );
}
