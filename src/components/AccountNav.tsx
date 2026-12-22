import { NavLink, useNavigate } from 'react-router-dom';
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
  return (
    <nav className="account-nav" aria-label="Sua conta">
      <NavLink to="/conta">Perfil</NavLink><NavLink to="/meus-anuncios">Meus anúncios</NavLink><NavLink to="/favoritos">Favoritos</NavLink>
      {isAdmin && <NavLink to="/admin">Administração</NavLink>}
      <button onClick={signOut}>Sair</button>
    </nav>
  );
}
