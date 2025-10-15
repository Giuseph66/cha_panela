import { DataDriver } from './driver';
import { Invite, Guest, GiftItem, AnalyticsCounters } from '../types';

const KEYS = {
  INVITES: 'nvite.invites',
  GUESTS: 'nvite.guests',
  GIFTS: 'nvite.gifts',
  ANALYTICS: 'nvite.analytics',
};

function persist<T>(key: string, value: T): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

function load<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  const stored = localStorage.getItem(key);
  if (!stored) return fallback;
  try {
    return JSON.parse(stored) as T;
  } catch {
    return fallback;
  }
}

export class LocalStorageDriver implements DataDriver {
  // Invites
  async getInvites(): Promise<Invite[]> {
    return load<Invite[]>(KEYS.INVITES, []);
  }

  async getInvite(id: string): Promise<Invite | null> {
    const invites = await this.getInvites();
    return invites.find(i => i.id === id) || null;
  }

  async saveInvite(invite: Invite): Promise<void> {
    const invites = await this.getInvites();
    const index = invites.findIndex(i => i.id === invite.id);
    if (index >= 0) {
      invites[index] = invite;
    } else {
      invites.push(invite);
    }
    persist(KEYS.INVITES, invites);
  }

  async deleteInvite(id: string): Promise<void> {
    const invites = await this.getInvites();
    persist(KEYS.INVITES, invites.filter(i => i.id !== id));
  }

  // Guests
  async getGuests(): Promise<Guest[]> {
    return load<Guest[]>(KEYS.GUESTS, []);
  }

  async getGuest(id: string): Promise<Guest | null> {
    const guests = await this.getGuests();
    return guests.find(g => g.id === id) || null;
  }

  async getGuestBySlug(slug: string, token: string): Promise<Guest | null> {
    const guests = await this.getGuests();
    return guests.find(g => g.inviteSlug === slug && g.accessToken === token) || null;
  }

  async saveGuest(guest: Guest): Promise<void> {
    const guests = await this.getGuests();
    const index = guests.findIndex(g => g.id === guest.id);
    if (index >= 0) {
      guests[index] = guest;
    } else {
      guests.push(guest);
    }
    persist(KEYS.GUESTS, guests);
  }

  async deleteGuest(id: string): Promise<void> {
    const guests = await this.getGuests();
    persist(KEYS.GUESTS, guests.filter(g => g.id !== id));
  }

  // Gifts
  async getGifts(): Promise<GiftItem[]> {
    return load<GiftItem[]>(KEYS.GIFTS, []);
  }

  async getGift(id: string): Promise<GiftItem | null> {
    const gifts = await this.getGifts();
    return gifts.find(g => g.id === id) || null;
  }

  async saveGift(gift: GiftItem): Promise<void> {
    const gifts = await this.getGifts();
    const index = gifts.findIndex(g => g.id === gift.id);
    const updated = { ...gift, updatedAt: new Date().toISOString() };
    if (index >= 0) {
      gifts[index] = updated;
    } else {
      gifts.push(updated);
    }
    persist(KEYS.GIFTS, gifts);
  }

  async deleteGift(id: string): Promise<void> {
    const gifts = await this.getGifts();
    persist(KEYS.GIFTS, gifts.filter(g => g.id !== id));
  }

  // RSVP
  async saveRSVP(guestId: string, status: 'yes' | 'no' | 'maybe'): Promise<void> {
    const guest = await this.getGuest(guestId);
    if (guest) {
      guest.rsvpStatus = status;
      await this.saveGuest(guest);
    }
  }

  // Analytics
  async getAnalytics(inviteId: string): Promise<AnalyticsCounters> {
    const allAnalytics = load<Record<string, AnalyticsCounters>>(KEYS.ANALYTICS, {});
    return allAnalytics[inviteId] || {
      inviteId,
      byDateViews: {},
      rsvpCounts: { yes: 0, no: 0, maybe: 0 },
      giftClickCounts: {},
    };
  }

  async logView(inviteId: string): Promise<void> {
    const allAnalytics = load<Record<string, AnalyticsCounters>>(KEYS.ANALYTICS, {});
    const analytics = allAnalytics[inviteId] || {
      inviteId,
      byDateViews: {},
      rsvpCounts: { yes: 0, no: 0, maybe: 0 },
      giftClickCounts: {},
    };
    
    const today = new Date().toISOString().split('T')[0];
    analytics.byDateViews[today] = (analytics.byDateViews[today] || 0) + 1;
    
    allAnalytics[inviteId] = analytics;
    persist(KEYS.ANALYTICS, allAnalytics);
  }

  async logClick(giftId: string, inviteId: string): Promise<void> {
    const allAnalytics = load<Record<string, AnalyticsCounters>>(KEYS.ANALYTICS, {});
    const analytics = allAnalytics[inviteId] || {
      inviteId,
      byDateViews: {},
      rsvpCounts: { yes: 0, no: 0, maybe: 0 },
      giftClickCounts: {},
    };
    
    analytics.giftClickCounts[giftId] = (analytics.giftClickCounts[giftId] || 0) + 1;
    
    allAnalytics[inviteId] = analytics;
    persist(KEYS.ANALYTICS, allAnalytics);
  }

  async logRSVP(inviteId: string, status: 'yes' | 'no' | 'maybe'): Promise<void> {
    const allAnalytics = load<Record<string, AnalyticsCounters>>(KEYS.ANALYTICS, {});
    const analytics = allAnalytics[inviteId] || {
      inviteId,
      byDateViews: {},
      rsvpCounts: { yes: 0, no: 0, maybe: 0 },
      giftClickCounts: {},
    };
    
    analytics.rsvpCounts[status] = (analytics.rsvpCounts[status] || 0) + 1;
    
    allAnalytics[inviteId] = analytics;
    persist(KEYS.ANALYTICS, allAnalytics);
  }
}

