export interface ListingCard {
  id: string; slug: string; title: string; author: string | null; publisher: string | null; edition: string | null;
  grade: string | null; category: string; condition: string; price_cents: number; status: string;
  neighborhood: string | null; created_at: string; photo: string | null; seller_id: string; seller_name: string | null; total: number; similar?: boolean;
}
export interface Listing {
  id: string; slug: string; seller_id: string; title: string; author: string | null; publisher: string | null; isbn: string | null;
  edition: string | null; category: string; grade: string | null; school_id: string | null; condition: string; price_cents: number;
  description: string | null; neighborhood: string | null; status: 'ativo' | 'pausado' | 'vendido' | 'removido'; removal_reason: string | null;
  sold_at: string | null; created_at: string; updated_at: string;
  listing_photos: { path: string; position: number }[];
  profiles?: { id: string; name: string; neighborhood: string | null; created_at: string } | null;
  schools?: { slug: string; name: string } | null;
}
export interface School {
  id: string; slug: string; name: string; network: string; address: string | null; neighborhood: string | null; phone: string | null;
  website: string | null; grades: string[]; stages: string[]; list_status: 'nao_encontrada' | 'solicitar'; list_status_note: string | null;
  list_page_url: string | null; data_source_url: string | null; verified_at: string | null; is_active: boolean; updated_at: string;
}
export interface SchoolList {
  id: string; school_id: string; school_year: number; grade: string; grade_label: string | null; variant: string; source_url: string | null;
  transcription: 'completa' | 'parcial' | 'link'; notes: string | null; is_published: boolean; last_verified_at: string | null; updated_at: string;
}
export interface ListItem {
  id: string; list_id: string; position: number; kind: 'livro' | 'material'; title: string; author: string | null; publisher: string | null;
  isbn: string | null; edition: string | null; subject: string | null; quantity: string | null; notes: string | null;
}
export interface Match {
  item_id: string; match: 'encontrado' | 'confirmar_edicao'; listing_id: string; slug: string; title: string; publisher: string | null;
  edition: string | null; isbn: string | null; condition: string; price_cents: number; photo: string | null; seller_id: string; seller_name: string | null;
}
