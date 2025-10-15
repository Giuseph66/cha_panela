import { DataDriver } from './driver';
import { Invite, Guest, GiftItem, AnalyticsCounters } from '../types';
import {
  getInvites,
  getInvite,
  getGuests,
  getGuest,
  getGuestBySlug,
  getGifts,
  getGift,
  getAnalytics
} from './firestore/consulta_firestore';
import {
  saveInvite,
  deleteInvite,
  saveGuest,
  deleteGuest,
  saveGift,
  deleteGift,
  saveRSVP,
  logView,
  logClick,
  logRSVP
} from './firestore/salvar_firestore';

export class FirebaseDriver implements DataDriver {
  async getInvites(): Promise<Invite[]> {
    return getInvites();
  }

  async getInvite(id: string): Promise<Invite | null> {
    return getInvite(id);
  }

  async saveInvite(invite: Invite): Promise<void> {
    return saveInvite(invite);
  }

  async deleteInvite(id: string): Promise<void> {
    return deleteInvite(id);
  }

  async getGuests(): Promise<Guest[]> {
    return getGuests();
  }

  async getGuest(id: string): Promise<Guest | null> {
    return getGuest(id);
  }

  async getGuestBySlug(slug: string, token: string): Promise<Guest | null> {
    return getGuestBySlug(slug, token);
  }

  async saveGuest(guest: Guest): Promise<void> {
    return saveGuest(guest);
  }

  async deleteGuest(id: string): Promise<void> {
    return deleteGuest(id);
  }

  async getGifts(): Promise<GiftItem[]> {
    return getGifts();
  }

  async getGift(id: string): Promise<GiftItem | null> {
    return getGift(id);
  }

  async saveGift(gift: GiftItem): Promise<void> {
    return saveGift(gift);
  }

  async deleteGift(id: string): Promise<void> {
    return deleteGift(id);
  }

  async saveRSVP(guestId: string, status: 'yes' | 'no' | 'maybe'): Promise<void> {
    return saveRSVP(guestId, status);
  }

  async getAnalytics(inviteId: string): Promise<AnalyticsCounters> {
    return getAnalytics(inviteId);
  }

  async logView(inviteId: string): Promise<void> {
    return logView(inviteId);
  }

  async logClick(giftId: string, inviteId: string): Promise<void> {
    return logClick(giftId, inviteId);
  }

  async logRSVP(inviteId: string, status: 'yes' | 'no' | 'maybe'): Promise<void> {
    return logRSVP(inviteId, status);
  }
}

