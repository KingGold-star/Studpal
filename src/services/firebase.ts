import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, memoryLocalCache } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: (import.meta as any).env.VITE_FIREBASE_API_KEY || "AIzaSyC1XAp9VmagX0WhKmP16aSuLAQwszLQsio",
  authDomain: (import.meta as any).env.VITE_FIREBASE_AUTH_DOMAIN || "gen-lang-client-0872216871.firebaseapp.com",
  projectId: (import.meta as any).env.VITE_FIREBASE_PROJECT_ID || "gen-lang-client-0872216871",
  storageBucket: (import.meta as any).env.VITE_FIREBASE_STORAGE_BUCKET || "gen-lang-client-0872216871.firebasestorage.app",
  messagingSenderId: (import.meta as any).env.VITE_FIREBASE_MESSAGING_SENDER_ID || "487695206923",
  appId: (import.meta as any).env.VITE_FIREBASE_APP_ID || "1:487695206923:web:3f03bfd0e7e7093eae550e",
  measurementId: (import.meta as any).env.VITE_FIREBASE_MEASUREMENT_ID || "G-RZ0GGRNYK2"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Use the specific firestoreDatabaseId "ai-studio-fc1e624d-91ee-4ae8-a62a-88b52aa2d48c" to initialize Firestore
const databaseId = (import.meta as any).env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || "ai-studio-fc1e624d-91ee-4ae8-a62a-88b52aa2d48c";
export const db = initializeFirestore(app, {
  localCache: memoryLocalCache(),
  experimentalForceLongPolling: true
}, databaseId);

// Initialize Firebase Analytics lazily and export it
export const analyticsPromise = isSupported().then((supported) => {
  if (supported && firebaseConfig.measurementId) {
    return getAnalytics(app);
  }
  return null;
}).catch(() => null);
