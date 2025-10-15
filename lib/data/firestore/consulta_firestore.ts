import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  QueryConstraint
} from 'firebase/firestore';
import { db, COLLECTIONS, firestoreTimestampToISO } from './controller_firestore';
import { Invite, Guest, GiftItem, AnalyticsCounters } from '../../types';

// Type for Firestore document with potential deleted field
interface FirestoreDocument {
  deleted?: boolean;
  updatedAt?: unknown;
  [key: string]: unknown;
}

// Helper function to load document
async function loadDocument<T>(collectionName: string, id: string): Promise<T | null> {
  const docRef = doc(db, collectionName, id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data() as FirestoreDocument;
    // Check if document is marked as deleted
    if (data.deleted) {
      return null;
    }

    // Extract and process updatedAt safely
    const rawData = docSnap.data() as Record<string, unknown>;
    const processedUpdatedAt = firestoreTimestampToISO(rawData.updatedAt);

    return {
      id: docSnap.id,
      ...rawData,
      updatedAt: processedUpdatedAt
    } as T;
  }
  return null;
}

// Helper function to load collection
async function loadCollection<T>(collectionName: string, constraints: QueryConstraint[] = []): Promise<T[]> {
  const collectionRef = collection(db, collectionName);
  const q = query(collectionRef, ...constraints);

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    updatedAt: firestoreTimestampToISO(doc.data().updatedAt)
  })) as T[];
}

// Invite operations
export async function getInvites(): Promise<Invite[]> {
  try {
    console.log('🔍 [Firestore] getInvites...');
    // Busca sem filtro de 'deleted' para incluir docs antigos sem o campo
    // Filtramos em memória para ignorar deletados
    const invites = await loadCollection<Invite>(COLLECTIONS.INVITES, [
      orderBy('updatedAt', 'desc')
    ]);
    console.log('📦 [Firestore] Invites retornados:', invites.length);
    const filtered = invites.filter((i: unknown) => (i as FirestoreDocument)?.deleted !== true);
    console.log('✅ [Firestore] Invites válidos:', filtered.length);
    return filtered;
  } catch (error) {
    console.error('❌ [Firestore] Erro em getInvites:', error);
    throw error;
  }
}

export async function getInvite(id: string): Promise<Invite | null> {
  return loadDocument<Invite>(COLLECTIONS.INVITES, id);
}

// Guest operations
export async function getGuests(): Promise<Guest[]> {
  const guests = await loadCollection<Guest>(COLLECTIONS.GUESTS);
  return guests.filter((g: unknown) => (g as FirestoreDocument)?.deleted !== true);
}

export async function getGuest(id: string): Promise<Guest | null> {
  return loadDocument<Guest>(COLLECTIONS.GUESTS, id);
}

export async function getGuestBySlug(slug: string, token: string): Promise<Guest | null> {
  try {
    console.log('🔍 [Firestore] getGuestBySlug:', { slug, token });
    const guests = await loadCollection<Guest>(COLLECTIONS.GUESTS, [
      where('inviteSlug', '==', slug),
      where('accessToken', '==', token)
    ]);
    console.log('📦 [Firestore] Guests retornados:', guests.length);

    const valid = guests.filter((g: unknown) => (g as FirestoreDocument)?.deleted !== true);
    console.log('✅ [Firestore] Guests válidos:', valid.length);
    return valid.length > 0 ? valid[0] : null;
  } catch (error) {
    console.error('❌ [Firestore] Erro em getGuestBySlug:', error);
    throw error;
  }
}

export async function getGuestsByInvite(inviteSlug: string): Promise<Guest[]> {
  const guests = await loadCollection<Guest>(COLLECTIONS.GUESTS, [
    where('inviteSlug', '==', inviteSlug)
  ]);
  return guests.filter((g: unknown) => (g as FirestoreDocument)?.deleted !== true);
}

// Gift operations
export async function getGifts(): Promise<GiftItem[]> {
  try {
    console.log('🔍 [Firestore] getGifts...');
    const gifts = await loadCollection<GiftItem>(COLLECTIONS.GIFTS, [
      orderBy('updatedAt', 'desc')
    ]);
    console.log('📦 [Firestore] Gifts retornados:', gifts.length);
    const filtered = gifts.filter((g: unknown) => (g as FirestoreDocument)?.deleted !== true);
    console.log('✅ [Firestore] Gifts válidos:', filtered.length);
    return filtered;
  } catch (error) {
    console.error('❌ [Firestore] Erro em getGifts:', error);
    throw error;
  }
}

export async function getGift(id: string): Promise<GiftItem | null> {
  return loadDocument<GiftItem>(COLLECTIONS.GIFTS, id);
}

export async function getGiftsByInvite(inviteSlug: string): Promise<GiftItem[]> {
  // First get guests for this invite
  const guests = await getGuestsByInvite(inviteSlug);

  if (guests.length === 0) return [];

  // Get all gifts that are either:
  // 1. Available to all guests
  // 2. Specifically assigned to guests of this invite
  const guestIds = guests.map(g => g.id);

  const allGifts = await getGifts();

  return allGifts.filter(gift => {
    // If no assigned guests, it's available to all
    if (!gift.assignedGuestIds || gift.assignedGuestIds.length === 0) {
      return true;
    }

    // If assigned to specific guests, check if any of our guests are assigned
    return gift.assignedGuestIds.some(assignedId => guestIds.includes(assignedId));
  });
}

