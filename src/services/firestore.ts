import { doc, getDoc, setDoc, getDocs, collection } from 'firebase/firestore';
import { db, auth } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

/**
 * Throws a context-rich error for security diagnosis and logging.
 */
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Retrieve the role associated with a specific email.
 */
export const getUserRole = async (email: string): Promise<string | null> => {
  const targetEmail = email.toLowerCase().trim();
  const path = `userRoles/${targetEmail}`;
  try {
    const roleDocRef = doc(db, 'userRoles', targetEmail);
    const roleDocSnap = await getDoc(roleDocRef);
    if (roleDocSnap.exists()) {
      return roleDocSnap.data()?.role || null;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

/**
 * Save or merge a user role mapping in the userRoles collection.
 */
export const setUserRole = async (email: string, role: string): Promise<void> => {
  const targetEmail = email.toLowerCase().trim();
  const path = `userRoles/${targetEmail}`;
  try {
    const roleDocRef = doc(db, 'userRoles', targetEmail);
    await setDoc(roleDocRef, {
      email: targetEmail,
      role,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

/**
 * Retrieve a user document from the users collection by their unique ID.
 */
export const getUserData = async (uid: string): Promise<any | null> => {
  const path = `users/${uid}`;
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

/**
 * Save or merge user data (profile, subjects, study plan, etc.) in the users collection.
 */
export const saveUserData = async (uid: string, data: any, merge: boolean = true): Promise<void> => {
  const path = `users/${uid}`;
  try {
    const docRef = doc(db, 'users', uid);
    await setDoc(docRef, {
      ...data,
      updatedAt: new Date().toISOString()
    }, merge ? { merge: true } : undefined);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

/**
 * Retrieve referral ledger for a specific user.
 */
export const getReferralsForUser = async (uid: string): Promise<any | null> => {
  const path = `referrals/${uid}`;
  try {
    const refDocRef = doc(db, 'referrals', uid);
    const refDocSnap = await getDoc(refDocRef);
    if (refDocSnap.exists()) {
      return refDocSnap.data() || null;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

/**
 * Create or update a personalized referral document.
 */
export const saveReferralsForUser = async (
  uid: string,
  referrerName: string,
  referrerEmail: string,
  referralCode: string,
  referralsList: any[]
): Promise<void> => {
  const path = `referrals/${uid}`;
  try {
    const refDocRef = doc(db, 'referrals', uid);
    await setDoc(refDocRef, {
      referrerName,
      referrerEmail,
      referralCode,
      referralsList,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

/**
 * Fetch all referrals across the system for administrator ledgers.
 */
export const getAllReferralsForAdmin = async (): Promise<any[]> => {
  const path = 'referrals';
  try {
    const querySnapshot = await getDocs(collection(db, 'referrals'));
    const ledgers: any[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      ledgers.push({
        userId: docSnap.id,
        referrerName: data.referrerName || 'Unnamed Affiliate',
        referrerEmail: data.referrerEmail || 'unknown@domain.com',
        referralCode: data.referralCode || 'SP-PARTNER',
        referralsList: data.referralsList || [],
        updatedAt: data.updatedAt || ''
      });
    });
    return ledgers;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};
