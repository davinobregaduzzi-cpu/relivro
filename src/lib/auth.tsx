import type { Session } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loading } from '../components/ui';
import { db } from './supabase';

interface AuthState { session: Session | null; ready: boolean; isAdmin: boolean; adminReady: boolean }
const Ctx = createContext<AuthState>(null!);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState<{ uid?: string; is: boolean }>({ is: false });
  const cache = useQueryClient();
  const last = useRef<string | undefined>(undefined);

  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((event, s) => {
      if (last.current && last.current !== s?.user.id) cache.clear(); // não vaza dados entre contas no mesmo aparelho
      else if (!last.current && s && event === 'SIGNED_IN') void cache.invalidateQueries(); // quem entra passa a ver o nome de quem anuncia
      last.current = s?.user.id;
      setSession(s);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, [cache]);

  const uid = session?.user.id;
  useEffect(() => {
    if (!uid) return;
    let live = true;
    db.from('admins').select('user_id').eq('user_id', uid).maybeSingle().then(({ data }) => { if (live) setAdmin({ uid, is: Boolean(data) }); });
    return () => { live = false; };
  }, [uid]);

  const known = admin.uid === uid;
  return <Ctx.Provider value={{ session, ready, isAdmin: Boolean(uid) && known && admin.is, adminReady: ready && (!uid || known) }}>{children}</Ctx.Provider>;
}

export const loginPath = (path: string) => `/entrar?volta=${encodeURIComponent(path)}`;

export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <Loading />;
  return session ? children : <Navigate to={loginPath(loc.pathname + loc.search)} replace />;
}
