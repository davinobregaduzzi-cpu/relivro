export type Stage = 'infantil' | 'fundamental-1' | 'fundamental-2' | 'medio';

export const STAGES: Record<Stage, string> = {
  infantil: 'Educação Infantil',
  'fundamental-1': 'Fundamental I',
  'fundamental-2': 'Fundamental II',
  medio: 'Ensino Médio',
};

export const GRADES: { id: string; label: string; short: string; stage: Stage }[] = [
  { id: 'infantil-1', label: 'Infantil 1', short: 'Infantil 1', stage: 'infantil' },
  { id: 'infantil-2', label: 'Infantil 2', short: 'Infantil 2', stage: 'infantil' },
  { id: 'infantil-3', label: 'Infantil 3', short: 'Infantil 3', stage: 'infantil' },
  { id: 'infantil-4', label: 'Infantil 4 (Pré I)', short: 'Infantil 4', stage: 'infantil' },
  { id: 'infantil-5', label: 'Infantil 5 (Pré II)', short: 'Infantil 5', stage: 'infantil' },
  ...[1, 2, 3, 4, 5].map((n) => ({ id: `${n}-ano`, label: `${n}º ano`, short: `${n}º ano`, stage: 'fundamental-1' as const })),
  ...[6, 7, 8, 9].map((n) => ({ id: `${n}-ano`, label: `${n}º ano`, short: `${n}º ano`, stage: 'fundamental-2' as const })),
  ...[1, 2, 3].map((n) => ({ id: `${n}-serie`, label: `${n}ª série do Médio`, short: `${n}ª série`, stage: 'medio' as const })),
];
export const gradeLabel = (id?: string | null) => GRADES.find((g) => g.id === id)?.label ?? '';
export const gradesOf = (s: Stage) => GRADES.filter((g) => g.stage === s);

export const CATEGORIES: Record<string, string> = {
  didatico: 'Didático',
  literatura: 'Literatura e paradidático',
  idiomas: 'Idiomas',
  referencia: 'Dicionário e atlas',
  vestibular: 'Vestibular e Enem',
  outros: 'Outros',
};
export const CONDITIONS: Record<string, { label: string; hint: string }> = {
  novo: { label: 'Novo', hint: 'Nunca usado, sem nome nem marcas' },
  otimo: { label: 'Ótimo', hint: 'Usado com cuidado, sem anotações' },
  bom: { label: 'Bom', hint: 'Poucas anotações ou desgaste leve' },
  usado: { label: 'Bem usado', hint: 'Anotações, exercícios feitos ou capa gasta' },
};
export const NETWORKS: Record<string, string> = {
  municipal: 'Municipal', estadual: 'Estadual', federal: 'Federal', particular: 'Particular',
};
export const REPORT_REASONS: Record<string, string> = {
  improprio: 'Conteúdo impróprio ou ofensivo',
  falso: 'Anúncio falso ou golpe',
  copia_ilegal: 'Cópia ilegal (xerox ou PDF)',
  preco_enganoso: 'Preço enganoso',
  vendido: 'Livro já foi vendido',
  outro: 'Outro motivo',
};
export const NEIGHBORHOODS = ['Badu','Baldeador','Barreto','Boa Viagem','Cafubá','Camboinhas','Cantagalo','Caramujo','Centro','Charitas','Cubango','Engenho do Mato','Engenhoca','Fátima','Fonseca','Gragoatá','Icaraí','Ilha da Conceição','Ingá','Itacoatiara','Itaipu','Ititioca','Jacaré','Jardim Imbuí','Jurujuba','Largo da Batalha','Maceió','Maravista','Maria Paula','Morro do Estado','Muriqui','Pé Pequeno','Piratininga','Ponta da Areia','Rio do Ouro','Santa Bárbara','Santa Rosa','Santana','Santo Antônio','São Domingos','São Francisco','São Lourenço','Sapê','Serra Grande','Tenente Jardim','Várzea das Moças','Viçoso Jardim','Viradouro','Vila Progresso','Vital Brazil'];
