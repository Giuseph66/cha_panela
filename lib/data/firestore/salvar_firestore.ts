import {
  collection,
  doc,
  setDoc,
  updateDoc,
  increment,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { db, COLLECTIONS } from './controller_firestore';
import { Invite, Guest, GiftItem } from '../../types';
import { getGuest } from './consulta_firestore';

// Helper function to save document
async function saveDocument<T extends Record<string, unknown>>(collectionName: string, id: string, data: T): Promise<void> {
  const docRef = doc(db, collectionName, id);
  await setDoc(docRef, {
    deleted: false,
    ...data,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

// Garante que o doc de analytics exista
async function ensureAnalyticsDoc(inviteId: string): Promise<void> {
  const analyticsRef = doc(db, COLLECTIONS.ANALYTICS, inviteId);
  await setDoc(analyticsRef, {
    inviteId,
    byDateViews: {},
    rsvpCounts: { yes: 0, no: 0, maybe: 0 },
    giftClickCounts: {},
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

// Helper function to increment analytics counters
async function incrementAnalyticsCounter(
  inviteId: string,
  field: string,
  subfield?: string,
  value: number = 1
): Promise<void> {
  const analyticsRef = doc(db, COLLECTIONS.ANALYTICS, inviteId);

  // Cria o documento se não existir
  await ensureAnalyticsDoc(inviteId);

  if (subfield) {
    await updateDoc(analyticsRef, {
      [`${field}.${subfield}`]: increment(value)
    });
  } else {
    await updateDoc(analyticsRef, {
      [field]: increment(value)
    });
  }
}

// Invite operations
export async function saveInvite(invite: Invite): Promise<void> {
  await saveDocument(COLLECTIONS.INVITES, invite.id, invite as unknown as Record<string, unknown>);
}

export async function deleteInvite(id: string): Promise<void> {
  const inviteRef = doc(db, COLLECTIONS.INVITES, id);
  await setDoc(inviteRef, { deleted: true, deletedAt: serverTimestamp() }, { merge: true });
}

// Guest operations
export async function saveGuest(guest: Guest): Promise<void> {
  await saveDocument(COLLECTIONS.GUESTS, guest.id, guest as unknown as Record<string, unknown>);
}

export async function deleteGuest(id: string): Promise<void> {
  const guestRef = doc(db, COLLECTIONS.GUESTS, id);
  await setDoc(guestRef, { deleted: true, deletedAt: serverTimestamp() }, { merge: true });
}

// Gift operations
export async function saveGift(gift: GiftItem): Promise<void> {
  const updatedGift = {
    ...gift,
    updatedAt: serverTimestamp()
  };
  await saveDocument(COLLECTIONS.GIFTS, gift.id, updatedGift as unknown as Record<string, unknown>);
}

export async function deleteGift(id: string): Promise<void> {
  const giftRef = doc(db, COLLECTIONS.GIFTS, id);
  await setDoc(giftRef, { deleted: true, deletedAt: serverTimestamp() }, { merge: true });
}

// RSVP operations
export async function saveRSVP(guestId: string, status: 'yes' | 'no' | 'maybe'): Promise<void> {
  // Update guest RSVP status
  const guestRef = doc(db, COLLECTIONS.GUESTS, guestId);
  await updateDoc(guestRef, {
    rsvpStatus: status,
    rsvpUpdatedAt: serverTimestamp()
  });

  // Log RSVP in analytics
  const guest = await getGuest(guestId);
  if (guest) {
    await logRSVP(guest.inviteSlug, status);
  }
}

// Analytics operations
export async function logView(inviteId: string): Promise<void> {
  const today = new Date().toISOString().split('T')[0];
  await incrementAnalyticsCounter(inviteId, 'byDateViews', today, 1);

  // Also log in view_log collection for detailed tracking
  const viewRef = doc(collection(db, COLLECTIONS.VIEW_LOG));
  await setDoc(viewRef, {
    inviteId,
    date: today,
    timestamp: serverTimestamp(),
    type: 'view'
  });
}

export async function logClick(giftId: string, inviteId: string): Promise<void> {
  await incrementAnalyticsCounter(inviteId, 'giftClickCounts', giftId, 1);

  // Log in click_log collection for detailed tracking
  const clickRef = doc(collection(db, COLLECTIONS.CLICK_LOG));
  await setDoc(clickRef, {
    giftId,
    inviteId,
    timestamp: serverTimestamp(),
    type: 'gift_click'
  });
}

export async function logRSVP(inviteId: string, status: 'yes' | 'no' | 'maybe'): Promise<void> {
  await incrementAnalyticsCounter(inviteId, 'rsvpCounts', status, 1);

  // Log in rsvp_log collection for detailed tracking
  const rsvpRef = doc(collection(db, COLLECTIONS.RSVP_LOG));
  await setDoc(rsvpRef, {
    inviteId,
    status,
    timestamp: serverTimestamp(),
    type: 'rsvp'
  });
}

// Batch operations for bulk updates
export async function saveMultipleGifts(gifts: GiftItem[]): Promise<void> {
  const batch = writeBatch(db);

  gifts.forEach(gift => {
    const giftRef = doc(db, COLLECTIONS.GIFTS, gift.id);
    batch.set(giftRef, {
      ...gift,
      updatedAt: serverTimestamp()
    }, { merge: true });
  });

  await batch.commit();
}

export async function saveMultipleGuests(guests: Guest[]): Promise<void> {
  const batch = writeBatch(db);

  guests.forEach(guest => {
    const guestRef = doc(db, COLLECTIONS.GUESTS, guest.id);
    batch.set(guestRef, guest, { merge: true });
  });

  await batch.commit();
}

// Gift reservation/purchase operations
export async function reserveGift(giftId: string, guestId: string): Promise<void> {
  const giftRef = doc(db, COLLECTIONS.GIFTS, giftId);
  await updateDoc(giftRef, {
    status: 'reserved',
    reservedByGuestId: guestId,
    reservedAt: serverTimestamp()
  });
}

export async function purchaseGift(giftId: string, guestId: string): Promise<void> {
  const giftRef = doc(db, COLLECTIONS.GIFTS, giftId);
  await updateDoc(giftRef, {
    status: 'purchased',
    purchasedByGuestId: guestId,
    purchasedAt: serverTimestamp()
  });
}

export async function releaseGift(giftId: string): Promise<void> {
  const giftRef = doc(db, COLLECTIONS.GIFTS, giftId);
  await updateDoc(giftRef, {
    status: 'available',
    reservedByGuestId: null,
    purchasedByGuestId: null,
    reservedAt: null,
    purchasedAt: null
  });
}
