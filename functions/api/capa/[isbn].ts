import { byIsbn, code, cover, json, lookup } from '../../_isbn';

export const onRequestGet: PagesFunction = async ({ params }) => {
  const isbn = code(params.isbn);
  if (!isbn) return json({ erro: 'ISBN inválido' }, 400);
  const b = await lookup(isbn);
  return (await cover(b && b !== 'falha' ? b.covers : byIsbn(isbn))) || json({ erro: 'Capa não encontrada' }, 404);
};
