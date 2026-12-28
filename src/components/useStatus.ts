import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { sendAlerts, useSettings } from '../lib/api';
import { db, errorText } from '../lib/supabase';
import type { Listing } from '../lib/types';
import { useFeedback } from './ui';

/** Mudanças de situação do anúncio, usadas em Meus anúncios e na página do livro. */
export function useStatus() {
  const cache = useQueryClient(), mail = useSettings().data?.alert_email;
  const { toast, confirm } = useFeedback();
  const [busy, setBusy] = useState('');
  const act = async (id: string, fn: () => Promise<void>, ok: string) => {
    setBusy(id);
    try { await fn(); await cache.invalidateQueries(); toast(ok); } catch (e) { toast(errorText(e), true); } finally { setBusy(''); }
  };
  const status = (l: Pick<Listing, 'id'>, s: Listing['status'], ok: string) => act(l.id, async () => {
    const { data } = await db.from('listings').update({ status: s }).eq('id', l.id).select('id').throwOnError();
    if (!data?.length) throw new Error('SEM_PERMISSAO');
    if (s === 'ativo' && mail) sendAlerts();
  }, ok);
  const sell = async (l: Pick<Listing, 'id' | 'title'>) => { if (await confirm({ title: 'Marcar como vendido?', body: `“${l.title}” sai da busca e das listas. Você pode reativar depois se a venda não acontecer.`, action: 'Marcar como vendido' })) await status(l, 'vendido', 'Livro marcado como vendido.'); };
  const reopen = (l: Pick<Listing, 'id'>) => status(l, 'ativo', 'Anúncio reativado.');
  return { busy, act, status, sell, reopen };
}
