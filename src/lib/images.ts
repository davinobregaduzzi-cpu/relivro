import { db, thumbPath } from './supabase';

/** Reduz, converte e remove metadados (como a localização) antes do envio. */
async function resize(source: ImageBitmap, max: number, quality: number): Promise<Blob> {
  const k = Math.min(1, max / Math.max(source.width, source.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(source.width * k);
  canvas.height = Math.round(source.height * k);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const make = (type: string) => new Promise<Blob | null>((ok) => canvas.toBlob(ok, type, quality));
  const webp = await make('image/webp');
  const blob = webp?.type === 'image/webp' ? webp : await make('image/jpeg'); // Safari antigo não gera WebP
  if (!blob) throw new Error('FOTO_ILEGIVEL');
  return blob;
}

/** Capa vinda de uma base de livros, não fotografada por quem vende. A marca é o início fixo do nome
    do arquivo, porque o banco só aceita nomes no formato UUID. */
const CATALOG = 'ca9a0000';
export const isCatalog = (path: string) => path.split('/')[2]?.startsWith(`${CATALOG}-`) ?? false;

export async function uploadPhoto(file: File, userId: string, listingId: string, catalog = false): Promise<string> {
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { throw new PhotoError(`Não foi possível ler “${file.name}”. Use uma foto JPG, PNG ou WebP.`); }
  const [full, thumb] = await Promise.all([resize(bitmap, 1400, 0.8), resize(bitmap, 480, 0.75)]);
  bitmap.close();
  const path = `${userId}/${listingId}/${catalog ? CATALOG + crypto.randomUUID().slice(8) : crypto.randomUUID()}.${full.type === 'image/webp' ? 'webp' : 'jpg'}`;
  const opts = { contentType: full.type, cacheControl: '31536000' };
  const results = await Promise.all([
    db.storage.from('fotos').upload(path, full, opts),
    db.storage.from('fotos').upload(thumbPath(path), thumb, opts),
  ]);
  const failed = results.find((r) => r.error);
  if (failed) { await removePhotos([path]); throw failed.error; }
  return path;
}
export class PhotoError extends Error {}

export async function removePhotos(paths: string[]) {
  if (paths.length) {
    const { error } = await db.storage.from('fotos').remove(paths.flatMap((p) => [p, thumbPath(p)]));
    if (error) console.error('Fotos não apagadas do Storage', error);
  }
}
