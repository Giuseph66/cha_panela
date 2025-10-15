export type GiftStatus = 'available' | 'reserved' | 'purchased';

export interface GiftItem {
  id: string;
  title: string;
  description?: string;
  price?: number;
  linkUrl?: string;
  imageUrl?: string;
  status: GiftStatus;
  reservedByGuestId?: string | null;
  purchasedByGuestId?: string | null;
  updatedAt: string;
  assignedGuestIds?: string[]; // se definido, visível prioritariamente a esses convidados
  watchingGuestIds?: string[]; // convidados que estão observando o item
}

export interface Guest {
  id: string;
  name: string;
  phone?: string;
  inviteId?: string;      // referência direta ao convite associado
  inviteSlug: string;    // slug único para URL
  accessToken: string;   // token simples no link
  rsvpStatus?: 'yes'|'no'|'maybe';
  notes?: string;
}

export interface Invite {
  id: string;
  guestId: string; // manter compatibilidade com fluxo antigo (dono do convite)
  guestIds?: string[]; // novos convidados associados a este convite
  title: string; // ex.: "Chá de Panela da [Nome]"
  eventDateTime: string; // ISO
  location: { address: string; mapLink?: string };
  attire?: string;
  menu?: string[]; // lista de pratos
  message?: string; // mensagem personalizada
  showCuriosities?: boolean;
  curiosities?: string[]; // fatos divertidos do casal
  theme: {
    primary: string;   // rosa
    secondary: string; // azul claro
  };
  faq: Array<{ question: string; answer: string }>;
}

export interface AnalyticsCounters {
  inviteId: string;
  byDateViews: Record<string, number>; // YYYY-MM-DD -> views
  rsvpCounts: Record<'yes'|'no'|'maybe', number>;
  giftClickCounts: Record<string, number>; // giftId -> clicks
}

