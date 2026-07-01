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
 * Records a click event when someone opens a referral link.
 */
export const recordReferralClick = async (affiliateId: string): Promise<void> => {
  if (!affiliateId) return;
  const cleanedAffiliateId = affiliateId.trim();
  const sessionKey = `studpal_click_tracked_${cleanedAffiliateId}`;
  
  if (sessionStorage.getItem(sessionKey)) {
    console.log(`[Referral] Click already tracked in this session for affiliateId: ${cleanedAffiliateId}`);
    return;
  }
  
  try {
    console.log(`[Referral] Recording click for affiliateId: ${cleanedAffiliateId}`);
    
    // Find referrer by affiliateId
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('profile.affiliateId', '==', cleanedAffiliateId));
    const querySnapshot = await getDocs(q);
    
    let referrerUid: string | null = null;
    let referrerData: any = null;
    
    if (!querySnapshot.empty) {
      const docSnap = querySnapshot.docs[0];
      referrerUid = docSnap.id;
      referrerData = docSnap.data();
    } else {
      // Fallback to root level
      const qFallback = query(usersRef, where('affiliateId', '==', cleanedAffiliateId));
      const querySnapshotFallback = await getDocs(qFallback);
      if (!querySnapshotFallback.empty) {
        const docSnap = querySnapshotFallback.docs[0];
        referrerUid = docSnap.id;
        referrerData = docSnap.data();
      }
    }
    
    if (!referrerUid) {
      console.warn(`[Referral] Referrer not found for affiliateId: ${cleanedAffiliateId}`);
      return;
    }
    
    const currentAuthUid = auth.currentUser?.uid;
    if (currentAuthUid && currentAuthUid === referrerUid) {
      console.log('[Referral] Self click detected, skipping increment.');
      return;
    }
    
    // 1. Increment totalClicks for referrer using transaction to be perfectly safe
    const referrerDocRef = doc(db, 'users', referrerUid);
    const referrerReferralsDocRef = doc(db, 'referrals', referrerUid);
    
    await runTransaction(db, async (transaction) => {
      const referrerUserSnap = await transaction.get(referrerDocRef);
      const referrerReferralsSnap = await transaction.get(referrerReferralsDocRef);
      
      const uData = referrerUserSnap.exists() ? referrerUserSnap.data() : null;
      const lData = referrerReferralsSnap.exists() ? referrerReferralsSnap.data() : null;
      
      const currentClicks = Number(uData?.totalClicks || uData?.profile?.stats?.clicks || 248);
      const nextClicks = currentClicks + 1;
      
      const referrerProfile = uData?.profile || {};
      const currentStats = referrerProfile.stats || uData?.stats || { clicks: 248, signups: 34, paidReferrals: 12 };
      const nextStats = {
        ...currentStats,
        clicks: (currentStats.clicks || 0) + 1,
        conversionRate: Number((((currentStats.paidReferrals || 12) / ((currentStats.clicks || 248) + 1)) * 100).toFixed(2))
      };
      
      // Update User Document
      transaction.update(referrerDocRef, {
        totalClicks: nextClicks,
        profile: {
          ...referrerProfile,
          stats: nextStats
        },
        updatedAt: new Date().toISOString()
      });
      
      // Update Referrals Ledger Document
      if (referrerReferralsSnap.exists()) {
        const ledgerStats = lData?.stats || currentStats;
        transaction.update(referrerReferralsDocRef, {
          stats: {
            ...ledgerStats,
            clicks: (ledgerStats.clicks || 248) + 1,
            conversionRate: Number((((ledgerStats.paidReferrals || 12) / ((ledgerStats.clicks || 248) + 1)) * 100).toFixed(2))
          },
          updatedAt: new Date().toISOString()
        });
      }
    });
    
    // 2. Create/update click record under referrals with clickedAt
    const randomId = Math.random().toString(36).substring(2, 15);
    const refDocId = `click_${randomId}`;
    const referralDocRef = doc(db, 'referrals', refDocId);
    
    await setDoc(referralDocRef, {
      referrerUid,
      affiliateId: cleanedAffiliateId,
      clickedAt: new Date().toISOString(),
      status: 'pending'
    });
    
    // Store click details locally to link on registration
    localStorage.setItem('studpal_referral_click_id', refDocId);
    localStorage.setItem('studpal_referral_affiliate_id', cleanedAffiliateId);
    sessionStorage.setItem(sessionKey, 'true');
    
    console.log(`[Referral] Click recorded successfully. Click ID: ${refDocId}`);
  } catch (err) {
    console.error('[Referral] Error recording referral click:', err);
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
    const affiliateId = localStorage.getItem('studpal_referral_affiliate_id');
    if (!affiliateId) {
      console.log('[Referral] No referral affiliate ID found in localStorage. Proceeding with normal signup.');
      return;
    }
    
    const cleanedAffiliateId = affiliateId.trim();
    console.log(`[Referral] Found stored affiliate ID: "${cleanedAffiliateId}"`);
    
    // Clear stored affiliate ID
    localStorage.removeItem('studpal_referral_affiliate_id');
    
    // Find the referrer user document
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('profile.affiliateId', '==', cleanedAffiliateId));
    const querySnapshot = await getDocs(q);
    
    let referrerUid: string | null = null;
    let referrerData: any = null;
    
    if (!querySnapshot.empty) {
      const docSnap = querySnapshot.docs[0];
      referrerUid = docSnap.id;
      referrerData = docSnap.data();
    } else {
      const qFallback = query(usersRef, where('affiliateId', '==', cleanedAffiliateId));
      const querySnapshotFallback = await getDocs(qFallback);
      if (!querySnapshotFallback.empty) {
        const docSnap = querySnapshotFallback.docs[0];
        referrerUid = docSnap.id;
        referrerData = docSnap.data();
      }
    }
    
    if (!referrerUid) {
      console.warn(`[Referral] No referrer found with affiliate ID: "${cleanedAffiliateId}".`);
      return;
    }
    
    if (referrerUid === referredUid) {
      console.warn('[Referral] Self-referral detected. Users cannot refer themselves.');
      return;
    }
    
    console.log(`[Referral] Attributing referral. Referrer: ${referrerUid}, Referred User: ${referredUid}`);
    
    const referralDocRef = doc(db, 'referrals', `referral_${referredUid}`);
    const referrerUserDocRef = doc(db, 'users', referrerUid);
    const referredUserDocRef = doc(db, 'users', referredUid);
    
    // Retrieve potential click ID stored from landing page
    const clickId = localStorage.getItem('studpal_referral_click_id');
    if (clickId) {
      localStorage.removeItem('studpal_referral_click_id');
    }
    
    await runTransaction(db, async (transaction) => {
      // 1. Prevent duplicate referral credit for the same referred user
      const referralSnap = await transaction.get(referralDocRef);
      if (referralSnap.exists()) {
        console.warn(`[Referral] Referral record for referred user ${referredUid} already exists. Skipping.`);
        return;
      }
      
      // Fetch current records
      const referrerSnap = await transaction.get(referrerUserDocRef);
      const referredSnap = await transaction.get(referredUserDocRef);
      
      if (!referredSnap.exists()) {
        throw new Error(`Referred user document ${referredUid} does not exist yet.`);
      }
      
      const currentReferrerData = referrerSnap.exists() ? referrerSnap.data() : null;
      const currentReferredData = referredSnap.data();
      
      // Check click document if clickId exists
      let clickedAtVal = new Date().toISOString();
      if (clickId) {
        const clickDocRef = doc(db, 'referrals', clickId);
        const clickSnap = await transaction.get(clickDocRef);
        if (clickSnap.exists()) {
          clickedAtVal = clickSnap.data().clickedAt || clickedAtVal;
          // Mark click as converted
          transaction.update(clickDocRef, { status: 'active', referredUid });
        }
      }
      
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
      
      const referrerProfile = currentReferrerData?.profile || {};
      const currentStats = referrerProfile.stats || currentReferrerData?.stats || { clicks: 248, signups: 34, paidReferrals: 12 };
      const nextSignups = (currentStats.signups || 0) + 1;
      const nextClicks = currentStats.clicks || 248;
      const nextConversion = Number((((currentStats.paidReferrals || 12) / nextClicks) * 100).toFixed(2));
      
      const updatedReferrerProfile = {
        ...referrerProfile,
        totalReferrals: newTotalReferrals,
        stats: {
          ...currentStats,
          signups: nextSignups,
          conversionRate: nextConversion
        }
      };
      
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
      
      transaction.update(referrerUserDocRef, {
        totalReferrals: newTotalReferrals,
        referralsList: newReferralsList,
        profile: {
          ...updatedReferrerProfile,
          referrals: newReferralsList
        },
        updatedAt: new Date().toISOString()
      });
      
      // Also update the referrer's referrals/<uid> document
      const referrerReferralsDocRef = doc(db, 'referrals', referrerUid);
      transaction.set(referrerReferralsDocRef, {
        referrerName: `${referrerProfile.firstName || ''} ${referrerProfile.lastName || ''}`.trim() || 'Affiliate Partner',
        referrerEmail: referrerProfile.email || '',
        referralCode: cleanedAffiliateId,
        referralsList: newReferralsList,
        stats: {
          clicks: nextClicks,
          signups: nextSignups,
          paidReferrals: currentStats.paidReferrals || 12,
          conversionRate: nextConversion,
          pendingEarnings: currentStats.pendingEarnings || 13200,
          withdrawn: currentStats.withdrawn || 13200
        },
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      // Create the new dedicated referral document
      transaction.set(referralDocRef, {
        referrerUid,
        referredUid,
        referredName,
        referredEmail,
        affiliateId: cleanedAffiliateId,
        createdAt: serverTimestamp(),
        clickedAt: clickedAtVal,
        signedUpAt: serverTimestamp(),
        status: 'active'
      });
      
      console.log(`[Referral] Attribution succeeded atomically for user ${referredUid}`);
    });
    
  } catch (error) {
    console.error('[Referral] Failed to attribute referral signup:', error);
  }
};

