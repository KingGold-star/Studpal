import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC1XAp9VmagX0WhKmP16aSuLAQwszLQsio",
  authDomain: "gen-lang-client-0872216871.firebaseapp.com",
  projectId: "gen-lang-client-0872216871",
  storageBucket: "gen-lang-client-0872216871.firebasestorage.app",
  messagingSenderId: "487695206923",
  appId: "1:487695206923:web:3f03bfd0e7e7093eae550e",
  measurementId: "G-RZ0GGRNYK2"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Use the specific firestoreDatabaseId "ai-studio-fc1e624d-91ee-4ae8-a62a-88b52aa2d48c" to initialize Firestore
export const db = initializeFirestore(app, {}, "ai-studio-fc1e624d-91ee-4ae8-a62a-88b52aa2d48c");
