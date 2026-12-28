import { useQuery } from '@tanstack/react-query';
import { useAuth } from './auth';
import { db, run } from './supabase';

export interface Invite { code: string; joined: number; show: boolean }
export const useInvite = () => {
  const uid = useAuth().session?.user.id;
  return useQuery({ queryKey: ['invite', uid], enabled: Boolean(uid), queryFn: () => run<Invite>(db.rpc('my_invite')) });
};
/** Depois de publicar: true se a tela de convite ainda não apareceu hoje. Nunca atrapalha a publicação. */
export async function shouldInvite(): Promise<boolean> {
  try { return (await run<Invite>(db.rpc('my_invite', { p_prompt: true }))).show; } catch { return false; }
}

const PARAM = 'convite', KEY = 'convite', DAYS = 30;
export const withInvite = (path: string, code: string) => `${location.origin}${path}${path.includes('?') ? '&' : '?'}${PARAM}=${code}`;

/** Código do link por onde a pessoa chegou. Fica no aparelho por 30 dias ou até a conta ser criada. */
export const arrival = {
  /** Guarda o código e devolve o endereço sem ele. null se não havia código. */
  read(search: string): string | null {
    const p = new URLSearchParams(search), code = p.get(PARAM);
    if (code === null) return null;
    try { if (/^[a-z0-9]{10}$/.test(code)) localStorage.setItem(KEY, `${code} ${Date.now()}`); } catch { /* sem armazenamento, o convite não é contado */ }
    p.delete(PARAM);
    return p.size ? `?${p}` : '';
  },
  get(): { code: string; at: number } | null {
    try {
      const [code, at] = (localStorage.getItem(KEY) ?? '').split(' ');
      return code && Date.now() - Number(at) < DAYS * 864e5 ? { code, at: Number(at) } : null;
    } catch { return null; }
  },
  clear() { try { localStorage.removeItem(KEY); } catch { /* nada a limpar */ } },
};

/** Cadastro com Google não leva o código junto: conta aqui, só se a conta nasceu depois da visita pelo link. */
export async function claimArrival(createdAt: string) {
  const a = arrival.get();
  if (!a) return;
  if (new Date(createdAt).getTime() + 3e5 < a.at) return arrival.clear(); // já tinha conta
  const { error } = await db.rpc('claim_invite', { p_code: a.code });
  if (!error) arrival.clear();
}

const daEscola = (name: string) => (/^(escola|creche|unidade|casa|associação|fundação)\b/i.test(name) ? `da ${name}` : `do ${name}`);
export const inviteText = (link: string, school?: string) =>
  `Oi! Acabei de anunciar um livro ${school ? daEscola(school) : 'da escola'} no ReLê, um site de livro usado aqui de Niterói. Se você tiver algum parado em casa, anuncia lá também, é de graça: ${link}`;