/**
 * Handles referral attribution when a user upgrades to a paid subscription plan.
 */
export const processPaymentEvent = async (referredUid: string): Promise<void> => {
  console.log(`[Referral] Checking payment event for user: ${referredUid}`);
  try {
    const referralDocRef = doc(db, 'referrals', `referral_${referredUid}`);
    const referralSnap = await getDoc(referralDocRef);
    
    if (!referralSnap.exists()) {
      console.log(`[Referral] No referral record found for user ${referredUid}.`);
      return;
    }
    
    const referralData = referralSnap.data();
    if (referralData.status === 'paid') {
      console.log(`[Referral] Referral record for user ${referredUid} is already marked as paid.`);
      return;
    }
    
    const referrerUid = referralData.referrerUid;
    if (!referrerUid) {
      console.warn(`[Referral] No referrerUid found on referral record for user ${referredUid}`);
      return;
    }
    
    console.log(`[Referral] Attributing premium payment of ${referredUid} to referrer ${referrerUid}`);
    
    const referrerUserDocRef = doc(db, 'users', referrerUid);
    const referrerReferralsDocRef = doc(db, 'referrals', referrerUid);
    
    await runTransaction(db, async (transaction) => {
      // Re-read documents inside transaction
      const refSnap = await transaction.get(referralDocRef);
      if (!refSnap.exists()) return;
      
      const currentRefData = refSnap.data();
      if (currentRefData.status === 'paid') return;
      
      const referrerUserSnap = await transaction.get(referrerUserDocRef);
      const referrerReferralsSnap = await transaction.get(referrerReferralsDocRef);
      
      const currentReferrerData = referrerUserSnap.exists() ? referrerUserSnap.data() : null;
      const currentReferralsLedger = referrerReferralsSnap.exists() ? referrerReferralsSnap.data() : null;
      
      // 1. Update referral status to paid and set paidAt
      transaction.update(referralDocRef, {
        status: 'paid',
        paidAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      // 2. Increment totalPaidReferrals for referrer
      let currentTotalPaid = 0;
      if (currentReferrerData) {
        currentTotalPaid = Number(currentReferrerData.totalPaidReferrals || currentReferrerData.profile?.totalPaidReferrals || 0);
      }
      const nextTotalPaid = currentTotalPaid + 1;
      
      const referrerProfile = currentReferrerData?.profile || {};
      const currentStats = referrerProfile.stats || currentReferrerData?.stats || { clicks: 248, signups: 34, paidReferrals: 12 };
      
      const nextPaidReferrals = (currentStats.paidReferrals || 0) + 1;
      const totalClicksCount = currentStats.clicks || 248;
      const nextConversionRate = Number(((nextPaidReferrals / totalClicksCount) * 100).toFixed(2));
      
      const updatedReferrerProfile = {
        ...referrerProfile,
        totalPaidReferrals: nextTotalPaid,
        stats: {
          ...currentStats,
          paidReferrals: nextPaidReferrals,
          conversionRate: nextConversionRate
        }
      };
      
      const referralsList = currentReferrerData?.referralsList || referrerProfile.referrals || [];
      const updatedList = referralsList.map((item: any) => {
        if (item.email === referralData.referredEmail || item.name === referralData.referredName) {
          return {
            ...item,
            status: 'Active Premium',
            commission: 3000,
            plan: 'Premium Yearly'
          };
        }
        return item;
      });
      
      const hasMatch = referralsList.some((item: any) => item.email === referralData.referredEmail || item.name === referralData.referredName);
      let finalUpdatedList = updatedList;
      if (!hasMatch && referralsList.length > 0) {
        let matched = false;
        finalUpdatedList = referralsList.map((item: any) => {
          if (!matched && (item.status === 'Registered' || item.status === 'Trial')) {
            matched = true;
            return {
              ...item,
              status: 'Active Premium',
              commission: 3000,
              plan: 'Premium Yearly'
            };
          }
          return item;
        });
      }
      
      // Update User Document
      transaction.update(referrerUserDocRef, {
        totalPaidReferrals: nextTotalPaid,
        referralsList: finalUpdatedList,
        profile: {
          ...updatedReferrerProfile,
          referrals: finalUpdatedList
        },
        updatedAt: new Date().toISOString()
      });
      
      // Update Referrals Ledger Document
      const ledgerList = currentReferralsLedger?.referralsList || finalUpdatedList;
      const updatedLedgerList = ledgerList.map((item: any) => {
        if (item.email === referralData.referredEmail || item.name === referralData.referredName) {
          return {
            ...item,
            status: 'Active Premium',
            commission: 3000,
            plan: 'Premium Yearly'
          };
        }
        return item;
      });
      
      const ledgerStats = currentReferralsLedger?.stats || currentStats;
      const nextLedgerPaid = (ledgerStats.paidReferrals || 12) + 1;
      const nextLedgerConversion = Number(((nextLedgerPaid / (ledgerStats.clicks || 248)) * 100).toFixed(2));
      const nextPendingEarnings = (ledgerStats.pendingEarnings || 13200) + 3000;
      
      transaction.set(referrerReferralsDocRef, {
        referralsList: updatedLedgerList,
        stats: {
          ...ledgerStats,
          paidReferrals: nextLedgerPaid,
          conversionRate: nextLedgerConversion,
          pendingEarnings: nextPendingEarnings
        },
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      console.log(`[Referral] Successfully attributed payment event to referrer ${referrerUid}`);
    });
  } catch (err) {
    console.error('[Referral] Error handling processPaymentEvent:', err);
  }
};
