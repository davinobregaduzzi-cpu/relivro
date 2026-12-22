import { api, withMeta, type Env } from '../_lib';

export const onRequestGet: PagesFunction<Env, 'slug'> = async (ctx) => {
  const rows = await api<{ name: string; neighborhood: string | null; lists: { school_year: number }[] }[]>(ctx.env, `schools?slug=eq.${encodeURIComponent(String(ctx.params.slug))}&select=name,neighborhood,lists:school_lists(school_year)&lists.is_published=is.true`);
  if (!rows) return withMeta(ctx, null, true);
  const s = rows[0];
  if (!s) return withMeta(ctx, null, false);
  const year = Math.max(0, ...s.lists.map((l) => l.school_year));
  return withMeta(ctx, {
    title: `${year ? `Lista de material ${year}` : 'Lista de material'}: ${s.name} | ReLivro`,
    description: `${year ? `Lista de livros e materiais de ${year}` : 'Situação da lista de materiais'} do ${s.name}${s.neighborhood ? `, ${s.neighborhood}` : ''}, Niterói, com os livros usados à venda no ReLivro.`,
  }, true);
};
