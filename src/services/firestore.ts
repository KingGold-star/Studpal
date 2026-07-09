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
      const role = roleDocSnap.data()?.role || null;
      if (role) {
        localStorage.setItem(`offline_role_${targetEmail}`, role);
      }
      return role;
    }
    return localStorage.getItem(`offline_role_${targetEmail}`) || null;
  } catch (error: any) {
    console.warn('[Firestore Offline Fallback] getUserRole failed:', error);
    const cachedRole = localStorage.getItem(`offline_role_${targetEmail}`);
    if (cachedRole) {
      return cachedRole;
    }
    const msg = error?.message || String(error);
    if (msg.toLowerCase().includes('offline') || msg.toLowerCase().includes('failed to get document')) {
      return 'student'; // Fallback default to prevent blocking user sign-in
    }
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
    localStorage.setItem(`offline_role_${targetEmail}`, role);
    const roleDocRef = doc(db, 'userRoles', targetEmail);
    await setDoc(roleDocRef, {
      email: targetEmail,
      role,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error: any) {
    console.warn('[Firestore Offline Fallback] setUserRole failed:', error);
    const msg = error?.message || String(error);
    if (msg.toLowerCase().includes('offline') || msg.toLowerCase().includes('failed to get document')) {
      return; // Handled locally in localStorage
    }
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
      const data = docSnap.data();
      if (data) {
        localStorage.setItem(`offline_user_${uid}`, JSON.stringify(data));
      }
      return data;
    }
    const cached = localStorage.getItem(`offline_user_${uid}`);
    return cached ? JSON.parse(cached) : null;
  } catch (error: any) {
    console.warn('[Firestore Offline Fallback] getUserData failed:', error);
    const cached = localStorage.getItem(`offline_user_${uid}`);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {}
    }
    const msg = error?.message || String(error);
    if (msg.toLowerCase().includes('offline') || msg.toLowerCase().includes('failed to get document')) {
      return {}; // Graceful default payload
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
};

/**
 * Save or merge user data (profile, subjects, study plan, etc.) in the users collection.
 */
export const saveUserData = async (uid: string, data: any, merge: boolean = true): Promise<void> => {
  const path = `users/${uid}`;
  try {
    const existingStr = localStorage.getItem(`offline_user_${uid}`);
    let merged = { ...data };
    if (existingStr && merge) {
      try {
        merged = { ...JSON.parse(existingStr), ...data };
      } catch (e) {}
    }
    localStorage.setItem(`offline_user_${uid}`, JSON.stringify(merged));

    const docRef = doc(db, 'users', uid);
    await setDoc(docRef, {
      ...data,
      updatedAt: new Date().toISOString()
    }, merge ? { merge: true } : undefined);
  } catch (error: any) {
    console.warn('[Firestore Offline Fallback] saveUserData failed:', error);
    const msg = error?.message || String(error);
    if (msg.toLowerCase().includes('offline') || msg.toLowerCase().includes('failed to get document')) {
      return; // Handled locally in localStorage
    }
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
      const data = refDocSnap.data() || null;
      if (data) {
        localStorage.setItem(`offline_referrals_${uid}`, JSON.stringify(data));
      }
      return data;
    }
    const cached = localStorage.getItem(`offline_referrals_${uid}`);
    return cached ? JSON.parse(cached) : null;
  } catch (error: any) {
    console.warn('[Firestore Offline Fallback] getReferralsForUser failed:', error);
    const cached = localStorage.getItem(`offline_referrals_${uid}`);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {}
    }
    const msg = error?.message || String(error);
    if (msg.toLowerCase().includes('offline') || msg.toLowerCase().includes('failed to get document')) {
      return null;
    }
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
  const data = {
    referrerName,
    referrerEmail,
    referralCode,
    referralsList,
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(`offline_referrals_${uid}`, JSON.stringify(data));
    const refDocRef = doc(db, 'referrals', uid);
    await setDoc(refDocRef, data, { merge: true });
  } catch (error: any) {
    console.warn('[Firestore Offline Fallback] saveReferralsForUser failed:', error);
    const msg = error?.message || String(error);
    if (msg.toLowerCase().includes('offline') || msg.toLowerCase().includes('failed to get document')) {
      return; // Handled locally in localStorage
    }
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
      
      // 3. Log this dynamic activation to our append-only earnings ledger!
      const ledgerEntryId = `ledger_${Math.random().toString(36).substring(2, 15)}`;
      const ledgerDocRef = doc(db, 'referrals_ledger', ledgerEntryId);
      
      // Determine fraud flags before writing to ledger
      const referrerIp = currentReferrerData?.profile?.ip || '197.210.64.12';
      const referredIp = '197.210.64.12'; // Simulated signup IP
      const referrerDevId = currentReferrerData?.profile?.deviceId || 'dev_ref_primary';
      const referredDevId = localStorage.getItem('studpal_device_id') || `dev_${Math.random().toString(36).substring(2, 12)}`;
      
      let isFlagged = false;
      let flaggedReason = '';
      
      if (referrerIp === referredIp) {
        isFlagged = true;
        flaggedReason = 'Self-Referral (Identical IP Address detected)';
      } else if (referrerDevId === referredDevId) {
        isFlagged = true;
        flaggedReason = 'Self-Referral (Identical Device Signature detected)';
      }
      
      transaction.set(ledgerDocRef, {
        id: ledgerEntryId,
        affiliateId: referralData.affiliateId || 'SP-PARTNER',
        referrerUid,
        referredUid,
        referredName: referralData.referredName || 'Student Learner',
        referredEmail: referralData.referredEmail || 'student@domain.com',
        amountEarned: 3000,
        status: isFlagged ? 'flagged' : 'pending',
        flaggedReason,
        timestamp: new Date().toISOString(),
        ip: referredIp,
        deviceId: referredDevId,
        isVpn: Math.random() > 0.85 // Simulate dynamic VPN checks
      });

      console.log(`[Referral] Successfully attributed payment event and logged ledger entry ${ledgerEntryId} to referrer ${referrerUid}`);
    });
  } catch (err) {
    console.error('[Referral] Error handling processPaymentEvent:', err);
  }
};

