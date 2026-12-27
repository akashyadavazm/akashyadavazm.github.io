import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';

const envEntries = {
  VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
  VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
  VITE_FIREBASE_MEASUREMENT_ID: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const firebaseConfig = {
  apiKey: envEntries.VITE_FIREBASE_API_KEY,
  authDomain: envEntries.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: envEntries.VITE_FIREBASE_PROJECT_ID,
  storageBucket: envEntries.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: envEntries.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: envEntries.VITE_FIREBASE_APP_ID,
  measurementId: envEntries.VITE_FIREBASE_MEASUREMENT_ID,
};

const missingRequiredKeys = (
  ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID'] as const
).filter((key) => !envEntries[key]);

export const isFirebaseConfigured = missingRequiredKeys.length === 0;

if (!isFirebaseConfigured) {
  console.warn(
    `Firebase disabled — missing required env variable(s): ${missingRequiredKeys.join(', ')}. Live sync will remain paused until configured in .env.`
  );
}

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
  } catch (err) {
    console.warn('Firebase initialization failed; running without live sync.', err);
    app = null;
    db = null;
    auth = null;
  }
}

export { app, db, auth };
