import { api, withMeta, type Env } from '../_lib';

interface Row { title: string; author: string | null; isbn: string | null; price_cents: number; status: string; listing_photos: { path: string }[] }
export const onRequestGet: PagesFunction<Env, 'slug'> = async (ctx) => {
  const rows = await api<Row[]>(ctx.env, `listings?slug=eq.${encodeURIComponent(String(ctx.params.slug))}&select=title,author,isbn,price_cents,status,listing_photos(path)&listing_photos.order=position&listing_photos.limit=1`);
  if (!rows) return withMeta(ctx, null, true); // banco fora do ar: entrega o app, que mostra o erro
  const b = rows[0];
  if (!b) return withMeta(ctx, null, false);
  const price = b.price_cents ? `R$ ${(b.price_cents / 100).toFixed(2).replace('.', ',')}` : 'Doação';
  const image = b.listing_photos[0] && `${ctx.env.VITE_SUPABASE_URL}/storage/v1/object/public/fotos/${b.listing_photos[0].path}`;
  return withMeta(ctx, {
    title: `${b.title}, ${price} | ReLivro`,
    description: `${b.status === 'vendido' ? 'Vendido. ' : ''}${b.title}${b.author ? `, de ${b.author}` : ''}. Livro usado em Niterói.`,
    image,
    jsonLd: { '@context': 'https://schema.org', '@type': 'Product', name: b.title, image, gtin13: b.isbn ?? undefined, category: 'Livro escolar usado',
      offers: { '@type': 'Offer', price: (b.price_cents / 100).toFixed(2), priceCurrency: 'BRL', itemCondition: 'https://schema.org/UsedCondition', availability: `https://schema.org/${b.status === 'vendido' ? 'SoldOut' : 'InStock'}` } },
  }, true);
};
