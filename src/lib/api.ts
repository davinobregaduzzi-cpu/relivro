import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './auth';
import { db, run } from './supabase';
import type { ListItem, Listing, ListingCard, Match, School, SchoolList } from './types';

export interface Search {
  p_query?: string; p_min?: number; p_max?: number; p_school?: string; p_grades?: string[]; p_categories?: string[];
  p_conditions?: string[]; p_seller?: string; p_ids?: string[]; p_sort?: string; p_limit?: number; p_offset?: number;
}
export const useSearch = (s: Search, enabled = true) =>
  useQuery({ queryKey: ['search', s], enabled, placeholderData: keepPreviousData, queryFn: () => run(db.rpc('search_listings', s)) as Promise<ListingCard[]> });

const LISTING = '*, listing_photos(path, position), profiles!listings_seller_id_fkey(id, name, neighborhood, created_at), schools(slug, name)';
export const useListing = (slug: string) => useQuery({
  queryKey: ['listing', slug],
  queryFn: async () => (await db.from('listings').select(LISTING).eq('slug', slug).order('position', { referencedTable: 'listing_photos' }).maybeSingle().throwOnError()).data as Listing | null,
});
export const useMyListings = () => {
  const uid = useAuth().session?.user.id;
  return useQuery({
    queryKey: ['mine', uid], enabled: Boolean(uid),
    queryFn: () => run(db.from('listings').select('*, listing_photos(path, position)').eq('seller_id', uid!).order('created_at', { ascending: false })) as Promise<Listing[]>,
  });
};

export const useSettings = () => useQuery({
  queryKey: ['settings'], staleTime: 6e5,
  queryFn: () => run(db.from('app_settings').select('target_school_year, contact_email, alert_email').single()) as Promise<{ target_school_year: number; contact_email: string | null; alert_email: boolean }>,
});
export type SchoolWithLists = School & { lists: Pick<SchoolList, 'school_year' | 'grade'>[] };
export const useSchools = () => useQuery({
  queryKey: ['schools'], staleTime: 3e5,
  queryFn: () => run(db.from('schools').select('*, lists:school_lists(school_year, grade)').eq('is_active', true).eq('lists.is_published', true).order('name')) as Promise<SchoolWithLists[]>,
});
export const useSchool = (slug: string) => useQuery({
  queryKey: ['school', slug],
  queryFn: async () => {
    const { data } = await db.from('schools').select('*, lists:school_lists(*)').eq('slug', slug).eq('lists.is_published', true).maybeSingle().throwOnError();
    return data as unknown as (School & { lists: SchoolList[] }) | null;
  },
});
export const useListItems = (listId?: string) => useQuery({
  queryKey: ['items', listId], enabled: Boolean(listId),
  queryFn: () => run(db.from('list_items').select('*').eq('list_id', listId!).order('position')) as Promise<ListItem[]>,
});
export const useMatches = (listId?: string) => useQuery({
  queryKey: ['matches', listId], enabled: Boolean(listId),
  queryFn: () => run(db.rpc('match_school_list', { p_list: listId })) as Promise<Match[]>,
});

export function useFavorites() {
  const uid = useAuth().session?.user.id;
  const cache = useQueryClient();
  const key = ['favorites', uid];
  const list = useQuery({
    queryKey: key, enabled: Boolean(uid),
    queryFn: async () => ((await run(db.from('favorites').select('listing_id').order('created_at', { ascending: false }))) as { listing_id: string }[]).map((f) => f.listing_id),
  });
  const toggle = useMutation({
    mutationFn: async ({ id, on }: { id: string; on: boolean }) => {
      const q = on ? db.from('favorites').upsert({ listing_id: id }, { ignoreDuplicates: true, onConflict: 'user_id,listing_id' }) : db.from('favorites').delete().eq('listing_id', id);
      await q.throwOnError();
    },
    onMutate: ({ id, on }) => {
      const before = cache.getQueryData<string[]>(key);
      cache.setQueryData<string[]>(key, (l = []) => (on ? [id, ...l.filter((x) => x !== id)] : l.filter((x) => x !== id)));
      return { before };
    },
    onError: (_e, _v, c) => cache.setQueryData(key, c?.before),
    onSettled: () => cache.invalidateQueries({ queryKey: key }),
  });
  return { ids: list.data ?? [], query: list, toggle };
}

export interface Alert { id: string; isbn: string; title: string; by_email: boolean; hits: { created_at: string; seen_at: string | null; listings: { slug: string; price_cents: number; status: string } | null }[] }
export const useAlerts = () => {
  const uid = useAuth().session?.user.id;
  return useQuery({
    queryKey: ['alerts', uid], enabled: Boolean(uid),
    queryFn: () => run(db.from('book_alerts').select('id, isbn, title, by_email, hits:alert_hits(created_at, seen_at, listings(slug, price_cents, status))').order('consented_at', { ascending: false })) as unknown as Promise<Alert[]>,
  });
};
/** Pede o envio dos e-mails de aviso que estão na fila. Quem publica não espera por isso. */
export const sendAlerts = () => { void db.functions.invoke('avisos').catch(() => {}); };

export interface NewPriceRow { isbn: string; price_cents: number; store: string; url: string; checked_on: string }
export const useNewPrices = (isbns: (string | null)[]) => {
  const list = [...new Set(isbns.filter((i): i is string => Boolean(i)))].sort();
  return useQuery({
    queryKey: ['new-prices', list], enabled: list.length > 0, staleTime: 6e5,
    queryFn: async () => new Map((await run(db.from('new_prices').select('*').in('isbn', list)) as NewPriceRow[]).map((p) => [p.isbn, p])),
  });
};

export type ListState = 'atual' | 'anterior' | 'nao_encontrada' | 'solicitar';
export function listState(s: Pick<School, 'list_status'>, lists: { school_year: number }[], target: number): { state: ListState; year?: number } {
  const year = Math.max(0, ...lists.map((l) => l.school_year));
  if (year >= target) return { state: 'atual', year };
  if (year) return { state: 'anterior', year };
  return { state: s.list_status };
}
const seen = new Set<string>();
/** Contador agregado e anônimo; no máximo um por item a cada visita. */
export function track(event: 'ver_anuncio' | 'ver_lista' | 'busca' | 'whatsapp_vendedor' | 'whatsapp_convite', key: string) {
  if (seen.has(event + key)) return;
  seen.add(event + key);
  void db.rpc('track', { p_event: event }).then(() => {});
}
