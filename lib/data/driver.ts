import { Invite, Guest, GiftItem, AnalyticsCounters } from '../types';

export interface DataDriver {
  // Invites
  getInvites(): Promise<Invite[]>;
  getInvite(id: string): Promise<Invite | null>;
  saveInvite(invite: Invite): Promise<void>;
  deleteInvite(id: string): Promise<void>;

  // Guests
  getGuests(): Promise<Guest[]>;
  getGuest(id: string): Promise<Guest | null>;
  getGuestBySlug(slug: string, token: string): Promise<Guest | null>;
  saveGuest(guest: Guest): Promise<void>;
  deleteGuest(id: string): Promise<void>;

  // Gifts
  getGifts(): Promise<GiftItem[]>;
  getGift(id: string): Promise<GiftItem | null>;
  saveGift(gift: GiftItem): Promise<void>;
  deleteGift(id: string): Promise<void>;

  // RSVP
  saveRSVP(guestId: string, status: 'yes' | 'no' | 'maybe'): Promise<void>;

  // Analytics
  getAnalytics(inviteId: string): Promise<AnalyticsCounters>;
  logView(inviteId: string): Promise<void>;
  logClick(giftId: string, inviteId: string): Promise<void>;
  logRSVP(inviteId: string, status: 'yes' | 'no' | 'maybe'): Promise<void>;
}

