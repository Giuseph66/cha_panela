import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

// Initialize Firestore
export const db = getFirestore(app);

// Collection names
export const COLLECTIONS = {
  INVITES: 'invites',
  GUESTS: 'guests',
  GIFTS: 'gifts',
  ANALYTICS: 'analytics',
  RSVP_LOG: 'rsvp_log',
  VIEW_LOG: 'view_log',
  CLICK_LOG: 'click_log'
} as const;

// Helper function to create document ID
export function createDocId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Types for Firestore timestamp
type FirestoreTimestamp = {
  toDate?: () => Date;
  _seconds?: number;
} | null | undefined | string | number;

// Helper function to convert Firestore timestamp to ISO string
export function firestoreTimestampToISO(timestamp: unknown): string {
  if (!timestamp) return new Date().toISOString();

  // Handle string timestamps
  if (typeof timestamp === 'string') return timestamp;

  // Handle number timestamps (Unix timestamp in seconds)
  if (typeof timestamp === 'number') return new Date(timestamp * 1000).toISOString();

  // Handle Firestore Timestamp objects
  const ts = timestamp as FirestoreTimestamp;
  if (ts && typeof ts === 'object' && ts.toDate && typeof ts.toDate === 'function') {
    return ts.toDate().toISOString();
  }

  if (ts && typeof ts === 'object' && ts._seconds) {
    return new Date(ts._seconds * 1000).toISOString();
  }

  return new Date().toISOString();
}

// Helper function to convert ISO string to Firestore timestamp
export function isoToFirestoreTimestamp(isoString: string) {
  return new Date(isoString);
}

export default db;
