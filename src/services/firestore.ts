import { doc, getDoc, setDoc, getDocs, collection, query, where, runTransaction, serverTimestamp } from 'firebase/firestore';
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

/**
 * Handles referral attribution when a referred user registers.
 */
export const processReferralAttribution = async (
  referredUid: string,
  referredEmail: string,
  referredName: string
): Promise<void> => {
  console.log(`[Referral] Starting referral attribution check for referred user UID: ${referredUid}`);
  
  try {
    // 1. Retrieve the stored affiliate ID from localStorage
    const affiliateId = localStorage.getItem('studpal_referral_affiliate_id');
    if (!affiliateId) {
      console.log('[Referral] No referral affiliate ID found in localStorage. Proceeding with normal signup.');
      return;
    }
    
    const cleanedAffiliateId = affiliateId.trim();
    console.log(`[Referral] Found stored affiliate ID: "${cleanedAffiliateId}"`);
    
    // 2. Clear stored affiliate ID to prevent infinite loops / multiple triggers
    localStorage.removeItem('studpal_referral_affiliate_id');
    
    // 3. Find the referrer user document in Firestore using the affiliateId
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('profile.affiliateId', '==', cleanedAffiliateId));
    const querySnapshot = await getDocs(q);
    
    let referrerUid: string | null = null;
    let referrerData: any = null;
    
    if (!querySnapshot.empty) {
      const docSnap = querySnapshot.docs[0];
      referrerUid = docSnap.id;
      referrerData = docSnap.data();
      console.log(`[Referral] Found referrer UID using profile.affiliateId: ${referrerUid}`);
    } else {
      // Try root-level query as fallback
      const qFallback = query(usersRef, where('affiliateId', '==', cleanedAffiliateId));
      const querySnapshotFallback = await getDocs(qFallback);
      if (!querySnapshotFallback.empty) {
        const docSnap = querySnapshotFallback.docs[0];
        referrerUid = docSnap.id;
        referrerData = docSnap.data();
        console.log(`[Referral] Found referrer UID using root-level affiliateId: ${referrerUid}`);
      }
    }
    
    if (!referrerUid) {
      console.warn(`[Referral] No referrer found with affiliate ID: "${cleanedAffiliateId}". The affiliate ID might be invalid.`);
      return;
    }
    
    // 8. Prevent users from referring themselves
    if (referrerUid === referredUid) {
      console.warn('[Referral] Self-referral detected. Users cannot refer themselves.');
      return;
    }
    
    console.log(`[Referral] Attempting to attribute referral. Referrer UID: ${referrerUid}, Referred User: ${referredUid}`);
    
    // Run Firestore transaction to ensure atomic write & prevent duplicate refer records
    const referralDocRef = doc(db, 'referrals', `referral_${referredUid}`);
    const referrerUserDocRef = doc(db, 'users', referrerUid);
    const referredUserDocRef = doc(db, 'users', referredUid);
    
    await runTransaction(db, async (transaction) => {
      // Check if a referral document already exists for this referred user to prevent duplicate credit
      const referralSnap = await transaction.get(referralDocRef);
      if (referralSnap.exists()) {
        console.warn(`[Referral] Referral record for referred user ${referredUid} already exists. Skipping attribution to avoid duplicate credit.`);
        return;
      }
      
      // Fetch current referrer data within transaction to increment totalReferrals reliably
      const referrerSnap = await transaction.get(referrerUserDocRef);
      const referredSnap = await transaction.get(referredUserDocRef);
      
      if (!referredSnap.exists()) {
        console.error(`[Referral] Referred user document ${referredUid} does not exist yet.`);
        throw new Error(`Referred user document ${referredUid} does not exist.`);
      }
      
      const currentReferrerData = referrerSnap.exists() ? referrerSnap.data() : null;
      const currentReferredData = referredSnap.data();
      
      // Update referred user's Firestore document
      const referredProfile = currentReferredData.profile || {};
      const updatedReferredProfile = {
        ...referredProfile,
        referredBy: cleanedAffiliateId,
        referredAt: new Date().toISOString()
      };
      
      transaction.update(referredUserDocRef, {
        profile: updatedReferredProfile,
        referredBy: cleanedAffiliateId,
        referredAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      // Update referrer user's Firestore document (increment totalReferrals)
      let currentTotalReferrals = 0;
      if (currentReferrerData) {
        currentTotalReferrals = Number(currentReferrerData.totalReferrals || currentReferrerData.profile?.totalReferrals || 0);
      }
      const newTotalReferrals = currentTotalReferrals + 1;
      
      // Update stats and referrals list in referrer
      const referrerProfile = currentReferrerData?.profile || {};
      const currentStats = referrerProfile.stats || currentReferrerData?.stats || { clicks: 248, signups: 34, paidReferrals: 12 };
      const updatedReferrerProfile = {
        ...referrerProfile,
        totalReferrals: newTotalReferrals,
        stats: {
          ...currentStats,
          signups: (currentStats.signups || 0) + 1,
          clicks: (currentStats.clicks || 0) + 1,
        }
      };
      
      // Let's add the referred user to the referrer's referralsList
      const referralsList = currentReferrerData?.referralsList || referrerProfile.referrals || [];
      const newReferralsList = [
        ...referralsList,
        {
          id: `ref-${Date.now()}`,
          name: referredName,
          email: referredEmail,
          status: 'Registered',
          commission: 0,
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120&h=120`,
          plan: 'Free'
        }
      ];
      
      // Update user referrals fields
      transaction.update(referrerUserDocRef, {
        totalReferrals: newTotalReferrals,
        referralsList: newReferralsList,
        profile: {
          ...updatedReferrerProfile,
          referrals: newReferralsList
        },
        updatedAt: new Date().toISOString()
      });
      
      // Also update the referrer's referrals/<uid> document if it exists, to keep it completely synchronized
      const referrerReferralsDocRef = doc(db, 'referrals', referrerUid);
      transaction.set(referrerReferralsDocRef, {
        referrerName: `${referrerProfile.firstName || ''} ${referrerProfile.lastName || ''}`.trim() || 'Affiliate Partner',
        referrerEmail: referrerProfile.email || '',
        referralCode: cleanedAffiliateId,
        referralsList: newReferralsList,
        stats: {
          clicks: (currentStats.clicks || 248) + 1,
          signups: (currentStats.signups || 34) + 1,
          paidReferrals: currentStats.paidReferrals || 12,
          conversionRate: Number((((currentStats.paidReferrals || 12) / ((currentStats.signups || 34) + 1)) * 100).toFixed(2)),
          pendingEarnings: currentStats.pendingEarnings || 13200,
          withdrawn: currentStats.withdrawn || 13200
        },
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      // Create the new dedicated referral document
      transaction.set(referralDocRef, {
        referrerUid,
        referredUid,
        affiliateId: cleanedAffiliateId,
        createdAt: serverTimestamp(),
        status: 'pending'
      });
      
      console.log(`[Referral] Firestore transaction succeeded. Attributed referral from ${referredUid} to ${referrerUid}.`);
    });
    
  } catch (error) {
    console.error('[Referral] Failed to attribute referral:', error);
  }
};
