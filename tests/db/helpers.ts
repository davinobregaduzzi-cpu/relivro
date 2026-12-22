// Testes de integração: exigem um Supabase LOCAL (supabase start). Nunca aponte para produção.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const { SUPABASE_URL = 'http://127.0.0.1:54321', SUPABASE_ANON_KEY = '', SUPABASE_SERVICE_ROLE_KEY = '' } = process.env;
if (!/127\.0\.0\.1|localhost/.test(SUPABASE_URL)) throw new Error('Os testes criam e apagam dados. Use apenas um Supabase local.');
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
export const anon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, opts);
export const service = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, opts);

export interface User { id: string; email: string; db: SupabaseClient }
export async function newUser(name: string, whatsapp = '5521912345678'): Promise<User> {
  const email = `${crypto.randomUUID()}@teste.local`, password = 'senha-de-teste';
  const { data, error } = await service.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name } });
  if (error) throw error;
  const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { ...opts.auth, storageKey: email } });
  const s = await db.auth.signInWithPassword({ email, password });
  if (s.error) throw s.error;
  if (whatsapp) await db.from('profile_contacts').insert({ user_id: data.user.id, whatsapp }).throwOnError();
  return { id: data.user.id, email, db };
}
export async function newAdmin(): Promise<User> {
  const u = await newUser('Admin de teste', '');
  await service.from('admins').insert({ user_id: u.id }).throwOnError();
  return u;
}
export const base = { title: 'Livro de teste', author: '', publisher: '', isbn: '', edition: '', category: 'didatico', grade: '6-ano', school_id: '', condition: 'bom', price_cents: 3000, description: '', neighborhood: '' };
export async function newListing(u: User, data: Partial<typeof base> = {}) {
  const id = crypto.randomUUID();
  const { data: slug, error } = await u.db.rpc('save_listing', { p_id: id, p_data: { ...base, ...data }, p_photos: [`${u.id}/${id}/${crypto.randomUUID()}.webp`] });
  if (error) throw error;
  return { id, slug: slug as string };
}
