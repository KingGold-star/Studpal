import { auth } from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  verifyPasswordResetCode as firebaseVerifyCode,
  confirmPasswordReset as firebaseConfirmReset,
  User,
  UserCredential
} from 'firebase/auth';

/**
 * Verify a password reset code.
 */
export const verifyResetCode = (code: string): Promise<string> => {
  return firebaseVerifyCode(auth, code);
};

/**
 * Confirm a password reset.
 */
export const confirmResetPassword = (code: string, newPass: string): Promise<void> => {
  return firebaseConfirmReset(auth, code, newPass);
};

/**
 * Sign in a user with an email and password.
 */
export const loginWithEmail = (email: string, pass: string): Promise<UserCredential> => {
  return signInWithEmailAndPassword(auth, email, pass);
};

/**
 * Register a new user with an email and password.
 */
export const registerWithEmail = (email: string, pass: string): Promise<UserCredential> => {
  return createUserWithEmailAndPassword(auth, email, pass);
};

/**
 * Sign in a user using a Google Sign-In Popup.
 */
export const loginWithGoogle = (): Promise<UserCredential> => {
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
};

/**
 * Send a password reset email to the specified address.
 */
export const sendPasswordReset = (email: string): Promise<void> => {
  return sendPasswordResetEmail(auth, email);
};

/**
 * Sign out the currently authenticated user.
 */
export const logoutUser = (): Promise<void> => {
  return signOut(auth);
};

/**
 * Subscribe to authentication state changes.
 * Returns an unsubscribe function.
 */
export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Get the currently authenticated user.
 */
export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};