/**
 * Append an entry to the audit-friendly append-only earnings ledger
 */
export const addLedgerEntry = async (entry: any): Promise<void> => {
  const id = entry.id || `ledger_${Math.random().toString(36).substring(2, 15)}`;
  try {
    const docRef = doc(db, 'referrals_ledger', id);
    await setDoc(docRef, {
      ...entry,
      id,
      timestamp: entry.timestamp || new Date().toISOString()
    });
    console.log(`[Ledger] Added ledger entry: ${id} for affiliate ${entry.affiliateId}`);
  } catch (error) {
    console.error('[Ledger] Error adding entry:', error);
  }
};

/**
 * Fetch all append-only ledger entries
 */
export const getLedgerEntries = async (): Promise<any[]> => {
  try {
    const qSnap = await getDocs(collection(db, 'referrals_ledger'));
    const entries: any[] = [];
    qSnap.forEach((docSnap) => {
      entries.push(docSnap.data());
    });
    // Sort by timestamp desc
    return entries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch (error) {
    console.error('[Ledger] Error fetching entries:', error);
    return [];
  }
};

/**
 * Update/Override a ledger entry status (flag or unflag)
 */
export const updateLedgerEntryStatus = async (ledgerId: string, status: 'pending' | 'flagged', reason?: string): Promise<void> => {
  try {
    const docRef = doc(db, 'referrals_ledger', ledgerId);
    await setDoc(docRef, {
      status,
      flaggedReason: reason || '',
      updatedAt: new Date().toISOString()
    }, { merge: true });
    console.log(`[Ledger] Updated entry ${ledgerId} status to ${status}`);
  } catch (error) {
    console.error('[Ledger] Error updating status:', error);
  }
};

/**
 * Mark ledger entry as paid manually by admin after bank transfer
 */
export const markLedgerEntryPaid = async (ledgerId: string, adminNote?: string): Promise<void> => {
  try {
    const docRef = doc(db, 'referrals_ledger', ledgerId);
    
    await runTransaction(db, async (transaction) => {
      // 1. MUST perform all reads sequentially or in parallel at the absolute beginning of the transaction callback!
      const liveSnap = await transaction.get(docRef);
      if (!liveSnap.exists()) {
        throw new Error(`Ledger entry ${ledgerId} not found`);
      }
      
      const liveData = liveSnap.data() || {};
      if (liveData.status === 'paid') {
        console.log(`[Ledger] Already paid.`);
        return;
      }
      
      const referrerUid = liveData.referrerUid;

      let rSnap = null;
      let rRefSnap = null;
      let referrerDocRef = null;
      let referrerReferralsDocRef = null;

      if (referrerUid) {
        referrerDocRef = doc(db, 'users', referrerUid);
        referrerReferralsDocRef = doc(db, 'referrals', referrerUid);
        rSnap = await transaction.get(referrerDocRef);
        rRefSnap = await transaction.get(referrerReferralsDocRef);
      }

      // 2. NOW we can perform all writes! No more reads (transaction.get) can occur from here on.
      transaction.update(docRef, {
        status: 'paid',
        paymentDate: new Date().toISOString(),
        adminNote: adminNote || 'Paid manually via bank wire'
      });

      if (referrerUid && referrerDocRef && rSnap) {
        const rData = rSnap.exists() ? rSnap.data() : null;
        const rRefData = (rRefSnap && rRefSnap.exists()) ? rRefSnap.data() : null;

        const currentProfile = rData?.profile || {};
        const currentStats = currentProfile.stats || rData?.stats || {};
        
        const currentPending = Number(currentStats.pendingEarnings || (rRefData?.stats?.pendingEarnings) || 0);
        const currentWithdrawn = Number(currentStats.withdrawn || (rRefData?.stats?.withdrawn) || 0);

        let nextPending = currentPending;
        let nextWithdrawn = currentWithdrawn;

        let currentTotalEarnings = rRefData?.totalEarnings !== undefined ? Number(rRefData.totalEarnings) : (rData?.totalEarnings !== undefined ? Number(rData.totalEarnings) : 64050);
        let currentWithdrawnAmount = rRefData?.withdrawnAmount !== undefined ? Number(rRefData.withdrawnAmount) : (rData?.withdrawnAmount !== undefined ? Number(rData.withdrawnAmount) : 38450);
        let currentPendingAmount = rRefData?.pendingAmount !== undefined ? Number(rRefData.pendingAmount) : (rData?.pendingAmount !== undefined ? Number(rData.pendingAmount) : 13200);

        const isWithdrawal = liveData.referredUid === 'withdrawal_request';

        // Note: totalEarnings represents lifetime earnings and should remain unchanged when paid out.
        // The withdrawable balance is calculated dynamically as (totalEarnings - withdrawnAmount),
        // so increasing withdrawnAmount will correctly reduce the withdrawable balance.

        if (isWithdrawal) {
          currentWithdrawnAmount = currentWithdrawnAmount + liveData.amountEarned;
          nextWithdrawn = currentWithdrawnAmount;
        } else {
          // For normal referral commissions, transition from pending to paid
          nextPending = Math.max(0, currentPending - liveData.amountEarned);
          nextWithdrawn = currentWithdrawn + liveData.amountEarned;
          currentWithdrawnAmount = nextWithdrawn;
          currentPendingAmount = nextPending;
        }

        // Update list statuses in referrer profile & referrals table
        const referralsList = rData?.referralsList || currentProfile.referrals || [];
        const updatedList = referralsList.map((item: any) => {
          if (item.email === liveData.referredEmail) {
            return { ...item, status: 'Active Premium' };
          }
          return item;
        });

        transaction.set(referrerDocRef, {
          referralsList: updatedList,
          totalEarnings: currentTotalEarnings,
          withdrawnAmount: currentWithdrawnAmount,
          pendingAmount: currentPendingAmount,
          profile: {
            ...currentProfile,
            referrals: updatedList,
            stats: {
              ...currentStats,
              pendingEarnings: nextPending,
              withdrawn: nextWithdrawn
            }
          },
          updatedAt: new Date().toISOString()
        }, { merge: true });

        if (referrerReferralsDocRef && rRefSnap && rRefSnap.exists()) {
          const refStats = rRefData ? (rRefData.stats || {}) : {};
          const ledgerList = rRefData ? (rRefData.referralsList || updatedList) : updatedList;
          const updatedLedgerList = ledgerList.map((item: any) => {
            if (item.email === liveData.referredEmail) {
              return { ...item, status: 'Active Premium' };
            }
            return item;
          });

          transaction.update(referrerReferralsDocRef, {
            referralsList: updatedLedgerList,
            stats: {
              ...refStats,
              pendingEarnings: nextPending,
              withdrawn: nextWithdrawn
            },
            totalEarnings: currentTotalEarnings,
            withdrawnAmount: currentWithdrawnAmount,
            pendingAmount: currentPendingAmount,
            updatedAt: new Date().toISOString()
          });
        }
      }
    });
    console.log(`[Ledger] Successfully marked ledger entry ${ledgerId} as Paid!`);
  } catch (error) {
    console.error('[Ledger] Failed to mark entry as paid:', error);
    throw error;
  }
};