export async function getAvailableGifts(): Promise<GiftItem[]> {
  const gifts = await loadCollection<GiftItem>(COLLECTIONS.GIFTS, [
    where('status', '==', 'available')
  ]);
  return gifts.filter((g: unknown) => (g as FirestoreDocument)?.deleted !== true);
}

export async function getReservedGifts(): Promise<GiftItem[]> {
  const gifts = await loadCollection<GiftItem>(COLLECTIONS.GIFTS, [
    where('status', '==', 'reserved')
  ]);
  return gifts.filter((g: unknown) => (g as FirestoreDocument)?.deleted !== true);
}

export async function getPurchasedGifts(): Promise<GiftItem[]> {
  const gifts = await loadCollection<GiftItem>(COLLECTIONS.GIFTS, [
    where('status', '==', 'purchased')
  ]);
  return gifts.filter((g: unknown) => (g as FirestoreDocument)?.deleted !== true);
}

// Analytics operations
export async function getAnalytics(inviteId: string): Promise<AnalyticsCounters> {
  interface FirestoreAnalyticsData {
    inviteId: string;
    byDateViews?: Record<string, number>;
    rsvpCounts?: Record<'yes'|'no'|'maybe', number>;
    giftClickCounts?: Record<string, number>;
  }

  const analyticsDoc = await loadDocument<FirestoreAnalyticsData>(COLLECTIONS.ANALYTICS, inviteId);

  if (!analyticsDoc) {
    return {
      inviteId,
      byDateViews: {},
      rsvpCounts: { yes: 0, no: 0, maybe: 0 },
      giftClickCounts: {}
    };
  }

  return {
    inviteId,
    byDateViews: analyticsDoc?.byDateViews || {},
    rsvpCounts: analyticsDoc?.rsvpCounts || { yes: 0, no: 0, maybe: 0 },
    giftClickCounts: analyticsDoc?.giftClickCounts || {}
  };
}

export async function getAllAnalytics(): Promise<Record<string, AnalyticsCounters>> {
  interface FirestoreAnalyticsData {
    inviteId: string;
    byDateViews?: Record<string, number>;
    rsvpCounts?: Record<'yes'|'no'|'maybe', number>;
    giftClickCounts?: Record<string, number>;
  }

  const analytics = await loadCollection<FirestoreAnalyticsData>(COLLECTIONS.ANALYTICS);
  const result: Record<string, AnalyticsCounters> = {};

  analytics.forEach(analytic => {
    result[analytic.inviteId] = {
      inviteId: analytic.inviteId,
      byDateViews: analytic.byDateViews || {},
      rsvpCounts: analytic.rsvpCounts || { yes: 0, no: 0, maybe: 0 },
      giftClickCounts: analytic.giftClickCounts || {}
    };
  });

  return result;
}

// Statistics and reporting
export async function getGiftStats(): Promise<{
  total: number;
  available: number;
  reserved: number;
  purchased: number;
}> {
  const [all, available, reserved, purchased] = await Promise.all([
    getGifts(),
    getAvailableGifts(),
    getReservedGifts(),
    getPurchasedGifts()
  ]);

  return {
    total: all.length,
    available: available.length,
    reserved: reserved.length,
    purchased: purchased.length
  };
}

export async function getInviteStats(inviteId: string): Promise<{
  totalGuests: number;
  rsvpYes: number;
  rsvpNo: number;
  rsvpMaybe: number;
  totalViews: number;
}> {
  const [guests, analytics] = await Promise.all([
    getGuestsByInvite(inviteId),
    getAnalytics(inviteId)
  ]);

  const totalViews = Object.values(analytics.byDateViews).reduce((sum, count) => sum + count, 0);

  return {
    totalGuests: guests.length,
    rsvpYes: analytics.rsvpCounts.yes || 0,
    rsvpNo: analytics.rsvpCounts.no || 0,
    rsvpMaybe: analytics.rsvpCounts.maybe || 0,
    totalViews
  };
}

// Real-time listeners
export function subscribeToCollection<T>(
  collectionName: string,
  callback: (items: T[]) => void,
  constraints: QueryConstraint[] = []
): () => void {
  const collectionRef = collection(db, collectionName);
  const q = query(collectionRef, ...constraints);

  return onSnapshot(q, (querySnapshot) => {
    const items: T[] = [];
    querySnapshot.forEach((doc) => {
      if (!doc.data().deleted) {
        items.push({
          id: doc.id,
          ...doc.data(),
          updatedAt: firestoreTimestampToISO(doc.data().updatedAt)
        } as T);
      }
    });
    callback(items);
  });
}

export function subscribeToDocument<T>(
  collectionName: string,
  id: string,
  callback: (item: T | null) => void
): () => void {
  const docRef = doc(db, collectionName, id);

  return onSnapshot(docRef, (doc) => {
    if (doc.exists() && !doc.data().deleted) {
      callback({
        id: doc.id,
        ...doc.data(),
        updatedAt: firestoreTimestampToISO(doc.data().updatedAt)
      } as T);
    } else {
      callback(null);
    }
  });
}
