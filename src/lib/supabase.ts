import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const isConfigured = Boolean(url && key && !url.includes('SEU-PROJETO'));

// Se o link de troca de senha cair na página inicial, leva para a tela certa antes de o login ser lido.
if (typeof location !== 'undefined' && location.pathname === '/' && /[#&]type=recovery(&|$)/.test(location.hash)) history.replaceState(null, '', `/nova-senha${location.hash}`);

export const db = createClient(isConfigured ? url! : 'http://localhost', isConfigured ? key! : 'sem-chave');

// O botão do Google só aparece depois que o provedor é ativado no Supabase.
export const googleEnabled = async (): Promise<boolean> => {
  const r = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key! } });
  return r.ok && Boolean((await r.json()).external?.google);
};

export const photoUrl = (path: string) => db.storage.from('fotos').getPublicUrl(path).data.publicUrl;
export const thumbPath = (path: string) => path.replace(/(\.\w+)$/, '-p$1');
export const thumbUrl = (path: string) => photoUrl(thumbPath(path));

const MESSAGES: [RegExp, string][] = [
  [/WHATSAPP_NECESSARIO/, 'Cadastre seu WhatsApp para os compradores falarem com você.'],
  [/LOGIN_NECESSARIO|JWT expired/, 'Sua sessão terminou. Entre de novo para continuar.'],
  [/CONTA_SUSPENSA/, 'Sua conta está suspensa. Fale com a equipe pela página de contato.'],
  [/ANUNCIO_INDISPONIVEL/, 'Este anúncio não está mais disponível.'],
  [/LIMITE_DIARIO/, 'Você atingiu o limite de hoje. Tente de novo amanhã.'],
  [/LIMITE_AVISOS/, 'Você chegou a 100 avisos. Cancele algum para pedir outro.'],
  [/LIMITE_MENSAGENS/, 'Muitas mensagens em pouco tempo. Tente de novo em uma hora.'],
  [/ISBN_INVALIDO(.*)/, 'ISBN inválido$1. Confira os números na contracapa.'],
  [/PRECO_INVALIDO/, 'Informe um preço, como 119,90.'],
  [/FOTOS_INVALIDAS/, 'Inclua de 1 a 6 fotos do livro.'],
  [/MOTIVO_NECESSARIO/, 'Escreva o motivo da remoção.'],
  [/NAO_SUSPENDE_ADMIN/, 'Administradores não podem ser suspensos.'],
  [/lista_publicada_exige_fonte/, 'Para publicar, informe o link oficial e a data da conferência.'],
  [/reports_listing_id_reporter_id_key/, 'Você já denunciou este anúncio. A equipe vai analisar.'],
  [/duplicate key/, 'Já existe um registro igual a este.'],
  [/row-level security|permission denied|SEM_PERMISSAO|SOMENTE_ADMIN/, 'Você não tem permissão para fazer isso.'],
  [/Invalid login credentials/i, 'E-mail ou senha incorretos.'],
  [/Email not confirmed/i, 'Confirme seu e-mail antes de entrar. O link está na sua caixa de entrada.'],
  [/already registered/i, 'Este e-mail já tem cadastro. Entre ou recupere a senha.'],
  [/different from the old/i, 'A nova senha precisa ser diferente da atual.'],
  [/Password should|weak/i, 'Senha fraca. Use pelo menos 8 caracteres.'],
  [/rate limit|security purposes/i, 'Muitas tentativas. Aguarde um minuto e tente de novo.'],
  [/provider is not enabled/i, 'O login com Google ainda não foi ativado. Use seu e-mail.'],
  [/exceeded the maximum|Payload too large/i, 'A foto é grande demais.'],
  [/fetch|network/i, 'Sem conexão com o servidor. Verifique sua internet e tente de novo.'],
];
export function errorText(e: unknown): string {
  const raw = e && typeof e === 'object' && 'message' in e ? String(e.message) : String(e);
  for (const [re, text] of MESSAGES) {
    const m = raw.match(re);
    if (m) return text.replace('$1', m[1] ?? '');
  }
  console.error(e);
  return 'Não foi possível concluir. Tente de novo em instantes.';
}
/** Desembrulha a resposta do Supabase, lançando o erro quando houver. */
export async function run<T>(q: PromiseLike<{ data: T | null; error: unknown }>): Promise<T> {
  const { data, error } = await q;
  if (error) throw error;
  return data as T;
}
