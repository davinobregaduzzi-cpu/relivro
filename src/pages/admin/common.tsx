import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Dialog, Field, useFeedback } from '../../components/ui';
import { removePhotos } from '../../lib/images';
import { db, errorText, run } from '../../lib/supabase';

/** Executa uma ação, atualiza as telas e avisa o resultado. */
export function useAct() {
  const cache = useQueryClient();
  const { toast } = useFeedback();
  const [busy, setBusy] = useState(false);
  const act = async (fn: () => PromiseLike<unknown>, ok: string) => {
    setBusy(true);
    try { await fn(); await cache.invalidateQueries(); toast(ok); return true; } catch (e) { toast(errorText(e), true); return false; } finally { setBusy(false); }
  };
  return { act, busy };
}

export function RemoveListing({ target, onClose }: { target?: { id: string; title: string }; onClose(): void }) {
  const { act, busy } = useAct();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const reason = String(new FormData(e.currentTarget).get('reason'));
    const ok = await act(async () => { await removePhotos(await run<string[]>(db.rpc('admin_remove_listing', { p_listing: target!.id, p_reason: reason }))); }, 'Anúncio removido.');
    if (ok) onClose();
  };
  return (
    <Dialog open={Boolean(target)} onClose={onClose} title="Remover anúncio?">
      <form onSubmit={submit}>
        <p>“{target?.title}” sai do ar e as fotos são apagadas. Isso não pode ser desfeito.</p>
        <Field label="Motivo" hint="O vendedor verá este texto">{(p) => <textarea {...p} name="reason" rows={3} required minLength={3} maxLength={300} />}</Field>
        <div className="row-end"><button type="button" className="btn btn-line" onClick={onClose}>Cancelar</button><button className="btn btn-danger" disabled={busy}>Remover anúncio</button></div>
      </form>
    </Dialog>
  );
}
