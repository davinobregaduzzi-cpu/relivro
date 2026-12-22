import { code, json, lookup } from '../../_isbn';

export const onRequestGet: PagesFunction = async ({ params }) => {
  const isbn = code(params.isbn);
  if (!isbn) return json({ erro: 'ISBN inválido' }, 400);
  const b = await lookup(isbn);
  if (b === 'falha') return json({ erro: 'As bases de livros não responderam' }, 503);
  if (!b) return json({ erro: 'Livro não encontrado' }, 404);
  return json({ title: b.title, author: b.author, publisher: b.publisher, subjects: b.subjects, cover: b.covers.length > 0 });
};
