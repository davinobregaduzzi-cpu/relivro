/** Abre o WhatsApp com a mensagem pronta; a pessoa escolhe o grupo, o contato ou o status. */
export const ShareWhats = ({ text, path, label, small }: { text: string; path: string; label: string; small?: boolean }) =>
  <a className={`btn btn-line${small ? ' btn-small' : ''}`} href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${location.origin}${path}`)}`} target="_blank" rel="noopener">{label}</a>;

export const saleText = (b: { title: string; price_cents: number }, price: string) =>
  b.price_cents ? `Estou vendendo o livro “${b.title}” por ${price}. As fotos e o estado do livro estão no ReLê:` : `Estou doando o livro “${b.title}”. As fotos e o estado do livro estão no ReLê:`;
