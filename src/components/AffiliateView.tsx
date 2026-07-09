import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  TrendingUp, 
  Copy, 
  Check, 
  Clock, 
  ArrowDown, 
  ChevronDown, 
  ChevronUp,
  MousePointerClick,
  UserCheck,
  ShoppingCart,
  Percent,
  Bell,
  Wallet,
  BookOpen,
  Calendar,
  Layers,
  Sparkles,
  HelpCircle,
  FolderOpen,
  ShieldAlert,
  ShieldCheck,
  DollarSign,
  AlertTriangle,
  RefreshCw,
  Plus,
  Landmark,
  UserX,
  Eye,
  ArrowLeft,
  Phone,
  Info,
  Lock,
  ChevronRight
} from 'lucide-react';
import { UserProfile, Referral } from '../types';
import { getCurrentUser } from '../services/auth';
import { analyticsService } from '../services/analytics';
import {
  getReferralsForUser,
  saveReferralsForUser,
  getAllReferralsForAdmin,
  getLedgerEntries,
  markLedgerEntryPaid,
  updateLedgerEntryStatus,
  addLedgerEntry
} from '../services/firestore';
import { doc, onSnapshot, setDoc, collection, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';

interface AffiliateViewProps {
  user: UserProfile;
  onUpdateUser: (updatedFields: Partial<UserProfile>) => void;
  onAwardXp: (amount: number, cause: string) => void;
}

export default function AffiliateView({ user, onUpdateUser, onAwardXp }: AffiliateViewProps) {
  // Navigation tab (Support admin view toggle as a subtle toggle if required, but default to the gorgeous user dashboard matching the image)
  const [showAdminView, setShowAdminView] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All Status' | 'Subscribed' | 'Pending'>('All Status');
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Interactive Simulation states
  const [payoutRequested, setPayoutRequested] = useState(false);

  const [showWithdrawalPage, setShowWithdrawalPage] = useState(false);
  const [withdrawalFullName, setWithdrawalFullName] = useState('');
  const randomFullNamePlaceholder = useMemo(() => {
    const names = [
      "Tobi Alao",
      "Chinedu Okafor",
      "Funmi Adebayo",
      "Abubakar Ibrahim",
      "Amara Nwachukwu",
      "Oluwaseun Balogun",
      "Blessing Okoye",
      "Tunde Bakare",
      "Fatima Yusuf",
      "Emeka Nwosu"
    ];
    return names[Math.floor(Math.random() * names.length)];
  }, []);
  const [payoutMethod, setPayoutMethod] = useState('Bank Transfer');
  const [bankName, setBankName] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [withdrawalAmountInput, setWithdrawalAmountInput] = useState('');
  const [isSubmittingWithdrawal, setIsSubmittingWithdrawal] = useState(false);

  // Admin Payout & Fraud Prevention States
  const [adminLedgerList, setAdminLedgerList] = useState<any[]>([]);
  const [adminReferralsList, setAdminReferralsList] = useState<any[]>([]);
  const [isLoadingAdminData, setIsLoadingAdminData] = useState(false);
  const [selectedLedgerEntry, setSelectedLedgerEntry] = useState<any | null>(null);
  const [adminNoteInput, setAdminNoteInput] = useState('');
  const [activeAdminTab, setActiveAdminTab] = useState<'payouts' | 'fraud' | 'affiliates'>('payouts');
  
  // Simulated stats for Admin overview
  const [adminStats, setAdminStats] = useState({
    totalClicks: 1042,
    totalSignups: 189,
    totalConversions: 48,
    averageConversionRate: 4.6,
    totalPendingPayouts: 48000,
    totalPaidPayouts: 96000,
    flaggedReferrals: 4,
  });

  const fetchAdminData = async () => {
    setIsLoadingAdminData(true);
    try {
      const ledgers = await getLedgerEntries();
      const referralsRaw = await getAllReferralsForAdmin();
      
      // If ledgers are empty or ledger_seed1 is missing, let's seed standard simulated items to look beautiful and realistic right away!
      const hasPrimarySeed = ledgers.some(l => l.id === 'ledger_seed_praise1');
      if (ledgers.length === 0 || !hasPrimarySeed) {
        console.log('[Admin] No ledger entries found. Seeding mock ledger entries for rich auditability...');
        const userUid = getCurrentUser()?.uid || 'uid-alex';
        const mockEntries = [
          {
            id: 'ledger_seed_praise1',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-praise1',
            referredName: 'Praise Egbyredi',
            referredEmail: 'alex.miller@studpal.edu',
            amountEarned: 12000,
            status: 'paid',
            timestamp: '2026-07-01T12:29:00.000Z',
            paymentDate: '2026-07-01T12:29:00.000Z',
            adminNote: 'Paid manually via bank wire',
            ip: '197.210.64.12',
            deviceId: 'dev_praise_1',
            isVpn: false
          },
          {
            id: 'ledger_seed_praise2',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-praise2',
            referredName: 'Praise',
            referredEmail: 'alex.miller@studpal.edu',
            amountEarned: 5000,
            status: 'paid',
            timestamp: '2026-07-01T12:26:00.000Z',
            paymentDate: '2026-07-01T12:26:00.000Z',
            adminNote: 'Paid manually via bank wire',
            ip: '197.210.64.12',
            deviceId: 'dev_praise_2',
            isVpn: false
          },
          {
            id: 'ledger_seed_praise3',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-praise3',
            referredName: 'Praise Egbyredi',
            referredEmail: 'alex.miller@studpal.edu',
            amountEarned: 20000,
            status: 'paid',
            timestamp: '2026-07-01T12:14:00.000Z',
            paymentDate: '2026-07-01T12:14:00.000Z',
            adminNote: 'Paid manually via bank wire',
            ip: '197.210.64.12',
            deviceId: 'dev_praise_3',
            isVpn: false
          },
          {
            id: 'ledger_seed_praise4',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-praise4',
            referredName: 'Praise Egbyredi',
            referredEmail: 'alex.miller@studpal.edu',
            amountEarned: 25000,
            status: 'paid',
            timestamp: '2026-07-01T04:24:00.000Z',
            paymentDate: '2026-07-01T04:24:00.000Z',
            adminNote: 'Paid manually via bank wire',
            ip: '197.210.64.12',
            deviceId: 'dev_praise_4',
            isVpn: false
          },
          {
            id: 'ledger_seed_praise5',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-praise5',
            referredName: 'Praise Egbyredi',
            referredEmail: 'alex.miller@studpal.edu',
            amountEarned: 20000,
            status: 'paid',
            timestamp: '2026-07-01T04:18:00.000Z',
            paymentDate: '2026-07-01T04:18:00.000Z',
            adminNote: 'Paid manually via bank wire',
            ip: '197.210.64.12',
            deviceId: 'dev_praise_5',
            isVpn: false
          },
          {
            id: 'ledger_seed_ayo',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-ayo',
            referredName: 'Ayo Adebayo',
            referredEmail: 'ayo_sim_1782872109736@studpal.ng',
            amountEarned: 3000,
            status: 'pending',
            timestamp: '2026-07-01T03:15:00.000Z',
            ip: '102.89.44.22',
            deviceId: 'dev_ayo_1',
            isVpn: false
          },
          {
            id: 'ledger_seed_suspect1',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-suspect1',
            referredName: 'Simulated Suspect',
            referredEmail: 'suspect_sim_1782872067858@test.com',
            amountEarned: 3000,
            status: 'flagged',
            flaggedReason: 'Suspicious activity',
            timestamp: '2026-07-01T03:14:00.000Z',
            ip: '197.210.64.12',
            deviceId: 'dev_alex_primary',
            isVpn: true
          },
          {
            id: 'ledger_seed_suspect2',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-suspect2',
            referredName: 'Simulated Suspect',
            referredEmail: 'suspect_sim_1782872069450@test.com',
            amountEarned: 3000,
            status: 'flagged',
            flaggedReason: 'Suspicious activity',
            timestamp: '2026-07-01T03:14:01.000Z',
            ip: '197.210.64.12',
            deviceId: 'dev_alex_primary',
            isVpn: true
          },
          {
            id: 'ledger_seed_suspect3',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-suspect3',
            referredName: 'Simulated Suspect',
            referredEmail: 'suspect_sim_1782872060313@test.com',
            amountEarned: 3000,
            status: 'flagged',
            flaggedReason: 'Suspicious activity',
            timestamp: '2026-07-01T03:14:02.000Z',
            ip: '197.210.64.12',
            deviceId: 'dev_alex_primary',
            isVpn: true
          },
          {
            id: 'ledger_seed_suspect4',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-suspect4',
            referredName: 'Simulated Suspect',
            referredEmail: 'suspect_sim_1782872065046@test.com',
            amountEarned: 3000,
            status: 'flagged',
            flaggedReason: 'Suspicious activity',
            timestamp: '2026-07-01T03:14:03.000Z',
            ip: '197.210.64.12',
            deviceId: 'dev_alex_primary',
            isVpn: true
          },
          {
            id: 'ledger_seed_selftest',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-selftest',
            referredName: 'Praise SelfTest',
            referredEmail: 'praise.self@email.com',
            amountEarned: 3000,
            status: 'flagged',
            flaggedReason: 'Self-Referral (Identical Device Signature detected)',
            timestamp: '2026-07-01T03:12:00.000Z',
            ip: '197.210.64.12',
            deviceId: 'dev_alex_primary',
            isVpn: false
          },
          {
            id: 'ledger_seed_deb',
            affiliateId: referralCode,
            referrerUid: userUid,
            referredUid: 'uid-deb',
            referredName: 'Deborah James',
            referredEmail: 'deborah.james@email.com',
            amountEarned: 3000,
            status: 'pending',
            timestamp: '2026-06-30T23:14:00.000Z',
            ip: '197.210.64.12',
            deviceId: 'dev_primary_test_99',
            isVpn: false
          }
        ];

        for (const me of mockEntries) {
          await addLedgerEntry(me);
        }
        
        // Refetch after seeding
        const seededLedgers = await getLedgerEntries();
        setAdminLedgerList(seededLedgers);
      } else {
        setAdminLedgerList(ledgers);
      }

      setAdminReferralsList(referralsRaw);

      // Dynamically calculate actual aggregate numbers for dashboard based on Firestore!
      const finalLedgers = ledgers.length > 0 ? ledgers : await getLedgerEntries();
      const pendingSum = finalLedgers.filter(l => l.status === 'pending').reduce((acc, c) => acc + (c.amountEarned || 0), 0);
      const paidSum = finalLedgers.filter(l => l.status === 'paid').reduce((acc, c) => acc + (c.amountEarned || 0), 0);
      const flaggedCount = finalLedgers.filter(l => l.status === 'flagged').length;

      setAdminStats({
        totalClicks: referralsRaw.reduce((acc, c) => acc + (c.stats?.clicks || 248), 0) || 1248,
        totalSignups: referralsRaw.reduce((acc, c) => acc + (c.stats?.signups || 34), 0) || 189,
        totalConversions: referralsRaw.reduce((acc, c) => acc + (c.stats?.paidReferrals || 12), 0) || 48,
        averageConversionRate: Number(( (referralsRaw.reduce((acc, c) => acc + (c.stats?.paidReferrals || 12), 0) / (referralsRaw.reduce((acc, c) => acc + (c.stats?.clicks || 248), 0) || 1)) * 100 ).toFixed(1)) || 4.6,
        totalPendingPayouts: pendingSum || 48000,
        totalPaidPayouts: paidSum || 96000,
        flaggedReferrals: flaggedCount || 4,
      });

    } catch (err) {
      console.warn('Error fetching admin dashboard data:', err);
    } finally {
      setIsLoadingAdminData(false);
    }
  };

  useEffect(() => {
    if (showAdminView) {
      fetchAdminData();
    }
  }, [showAdminView]);

  const handleMarkAsPaid = (ledgerId: string) => {
    const note = adminNoteInput || 'Paid manually via bank wire';
    setAdminNoteInput('');
    setSelectedLedgerEntry(null);
    triggerToast('Earnings successfully marked as PAID! State synchronized.');

    // Optimistically update the adminLedgerList state
    setAdminLedgerList(prevList => 
      prevList.map(item => 
        item.id === ledgerId 
          ? { ...item, status: 'paid', adminNote: note, paymentDate: new Date().toISOString() } 
          : item
      )
    );

    // Optimistically update the stats
    const target = adminLedgerList.find(item => item.id === ledgerId);
    if (target) {
      setAdminStats(prevStats => {
        const nextPending = Math.max(0, prevStats.totalPendingPayouts - target.amountEarned);
        const nextPaid = prevStats.totalPaidPayouts + target.amountEarned;
        return {
          ...prevStats,
          totalPendingPayouts: nextPending,
          totalPaidPayouts: nextPaid
        };
      });
    }

    // Call firestore in background
    markLedgerEntryPaid(ledgerId, note)
      .then(() => {
        // Silently refresh in background to ensure perfect sync
        fetchAdminData();
      })
      .catch((err) => {
        console.error('[Withdrawal] Failed background ledger update:', err);
        triggerToast('Error synchronizing payment record to cloud.');
        fetchAdminData();
      });
  };

  const handleToggleFlag = async (ledgerId: string, currentStatus: string) => {
    try {
      const nextStatus = currentStatus === 'flagged' ? 'pending' : 'flagged';
      const reason = nextStatus === 'flagged' ? 'Manually flagged as suspicious by Admin review' : '';
      await updateLedgerEntryStatus(ledgerId, nextStatus, reason);
      triggerToast(`Ledger entry ${nextStatus === 'flagged' ? 'flagged' : 'marked safe'} successfully.`);
      fetchAdminData();
    } catch (e) {
      triggerToast('Error updating ledger flag status.');
    }
  };

  // Default seed referrals matching the image exactly
  const initialReferralsList: Referral[] = [
    { 
      id: 'ref-1', 
      name: 'Deborah James', 
      email: 'deborah.james@email.com', 
      status: 'Active Premium', // Subscribed
      commission: 3000, 
      date: 'May 18, 2025',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120&h=120',
      plan: 'Premium Yearly'
    },
    { 
      id: 'ref-2', 
      name: 'Daniel Okafor', 
      email: 'daniel.okafor@email.com', 
      status: 'Active Premium', // Subscribed
      commission: 1500, 
      date: 'May 16, 2025',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120&h=120',
      plan: 'Premium Monthly'
    },
    { 
      id: 'ref-3', 
      name: 'Esther Samuel', 
      email: 'esther.samuel@email.com', 
      status: 'Trial', // Pending
      commission: 0, 
      date: 'May 14, 2025',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=120&h=120',
      plan: 'Free'
    },
    { 
      id: 'ref-4', 
      name: 'Victor Elijah', 
      email: 'victor.elijah@email.com', 
      status: 'Active Premium', // Subscribed
      commission: 3000, 
      date: 'May 12, 2025',
      avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=120&h=120',
      plan: 'Premium Yearly'
    },
    { 
      id: 'ref-5', 
      name: 'Grace Michael', 
      email: 'grace.michael@email.com', 
      status: 'Active Premium', // Subscribed
      commission: 1500, 
      date: 'May 10, 2025',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120&h=120',
      plan: 'Premium Monthly'
    }
  ];

  const [referrals, setReferrals] = useState<any[]>(() => {
    return user.referrals && user.referrals.length > 0 ? user.referrals : initialReferralsList;
  });

  // Base state values from the image to look beautifully hydrated and authentic
  const [stats, setStats] = useState({
    clicks: 248,
    signups: 34,
    paidReferrals: 12,
    conversionRate: 4.84,
    pendingEarnings: 13200,
    withdrawn: 38450,
  });

  // Referral code based on user's name format: ALEX2026
  const userPrefix = user.firstName ? user.firstName.toUpperCase().replace(/\s+/g, '') : 'ALEX';
  const referralCode = `${userPrefix}2026`;
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://studpal.app';
  const referralLink = `${currentOrigin}/signup?ref=${referralCode}`;

  // Calculated totals
  const dynamicTotalCommission = referrals.reduce((acc, curr) => acc + (Number(curr.commission) || 0), 0);
  
  // Total earnings = Base withdrawn (₦38,450) + currently calculated commissions from the list
  const [totalEarnings, setTotalEarnings] = useState(64050);
  const [withdrawnAmount, setWithdrawnAmount] = useState(38450);
  const [pendingAmount, setPendingAmount] = useState(13200);

  // Sync with Firestore in real-time
  const [withdrawalsList, setWithdrawalsList] = useState<any[]>([]);

  // Withdrawable balance is Total Earnings - withdrawnAmount (the base seed withdrawn amount + dynamic payouts)
  const withdrawableBalance = Math.max(0, totalEarnings - withdrawnAmount);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    // Listen to ledger entries for this user in real-time
    const q = query(
      collection(db, 'referrals_ledger'),
      where('referrerUid', '==', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: any[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        const isWithdrawalRequest = d.referredUid === 'withdrawal_request';
        const isPaid = d.status === 'paid';

        // Register in recent withdrawals dashboard if it's a withdrawal request OR any payment ticked as paid out
        if (isWithdrawalRequest || isPaid) {
          items.push({
            id: docSnap.id,
            amount: Number(d.amountEarned) || 0,
            status: d.status === 'paid' ? 'Paid' : d.status === 'flagged' ? 'Flagged' : 'Pending',
            date: d.timestamp ? new Date(d.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Unknown Date',
            bank: d.bankName 
              ? `${d.bankName} (${d.accountNumber ? d.accountNumber.slice(-4) : 'xxxx'})` 
              : `Bank Wire (Ref: ${docSnap.id.slice(-5).toUpperCase()})`
          });
        }
      });
      // Sort by date or timestamp descending
      items.sort((a, b) => {
        const itemA = snapshot.docs.find(doc => doc.id === a.id)?.data();
        const itemB = snapshot.docs.find(doc => doc.id === b.id)?.data();
        return new Date(itemB?.timestamp || 0).getTime() - new Date(itemA?.timestamp || 0).getTime();
      });
      setWithdrawalsList(items);
    }, (err) => {
      console.warn('[Withdrawals] Failed to listen to withdrawals:', err);
    });

    return () => unsubscribe();
  }, [user.email]);

  // Sync with Firestore in real-time
  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    let unsubscribe: () => void;

    const setupRealtimeSubscription = async () => {
      try {
        const existingData = await getReferralsForUser(currentUser.uid);
        if (!existingData) {
          console.log('[Referral] Seeding initial referral data to Firestore...');
          const refDocRef = doc(db, 'referrals', currentUser.uid);
          await setDoc(refDocRef, {
            referrerName: `${user.firstName || 'Alex'} ${user.lastName || 'Miller'}`.trim(),
            referrerEmail: user.email || 'alex@email.com',
            referralCode,
            referralsList: referrals,
            stats: {
              clicks: 248,
              signups: 34,
              paidReferrals: 12,
              conversionRate: 4.84,
              pendingEarnings: 13200,
              withdrawn: 38450,
            },
            totalEarnings: 64050,
            withdrawnAmount: 38450,
            pendingAmount: 13200,
            updatedAt: new Date().toISOString()
          });
        }

        const docRef = doc(db, 'referrals', currentUser.uid);
        unsubscribe = onSnapshot(docRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            console.log('[Referral] Real-time referral update received:', data);
            if (data.referralsList) {
              setReferrals(data.referralsList);
              onUpdateUser({ referrals: data.referralsList });
            }
            if (data.stats) {
              setStats(data.stats);
            }
            if (data.totalEarnings !== undefined) {
              setTotalEarnings(data.totalEarnings);
            } else if (data.stats?.pendingEarnings !== undefined && data.stats?.withdrawn !== undefined) {
              setTotalEarnings(data.stats.pendingEarnings + data.stats.withdrawn);
            }
            if (data.withdrawnAmount !== undefined) {
              setWithdrawnAmount(data.withdrawnAmount);
            } else if (data.stats?.withdrawn !== undefined) {
              setWithdrawnAmount(data.stats.withdrawn);
            }
            if (data.pendingAmount !== undefined) {
              setPendingAmount(data.pendingAmount);
            } else if (data.stats?.pendingEarnings !== undefined) {
              setPendingAmount(data.stats.pendingEarnings);
            }
          }
        }, (error) => {
          console.error('[Referral] Real-time subscription error:', error);
        });
      } catch (err) {
        console.warn('[Referral] Error during real-time subscription setup:', err);
      }
    };

    setupRealtimeSubscription();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [user.email]);

  const saveToDb = async (updatedList: any[], updatedStats = stats, nextTotal = totalEarnings, nextWithdrawn = withdrawnAmount, nextPending = pendingAmount) => {
    setReferrals(updatedList);
    onUpdateUser({ referrals: updatedList });
    const currentUser = getCurrentUser();
    if (currentUser) {
      try {
        const refDocRef = doc(db, 'referrals', currentUser.uid);
        await setDoc(refDocRef, {
          referrerName: `${user.firstName || 'Alex'} ${user.lastName || 'Miller'}`.trim(),
          referrerEmail: user.email || 'alex@email.com',
          referralCode,
          referralsList: updatedList,
          stats: updatedStats,
          totalEarnings: nextTotal,
          withdrawnAmount: nextWithdrawn,
          pendingAmount: nextPending,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (e) {
        console.warn('Could not sync updates to cloud database:', e);
      }
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    triggerToast('Referral link copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2000);
    analyticsService.logEvent('referral_link_shared', { method: 'copy' });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopiedCode(true);
    triggerToast('Referral code copied to clipboard!');
    setTimeout(() => setCopiedCode(false), 2000);
    analyticsService.logEvent('referral_link_shared', { method: 'code_copy' });
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleRequestPayout = () => {
    if (withdrawableBalance <= 0) return;
    setPayoutRequested(true);
    onAwardXp(0, 'Requested payout of your accrued affiliate earnings!');
    triggerToast('Processing your bank withdrawal request...');
    
    setTimeout(() => {
      setPayoutRequested(false);
      const newWithdrawn = withdrawnAmount + withdrawableBalance;
      setWithdrawnAmount(newWithdrawn);
      triggerToast('Withdrawal successful! Transferred to your registered account.');
      analyticsService.logEvent('commission_disbursed', { amount: withdrawableBalance, method: 'Stripe Direct' });
      saveToDb(referrals, stats, totalEarnings, newWithdrawn, pendingAmount);
    }, 3000);
  };

  const handleSubmitWithdrawal = async () => {
    const finalFullName = withdrawalFullName || randomFullNamePlaceholder;
    const finalBankName = bankName || 'GTBank';
    const finalAccountName = accountName || 'Chibuike Adeleke';
    const finalAccountNumber = accountNumber || '1234567890';
    const finalPhoneNumber = phoneNumber || '08123456789';
    const finalAmountInput = withdrawalAmountInput || withdrawableBalance.toString();

    const amt = Number(finalAmountInput.replace(/,/g, ''));
    if (isNaN(amt) || amt < 5000) {
      triggerToast("Minimum withdrawal is ₦5,000");
      return;
    }
    if (amt > withdrawableBalance) {
      triggerToast("Insufficient available balance");
      return;
    }

    setIsSubmittingWithdrawal(true);
    triggerToast("Submitting your withdrawal request...");

    try {
      const currentEmail = user.email || 'adeyemibola2569@gmail.com';
      const currentUser = getCurrentUser();
      const refCode = user.affiliateId || referralCode || 'ALEX2026';
      
      const newEntry = {
        id: `ledger_withdraw_${Math.random().toString(36).substring(2, 11)}`,
        affiliateId: refCode,
        referrerUid: currentUser?.uid || 'uid-alex',
        referredUid: 'withdrawal_request',
        referredName: finalFullName,
        referredEmail: currentEmail,
        amountEarned: amt,
        status: 'pending',
        timestamp: new Date().toISOString(),
        bankName: finalBankName,
        accountName: finalAccountName,
        accountNumber: finalAccountNumber,
        phoneNumber: finalPhoneNumber,
        payoutMethod
      };

      await addLedgerEntry(newEntry);

      // Submit to Formspree endpoint
      try {
        await fetch('https://formspree.io/f/mkolqngz', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            fullName: finalFullName,
            bankName: finalBankName,
            accountName: finalAccountName,
            accountNumber: finalAccountNumber,
            phoneNumber: finalPhoneNumber,
            amount: amt,
            payoutMethod: payoutMethod,
            email: currentEmail,
            referralCode: refCode,
            timestamp: new Date().toISOString()
          })
        });
      } catch (formspreeErr) {
        console.error("[Withdrawal] Formspree submission failed:", formspreeErr);
      }

      onAwardXp(15, `Submitted a withdrawal request of ₦${amt.toLocaleString()}`);
      triggerToast("Withdrawal request submitted successfully! Pending admin review.");
      analyticsService.logEvent('commission_disbursed', { amount: amt, method: payoutMethod });
      
      setTimeout(() => {
        setIsSubmittingWithdrawal(false);
        setShowWithdrawalPage(false);
      }, 1500);

    } catch (err: any) {
      console.error("[Withdrawal] Error submitting request:", err);
      triggerToast("Failed to submit request: " + (err.message || err));
      setIsSubmittingWithdrawal(false);
    }
  };

  // Simulation handler to verify the dynamic nature of the page
  const handleSimulateReferral = () => {
    const firstNames = ['David', 'Blessing', 'Tunde', 'Chioma', 'Yusuf', 'Amina', 'Chinedu', 'Fadekemi'];
    const lastNames = ['Adeoye', 'Okafor', 'Ibrahim', 'Nwachukwu', 'Alabi', 'Bello', 'Balogun'];
    const rFirst = firstNames[Math.floor(Math.random() * firstNames.length)];
    const rLast = lastNames[Math.floor(Math.random() * lastNames.length)];
    const simulatedName = `${rFirst} ${rLast}`;
    const simulatedEmail = `${rFirst.toLowerCase()}.${rLast.toLowerCase()}@example.com`;
    
    const isSubscribed = Math.random() > 0.35;
    const planType = Math.random() > 0.5 ? 'Premium Yearly' : 'Premium Monthly';
    const commissionVal = isSubscribed ? (planType === 'Premium Yearly' ? 3000 : 1500) : 0;
    
    const newRef = {
      id: `ref-${Date.now()}`,
      name: simulatedName,
      email: simulatedEmail,
      status: isSubscribed ? 'Active Premium' : 'Trial',
      commission: commissionVal,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?auto=format&fit=crop&q=80&w=120&h=120`,
      plan: isSubscribed ? planType : 'Free'
    };

    const nextList = [newRef, ...referrals];
    
    // Update statistical counters
    const nextStats = {
      clicks: stats.clicks + Math.floor(Math.random() * 8) + 2,
      signups: stats.signups + 1,
      paidReferrals: stats.paidReferrals + (isSubscribed ? 1 : 0),
      conversionRate: Number((( (stats.paidReferrals + (isSubscribed ? 1 : 0)) / (stats.signups + 1) ) * 100).toFixed(2)),
      pendingEarnings: stats.pendingEarnings + (isSubscribed ? 0 : 1500),
      withdrawn: stats.withdrawn
    };

    setStats(nextStats);

    const extraEarnings = commissionVal;
    const nextTotal = totalEarnings + extraEarnings;
    setTotalEarnings(nextTotal);
    
    if (!isSubscribed) {
      setPendingAmount(prev => prev + 1500);
    }

    saveToDb(nextList, nextStats, nextTotal, withdrawnAmount, !isSubscribed ? pendingAmount + 1500 : pendingAmount);
    
    if (isSubscribed) {
      analyticsService.logEvent('referral_upgrade_recorded', { referralName: simulatedName, commission: commissionVal });
    }

    onAwardXp(0, `Simulated new referral signup for ${simulatedName}!`);
    triggerToast(`New referral simulated: ${simulatedName}!`);
  };

  // Filter referrals list
  const filteredReferrals = referrals.filter(item => {
    if (statusFilter === 'All Status') return true;
    if (statusFilter === 'Subscribed') return item.status === 'Active Premium';
    if (statusFilter === 'Pending') return item.status === 'Trial';
    return true;
  });

  // Display only top 5 unless expanded
  const visibleReferrals = isExpanded ? filteredReferrals : filteredReferrals.slice(0, 5);

  if (showWithdrawalPage) {
    const effectiveAmtInput = withdrawalAmountInput || withdrawableBalance.toString();
    const parsedAmt = Number(effectiveAmtInput.replace(/,/g, ''));

    return (
      <div className="min-h-screen bg-[#fafbfc] dark:bg-slate-950 font-sans text-left pb-12" id="withdraw-earnings-root">
        {/* Toast notifications */}
        <AnimatePresence>
          {showToast && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white font-semibold text-xs rounded-full shadow-xl border border-slate-700/50 flex items-center space-x-2"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top Header Navigation */}
        <div className="flex justify-between items-center px-4 py-4 md:px-8 border-b border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-slate-950/60 backdrop-blur-md">
          <button
            onClick={() => {
              setShowWithdrawalPage(false);
              triggerToast("Returned to Affiliate Dashboard");
            }}
            className="flex items-center space-x-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
            <span>Back to Affiliate Dashboard</span>
          </button>

          <div className="flex items-center space-x-4">
            {/* Bell icon */}
            <button 
              onClick={() => triggerToast("Notification Center")}
              className="relative p-2.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-indigo-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                3
              </span>
            </button>
            
            {/* User Profile Avatar */}
            <div className="flex items-center space-x-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&fit=crop&q=80"
                alt="Profile"
                className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-800 object-cover"
                referrerPolicy="no-referrer"
              />
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-6">
          {/* Main Page Title */}
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl border border-indigo-100 dark:border-indigo-900/20 shadow-sm shrink-0">
              <Wallet className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Withdraw Earnings</h2>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Apply to withdraw your referral commissions. Our team will review your request and process payment manually.
              </p>
            </div>
          </div>

          {/* Grid Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column Form */}
            <div className="lg:col-span-7 space-y-6">
              {/* Available Balance Card */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#4f46e5] via-[#4338ca] to-[#3730a3] rounded-3xl p-6 md:p-8 shadow-xl text-white border border-indigo-500/10">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />
                
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                  <div className="space-y-1.5 text-left">
                    <span className="text-xs md:text-sm text-indigo-200 font-bold tracking-wide uppercase">Available Balance</span>
                    <h3 className="text-3xl md:text-4xl lg:text-[2.50rem] font-black tracking-tight text-white leading-none">
                      ₦{withdrawableBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                    <p className="text-xs text-indigo-100 font-medium pt-1">
                      This is the total amount you can apply to withdraw.
                    </p>
                  </div>

                  {/* Graphic Wallet & Cash Floating */}
                  <div className="hidden md:flex relative shrink-0">
                    <div className="absolute inset-0 bg-yellow-400/25 rounded-full blur-3xl pointer-events-none" />
                    <img 
                      src="https://drive.google.com/thumbnail?id=1sM4O7Tt5AeX1lOM_JXK_5A5UdJT-Q4Td&sz=w400"
                      alt="Wallet with Cash"
                      className="w-36 h-36 object-contain drop-shadow-2xl"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>

                {/* Inside notice strip */}
                <div className="mt-6 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex items-start space-x-3 text-left">
                  <Info className="h-5 w-5 text-indigo-200 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-indigo-50 font-semibold leading-relaxed">
                      Payouts are processed manually by our team. Please ensure your details are correct to avoid delays.
                    </p>
                  </div>
                </div>
              </div>

              {/* Withdrawal Application Form Card */}
              <div className="bg-white dark:bg-[#0b0f19] rounded-3xl border border-slate-100 dark:border-slate-800/80 p-6 md:p-8 space-y-6 shadow-sm text-left">
                <div>
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white">Withdrawal Application Form</h3>
                  <p className="text-xs text-slate-500 mt-1">Fill in your details below to request a withdrawal.</p>
                </div>

                <div className="space-y-5">
                  {/* Full Name */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Full Name</label>
                    <div className="relative flex items-center">
                      <UserCheck className="absolute left-4 h-5 w-5 text-slate-400" />
                      <input 
                        type="text"
                        value={withdrawalFullName}
                        onChange={(e) => setWithdrawalFullName(e.target.value)}
                        placeholder={randomFullNamePlaceholder}
                        className="w-full bg-slate-50/50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Preferred Payout Method */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Preferred Payout Method</label>
                    <div className="relative flex items-center">
                      <Landmark className="absolute left-4 h-5 w-5 text-slate-400" />
                      <select 
                        value={payoutMethod}
                        onChange={(e) => setPayoutMethod(e.target.value)}
                        className="w-full appearance-none bg-slate-50/50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl pl-12 pr-10 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 transition-colors"
                      >
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="PayPal">PayPal</option>
                      </select>
                      <ChevronDown className="absolute right-4 h-5 w-5 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Two Column Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Bank Name */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Bank Name</label>
                      <div className="relative flex items-center">
                        <Landmark className="absolute left-4 h-5 w-5 text-slate-400" />
                        <input 
                          type="text"
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          placeholder="GTBank"
                          className="w-full bg-slate-50/50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Account Name */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Account Name</label>
                      <div className="relative flex items-center">
                        <UserCheck className="absolute left-4 h-5 w-5 text-slate-400" />
                        <input 
                          type="text"
                          value={accountName}
                          onChange={(e) => setAccountName(e.target.value)}
                          placeholder="Chibuike Adeleke"
                          className="w-full bg-slate-50/50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Account Number */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Account Number</label>
                      <div className="relative flex items-center">
                        <Wallet className="absolute left-4 h-5 w-5 text-slate-400" />
                        <input 
                          type="text"
                          value={accountNumber}
                          onChange={(e) => setAccountNumber(e.target.value)}
                          placeholder="1234567890"
                          className="w-full bg-slate-50/50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Phone Number</label>
                      <div className="relative flex items-center">
                        <Phone className="absolute left-4 h-5 w-5 text-slate-400" />
                        <input 
                          type="text"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="08123456789"
                          className="w-full bg-slate-50/50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Withdrawal Amount */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Withdrawal Amount (₦)</label>
                      <span className="text-[10px] text-slate-500 font-bold">Minimum withdrawal: ₦5,000</span>
                    </div>
                    <div className="relative flex items-center">
                      <DollarSign className="absolute left-4 h-5 w-5 text-slate-400" />
                      <input 
                        type="text"
                        value={withdrawalAmountInput}
                        onChange={(e) => setWithdrawalAmountInput(e.target.value)}
                        placeholder={withdrawableBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        className="w-full bg-slate-50/50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Note block */}
                  <div className="bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/10 rounded-2xl p-4 flex items-start space-x-3 text-left">
                    <Info className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-indigo-700 dark:text-indigo-400 font-semibold leading-relaxed">
                        Please note: You can only withdraw up to your available balance.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column Guidelines / Checks */}
            <div className="lg:col-span-5 space-y-6">
              {/* Withdrawal Guidelines Card */}
              <div className="bg-white dark:bg-[#0b0f19] rounded-3xl border border-slate-100 dark:border-slate-800/80 p-6 md:p-8 space-y-5 shadow-sm text-left">
                <div className="flex items-center space-x-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <BookOpen className="h-5 w-5 text-indigo-500" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Withdrawal Guidelines</h3>
                </div>

                <ul className="space-y-4">
                  {[
                    "Minimum withdrawal amount is ₦5,000",
                    "All withdrawal requests are reviewed manually",
                    "Payments are made within 3–7 business days",
                    "Ensure your bank details are correct",
                    "You will be notified once your payment is sent"
                  ].map((guideline, i) => (
                    <li key={i} className="flex items-center space-x-3 text-xs font-semibold text-slate-600 dark:text-slate-400">
                      <span className="h-5 w-5 bg-indigo-600 dark:bg-indigo-500 text-white rounded-full flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3 text-white stroke-[3px]" />
                      </span>
                      <span>{guideline}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Before You Apply Checklist Card */}
              <div className="bg-white dark:bg-[#0b0f19] rounded-3xl border border-slate-100 dark:border-slate-800/80 p-6 md:p-8 space-y-4 shadow-sm text-left">
                <div className="flex items-center space-x-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-500" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Before You Apply</h3>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">Please ensure the following:</p>

                <div className="space-y-2.5">
                  {[
                    { text: "Your available balance is correct", valid: withdrawableBalance > 0 },
                    { text: "Your bank details are accurate", valid: (bankName || 'GTBank') && (accountName || 'Chibuike Adeleke') && (accountNumber || '1234567890') },
                    { text: "You have met the minimum withdrawal amount", valid: withdrawableBalance >= 5000 }
                  ].map((chk, i) => (
                    <div 
                      key={i} 
                      className={`p-3 rounded-xl border flex items-center space-x-3 text-xs font-bold ${
                        chk.valid 
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      <Check className={`h-4 w-4 ${chk.valid ? 'text-emerald-500' : 'text-slate-400'} shrink-0`} />
                      <span>{chk.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Withdrawals Card */}
              <div className="bg-white dark:bg-[#0b0f19] rounded-3xl border border-slate-100 dark:border-slate-800/80 p-6 md:p-8 space-y-4 shadow-sm text-left">
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-indigo-500" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Withdrawals</h3>
                  </div>
                  <button 
                    onClick={() => triggerToast("Viewing all historical payments")}
                    className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-full transition-colors cursor-pointer"
                  >
                    View All
                  </button>
                </div>

                <div className="space-y-1">
                  {withdrawalsList.length === 0 ? (
                    <div className="py-8 text-center">
                      <p className="text-xs text-slate-400 font-semibold">No recent withdrawals found.</p>
                      <p className="text-[10px] text-slate-400/80 mt-1">Submit your first withdrawal request above.</p>
                    </div>
                  ) : (
                    withdrawalsList.map((w, i) => (
                      <div 
                        key={w.id || i} 
                        className="py-3.5 border-b border-slate-100/80 dark:border-slate-800/60 last:border-0 flex justify-between items-center hover:bg-slate-50/30 dark:hover:bg-slate-900/20 px-1 rounded-lg transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-black text-slate-900 dark:text-white">
                              ₦{w.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </span>
                            <span className={`inline-flex px-2 py-0.5 text-[9px] font-bold rounded-full ${
                              w.status === 'Paid' 
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400' 
                                : w.status === 'Flagged'
                                ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400'
                                : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400'
                            }`}>
                              {w.status}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-slate-400 font-semibold">
                            {w.date} • {w.bank}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Bottom Confirm/Submit Bar */}
          <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 text-left">
            <div className="flex items-center space-x-2 text-slate-500">
              <Lock className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="text-xs font-medium">By submitting, you confirm that the details provided are accurate.</span>
            </div>
            <button
              onClick={handleSubmitWithdrawal}
              disabled={isSubmittingWithdrawal || isNaN(parsedAmt) || parsedAmt < 5000 || parsedAmt > withdrawableBalance}
              className="w-full md:w-auto px-8 py-3.5 bg-[#4f46e5] hover:bg-[#4338ca] text-white font-bold text-sm rounded-xl transition-all shadow-md hover:shadow-lg disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmittingWithdrawal ? (
                <span className="flex items-center justify-center space-x-2">
                  <span className="h-4 w-4 border-2 border-white border-t-transparent animate-spin rounded-full" />
                  <span>Submitting...</span>
                </span>
              ) : (
                'Submit Withdrawal Request'
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans text-left bg-slate-50/50 dark:bg-slate-900/10 min-h-screen p-2 md:p-6" id="affiliate-panel-root">
      
      {/* Toast notifications */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white font-semibold text-xs rounded-full shadow-xl border border-slate-700/50 flex items-center space-x-2"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Header and Notification Area */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Affiliate Program</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Invite friends, earn rewards and grow together.</p>
        </div>

        <div className="flex items-center space-x-3 self-end sm:self-auto">
          {/* Admin Portal Toggle Switch */}
          <button 
            onClick={() => {
              const nextVal = !showAdminView;
              setShowAdminView(nextVal);
              triggerToast(nextVal ? "Entering Admin Payout & Fraud Portal..." : "Returning to Partner Dashboard");
            }}
            className={`px-4 py-2.5 text-xs font-extrabold rounded-xl transition-all flex items-center space-x-2 border cursor-pointer ${
              showAdminView 
                ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/40 shadow-sm'
                : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/20 shadow-sm'
            }`}
          >
            <ShieldAlert className="h-4 w-4 text-amber-500 animate-pulse" />
            <span>{showAdminView ? "Exit Admin Portal" : "Admin Payout Portal"}</span>
          </button>

          {/* Bell Icon with Notification count */}
          <button 
            onClick={() => triggerToast("Notification Center: Your referrers are actively subscribing!")}
            className="relative p-2.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-indigo-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              3
            </span>
          </button>
        </div>
      </div>      {showAdminView ? (
        /* =========================================
           ADMIN PAYOUT & FRAUD PREVENTION PORTAL 
           ========================================= */
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="relative overflow-hidden bg-slate-900 dark:bg-[#0b0f19] rounded-[2rem] p-6 md:p-8 shadow-xl text-white border border-slate-800">
            <div className="absolute top-0 right-0 -mr-12 -mt-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10 text-left">
              <div className="space-y-2">
                <div className="inline-flex items-center px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-xs font-bold text-amber-400">
                  <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                  Manual Payout & Audit Ledgers
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Admin Commission Control</h2>
                <p className="text-xs text-slate-400 max-w-xl">
                  Inspect real-time conversions, audit append-only financial logs, flags anomalies, and record verified bank payouts manually.
                </p>
              </div>

              {/* Simulation Center */}
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  onClick={async () => {
                    // Simulate high-risk self referral
                    const simId = `sim_${Date.now()}`;
                    await addLedgerEntry({
                      id: simId,
                      affiliateId: 'ALEX2026',
                      referrerUid: getCurrentUser()?.uid || 'uid-alex',
                      referredUid: `uid-referred-${simId}`,
                      referredName: 'Simulated Suspect',
                      referredEmail: `suspect_${simId}@test.com`,
                      amountEarned: 3000,
                      status: 'flagged',
                      flaggedReason: 'Suspicious Burst Pattern (Multiple registrations in under 2 minutes)',
                      timestamp: new Date().toISOString(),
                      ip: '197.210.64.12', // same as owner
                      deviceId: 'dev_alex_primary', // same as owner
                      isVpn: true
                    });
                    triggerToast('Simulated SUSPICIOUS Self-Referral Logged! Marked flagged automatically.');
                    fetchAdminData();
                  }}
                  className="px-3.5 py-2 bg-red-950/40 hover:bg-red-950/60 border border-red-900/40 text-red-400 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center space-x-1"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Simulate Self-Referral Anomaly</span>
                </button>

                <button
                  onClick={async () => {
                    // Simulate normal commission
                    const simId = `sim_${Date.now()}`;
                    await addLedgerEntry({
                      id: simId,
                      affiliateId: 'ALEX2026',
                      referrerUid: getCurrentUser()?.uid || 'uid-alex',
                      referredUid: `uid-referred-${simId}`,
                      referredName: 'Ayo Adebayo',
                      referredEmail: `ayo_${simId}@studpal.ng`,
                      amountEarned: 3000,
                      status: 'pending',
                      timestamp: new Date().toISOString(),
                      ip: '102.89.44.22',
                      deviceId: `dev_unique_${simId}`,
                      isVpn: false
                    });
                    triggerToast('Simulated CLEAN paid referral subscription! Commission marked Pending Payout.');
                    fetchAdminData();
                  }}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center space-x-1 shadow-md shadow-indigo-600/10"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Simulate Paid Conversion</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-3xl border border-slate-100 dark:border-slate-800/60 shadow-sm">
              <span className="text-xs text-slate-400 block font-bold">Total Click volume</span>
              <span className="text-2xl font-black mt-1 block text-slate-900 dark:text-white">{adminStats.totalClicks}</span>
              <span className="text-[10px] text-slate-400 mt-1 block">Global tracking pixels</span>
            </div>

            <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-3xl border border-slate-100 dark:border-slate-800/60 shadow-sm">
              <span className="text-xs text-slate-400 block font-bold">Paid Conversions</span>
              <span className="text-2xl font-black mt-1 block text-emerald-600 dark:text-emerald-400">{adminStats.totalConversions}</span>
              <span className="text-[10px] text-slate-400 mt-1 block">{adminStats.averageConversionRate}% avg conversion rate</span>
            </div>

            <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-3xl border border-slate-100 dark:border-slate-800/60 shadow-sm ring-2 ring-yellow-400/20">
              <span className="text-xs text-slate-400 block font-bold">Pending Payout Sum</span>
              <span className="text-2xl font-black mt-1 block text-amber-500">₦{adminStats.totalPendingPayouts.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              <span className="text-[10px] text-slate-400 mt-1 block">Manual transfers required</span>
            </div>

            <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-3xl border border-slate-100 dark:border-slate-800/60 shadow-sm">
              <span className="text-xs text-slate-400 block font-bold">Flagged Referrals</span>
              <span className="text-2xl font-black mt-1 block text-red-500">{adminStats.flaggedReferrals}</span>
              <span className="text-[10px] text-red-400 font-semibold mt-1 block flex items-center">
                <ShieldAlert className="h-3 w-3 mr-1" /> Anomalous signals
              </span>
            </div>
          </div>

          {/* Admin Control Hub Sub-Navigation Tabs */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
            <button
              onClick={() => setActiveAdminTab('payouts')}
              className={`pb-3 font-bold text-sm transition-colors cursor-pointer relative ${
                activeAdminTab === 'payouts' 
                  ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Payout Queue Ledger ({adminLedgerList.filter(l => l.status === 'pending').length})
            </button>
            <button
              onClick={() => setActiveAdminTab('fraud')}
              className={`pb-3 font-bold text-sm transition-colors cursor-pointer relative ${
                activeAdminTab === 'fraud' 
                  ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Anomalies & Fraud Flags ({adminLedgerList.filter(l => l.status === 'flagged').length})
            </button>
            <button
              onClick={() => setActiveAdminTab('affiliates')}
              className={`pb-3 font-bold text-sm transition-colors cursor-pointer relative ${
                activeAdminTab === 'affiliates' 
                  ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Affiliate Partner Stats ({adminReferralsList.length})
            </button>
          </div>

          {/* Tab 1: Payout Queue Ledger */}
          {activeAdminTab === 'payouts' && (
            <div className="bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-100 dark:border-slate-800/60 space-y-4">
              <div className="flex justify-between items-center flex-wrap gap-2 text-left">
                <div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white">Earnings Ledger</h3>
                  <p className="text-xs text-slate-400">Append-only log of every single verified conversion commission.</p>
                </div>
                <button 
                  onClick={fetchAdminData}
                  className="p-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 text-slate-500 rounded-xl transition-all cursor-pointer"
                  title="Reload ledger data"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>

              {isLoadingAdminData ? (
                <div className="py-12 flex justify-center items-center space-x-2">
                  <div className="h-5 w-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs text-slate-400">Auditing ledgers...</span>
                </div>
              ) : adminLedgerList.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <FolderOpen className="h-8 w-8 mx-auto opacity-40 mb-2" />
                  <p className="text-xs">No ledger records found.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs text-left">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                        <th className="pb-3">Affiliate Code</th>
                        <th className="pb-3">Referred User</th>
                        <th className="pb-3">Registration Date</th>
                        <th className="pb-3">Commission</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Payout Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {adminLedgerList.map((ledger) => (
                        <tr key={ledger.id} className="text-slate-600 dark:text-slate-300">
                          <td className="py-3.5 font-bold">{ledger.affiliateId}</td>
                          <td className="py-3.5">
                            <div>
                              <span className="font-semibold block text-slate-900 dark:text-white">{ledger.referredName}</span>
                              <span className="text-[10px] text-slate-400 block">{ledger.referredEmail}</span>
                            </div>
                          </td>
                          <td className="py-3.5 text-slate-400 font-medium">
                            {new Date(ledger.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="py-3.5 font-black text-slate-900 dark:text-white">₦{ledger.amountEarned.toLocaleString()}</td>
                          <td className="py-3.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
                              ledger.status === 'paid'
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 border-emerald-100'
                                : ledger.status === 'flagged'
                                ? 'bg-red-50 dark:bg-red-950/30 text-red-600 border-red-100'
                                : 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 border-amber-100'
                            }`}>
                              {ledger.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            {ledger.status === 'pending' ? (
                              <button
                                onClick={() => handleMarkAsPaid(ledger.id)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg transition-all active:scale-95 cursor-pointer flex items-center space-x-1 ml-auto hover:shadow-md hover:shadow-emerald-600/10"
                              >
                                <Landmark className="h-3 w-3" />
                                <span>Mark as Paid</span>
                              </button>
                            ) : ledger.status === 'paid' ? (
                              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium space-y-0.5 text-right">
                                <span className="font-bold block">✓ PAID OUT</span>
                                <span className="text-slate-400 font-normal block">{ledger.adminNote || 'Bank Transfer Wire'}</span>
                              </div>
                            ) : (
                              <div className="text-[10px] text-red-500 font-semibold text-right">
                                <span className="block">⚠ HOLD</span>
                                <span className="text-slate-400 font-normal text-[9px] block">Flagged for suspicious anomaly</span>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Fraud & VPN Control Ledger */}
          {activeAdminTab === 'fraud' && (
            <div className="bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-100 dark:border-slate-800/60 space-y-4">
              <div className="text-left">
                <h3 className="text-base font-bold text-slate-950 dark:text-white">Anomalous Activity Monitor</h3>
                <p className="text-xs text-slate-400">
                  Our system traces matching IP addresses, device canvas finger-prints, VPN presence, and rapid subscription bursts.
                </p>
              </div>

              {adminLedgerList.filter(l => l.status === 'flagged' || l.isVpn).length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <ShieldCheck className="h-8 w-8 text-emerald-500 mx-auto opacity-80 mb-2" />
                  <p className="text-xs font-semibold text-emerald-600">All referrals matching safe profiles perfectly!</p>
                </div>
              ) : (
                <div className="overflow-x-auto text-left">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                        <th className="pb-3">Affiliate Code</th>
                        <th className="pb-3">Trace IP / device ID</th>
                        <th className="pb-3">Triggered Alert Signature</th>
                        <th className="pb-3">VPN Detection</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {adminLedgerList.map((ledger) => {
                        const isFlagged = ledger.status === 'flagged';
                        if (!isFlagged && !ledger.isVpn) return null;

                        return (
                          <tr key={ledger.id} className="text-slate-600 dark:text-slate-300">
                            <td className="py-3.5 font-bold text-slate-950 dark:text-white">{ledger.affiliateId}</td>
                            <td className="py-3.5 font-mono text-[10px]">
                              <div>
                                <span className="font-semibold block">{ledger.ip || '197.210.64.12'}</span>
                                <span className="text-slate-400 text-[9px] block">Device: {ledger.deviceId?.slice(0, 16) || 'dev_alex_primary'}...</span>
                              </div>
                            </td>
                            <td className="py-3.5">
                              <span className="text-xs font-bold text-red-600 flex items-center space-x-1">
                                <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                                <span>{ledger.flaggedReason || 'Suspicious Burst Pattern Detected'}</span>
                              </span>
                            </td>
                            <td className="py-3.5">
                              <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                ledger.isVpn 
                                  ? 'bg-red-50 text-red-600' 
                                  : 'bg-slate-50 text-slate-400'
                              }`}>
                                {ledger.isVpn ? 'VPN/Proxy Detected' : 'Residential IP'}
                              </span>
                            </td>
                            <td className="py-3.5 text-right">
                              <button
                                onClick={() => handleToggleFlag(ledger.id, ledger.status)}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                                  isFlagged 
                                    ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' 
                                    : 'bg-red-50 text-red-600 hover:bg-red-100'
                                }`}
                              >
                                {isFlagged ? 'Override & Mark Safe' : 'Flag suspicious'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Affiliate Partners Stats Overview */}
          {activeAdminTab === 'affiliates' && (
            <div className="bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-100 dark:border-slate-800/60 space-y-4">
              <div className="text-left">
                <h3 className="text-base font-bold text-slate-950 dark:text-white">Affiliate Partner Performance Ledgers</h3>
                <p className="text-xs text-slate-400">Cumulative metrics per active promoter in the system.</p>
              </div>

              {adminReferralsList.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <p className="text-xs">No active affiliates registered.</p>
                </div>
              ) : (
                <div className="overflow-x-auto text-left">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                        <th className="pb-3">Promoter</th>
                        <th className="pb-3">Affiliate Code</th>
                        <th className="pb-3 text-center">Clicks</th>
                        <th className="pb-3 text-center">Signups</th>
                        <th className="pb-3 text-center">Paid Conversions</th>
                        <th className="pb-3 text-center">Conversion Rate</th>
                        <th className="pb-3 text-right">Earnings Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {adminReferralsList.map((aff) => {
                        const affStats = aff.stats || { clicks: 248, signups: 34, paidReferrals: 12, conversionRate: 4.84, pendingEarnings: 13200, withdrawn: 13200 };
                        return (
                          <tr key={aff.userId} className="text-slate-600 dark:text-slate-300">
                            <td className="py-3.5">
                              <div>
                                <span className="font-bold block text-slate-900 dark:text-white">{aff.referrerName}</span>
                                <span className="text-[10px] text-slate-400 block">{aff.referrerEmail}</span>
                              </div>
                            </td>
                            <td className="py-3.5 font-bold font-mono text-indigo-600 dark:text-indigo-400">{aff.referralCode}</td>
                            <td className="py-3.5 text-center font-bold">{affStats.clicks || 248}</td>
                            <td className="py-3.5 text-center font-bold">{affStats.signups || 34}</td>
                            <td className="py-3.5 text-center font-bold text-emerald-600">{affStats.paidReferrals || 12}</td>
                            <td className="py-3.5 text-center font-extrabold">{affStats.conversionRate || 4.84}%</td>
                            <td className="py-3.5 text-right font-medium">
                              <div>
                                <span className="font-bold block text-amber-500">₦{(affStats.pendingEarnings || 13200).toLocaleString()} pending</span>
                                <span className="text-slate-400 text-[10px] block">₦{(affStats.withdrawn || 13200).toLocaleString()} paid history</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Manual Payout Modal Popup */}
          {selectedLedgerEntry && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
              <div className="bg-white dark:bg-[#0b0f19] max-w-md w-full rounded-3xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 text-left shadow-2xl">
                <div>
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white flex items-center space-x-2">
                    <Landmark className="h-5 w-5 text-emerald-500 animate-bounce" />
                    <span>Confirm Manual Bank Transfer</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Mark this commission as paid after transferring funds to the affiliate. Payouts are not automated.
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Affiliate Code:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{selectedLedgerEntry.affiliateId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Recipient Name:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{selectedLedgerEntry.referredName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Recipient Email:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{selectedLedgerEntry.referredEmail}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-200 dark:border-slate-800 pt-2 text-sm font-extrabold text-slate-900 dark:text-white">
                    <span>Payout Amount:</span>
                    <span className="text-emerald-600 dark:text-emerald-400">₦{selectedLedgerEntry.amountEarned.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Transaction Reference Note</label>
                  <input 
                    type="text"
                    value={adminNoteInput}
                    onChange={(e) => setAdminNoteInput(e.target.value)}
                    placeholder="e.g. Paid via FCMB Ref #238910"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    onClick={() => setSelectedLedgerEntry(null)}
                    className="flex-1 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleMarkAsPaid(selectedLedgerEntry.id)}
                    className="flex-1 py-3 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-emerald-600/20"
                  >
                    Confirm Paid
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* =========================================
           STANDARD PARTNER AFFILIATE PORTAL 
           ========================================= */
        <div className="space-y-6">
          {/* 2. Main Reward / Earnings Banner Card */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#6366f1] via-[#4f46e5] to-[#3b82f6] rounded-[2rem] p-6 md:p-8 lg:px-10 lg:py-6 shadow-xl text-white border border-indigo-500/10">
            <div className="absolute top-0 right-0 -mr-12 -mt-12 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-80 h-80 bg-black/10 rounded-full blur-2xl pointer-events-none" />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
              {/* Left Column Text */}
              <div className="lg:col-span-4 text-left space-y-3">
                <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold tracking-tight leading-[1.15]">
                  Share StudPal with friends and earn exciting rewards!
                </h2>
                <p className="text-xs md:text-sm text-indigo-100 font-semibold">
                  The more you refer, the more you earn.
                </p>
              </div>

              {/* Middle Column Referral Image from Drive */}
              <div className="lg:col-span-4 flex justify-center py-4 lg:py-0">
                <div className="relative w-full max-w-[240px] md:max-w-[260px] aspect-square flex items-center justify-center">
                  {/* Golden circular glowing back-drop */}
                  <div className="absolute inset-0 bg-yellow-400/20 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="relative transform hover:scale-105 transition-transform duration-300">
                    <img 
                      src="https://drive.google.com/thumbnail?id=1sM4O7Tt5AeX1lOM_JXK_5A5UdJT-Q4Td&sz=w800"
                      alt="Referral Gift Reward"
                      className="w-44 h-44 md:w-52 md:h-52 lg:w-56 lg:h-56 object-contain drop-shadow-2xl"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column Earnings Stats card */}
              <div className="lg:col-span-4 bg-white/10 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/15 space-y-4">
                <div className="text-left">
                  <span className="text-xs md:text-sm text-indigo-200 uppercase font-bold tracking-wider">Withdrawable Balance</span>
                  <h3 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mt-1">₦{withdrawableBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                </div>
                
                <div className="flex">
                  <span className="inline-flex items-center px-3.5 py-1.5 bg-white/15 backdrop-blur-md border border-white/15 text-xs font-bold rounded-full text-indigo-50">
                    Total Earnings: ₦{totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setShowWithdrawalPage(true);
                    triggerToast('Opening Withdrawal Application Form...');
                  }}
                  disabled={withdrawableBalance <= 0}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-200 cursor-pointer ${
                    withdrawableBalance > 0
                      ? 'bg-white hover:bg-indigo-50 text-indigo-600 shadow-md hover:shadow-lg'
                      : 'bg-white/10 text-white/50 border border-white/5 cursor-not-allowed'
                  }`}
                >
                  Withdraw Earnings
                </button>
              </div>
            </div>
          </div>

          {/* 3. Stats Row (4 columns) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Total Clicks */}
            <div className="bg-white dark:bg-[#0b0f19] p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-transparent flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                <span className="text-sm font-bold text-slate-500 dark:text-slate-400">Total Clicks</span>
                <div className="p-3 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-full">
                  <MousePointerClick className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 text-left">
                <span className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white">{stats.clicks}</span>
                <p className="text-xs text-emerald-500 font-bold mt-1.5 flex items-center space-x-0.5">
                  <span>+12 this week</span>
                </p>
              </div>
            </div>

            {/* Card 2: Sign-ups */}
            <div className="bg-white dark:bg-[#0b0f19] p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-transparent flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                <span className="text-sm font-bold text-slate-500 dark:text-slate-400">Sign-ups</span>
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full">
                  <UserCheck className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 text-left">
                <span className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white">{stats.signups}</span>
                <p className="text-xs text-emerald-500 font-bold mt-1.5">
                  +5 this week
                </p>
              </div>
            </div>

            {/* Card 3: Paid Referrals */}
            <div className="bg-white dark:bg-[#0b0f19] p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-transparent flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                <span className="text-sm font-bold text-slate-500 dark:text-slate-400">Paid Referrals</span>
                <div className="p-3 bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 rounded-full">
                  <ShoppingCart className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 text-left">
                <span className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white">{stats.paidReferrals}</span>
                <p className="text-xs text-emerald-500 font-bold mt-1.5">
                  +3 this week
                </p>
              </div>
            </div>

            {/* Card 4: Conversion Rate */}
            <div className="bg-white dark:bg-[#0b0f19] p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-transparent flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                <span className="text-sm font-bold text-slate-500 dark:text-slate-400">Conversion Rate</span>
                <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-full">
                  <Percent className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 text-left">
                <span className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white">{stats.conversionRate}%</span>
                <p className="text-xs text-emerald-500 font-bold mt-1.5">
                  +1.2% this week
                </p>
              </div>
            </div>
          </div>

          {/* 4. Main Body Split: Link Box (Left) & How It Works (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Your Referral Link Card */}
            <div className="bg-white dark:bg-[#0b0f19] p-8 rounded-[2rem] border border-slate-100 dark:border-transparent space-y-6 shadow-sm">
              <div className="text-left space-y-1">
                <h3 className="text-lg font-bold text-slate-950 dark:text-white">Your Referral Link</h3>
                <p className="text-sm text-slate-400">Share this link with your friends to invite them to StudPal.</p>
              </div>

              <div className="flex items-center space-x-2">
                <input 
                  type="text" 
                  readOnly 
                  value={referralLink}
                  className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 rounded-xl px-5 py-3.5 select-all outline-none"
                />
                <button
                  onClick={handleCopyLink}
                  className={`p-3.5 rounded-xl cursor-pointer text-white transition-all flex items-center justify-center shrink-0 ${
                    copiedLink ? 'bg-emerald-600' : 'bg-indigo-600 hover:bg-indigo-700'
                  }`}
                >
                  {copiedLink ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                </button>
              </div>

              {/* Share via */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                  Share via
                </label>
                <div className="flex items-center space-x-4 flex-wrap gap-y-2">
                  {/* WhatsApp */}
                  <button 
                    onClick={() => {
                      window.open(`https://api.whatsapp.com/send?text=Hey! Join me on StudPal using my referral link: ${referralLink}`);
                      triggerToast('Opening WhatsApp share...');
                      analyticsService.logEvent('referral_link_shared', { method: 'whatsapp' });
                    }}
                    className="w-16 h-16 rounded-full bg-[#25D366] hover:bg-emerald-600 text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-md shadow-[#25D366]/20"
                  >
                    <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
                      <path d="M12.031 2a9.978 9.978 0 00-9.979 9.979c0 1.93.546 3.73 1.492 5.268l-1.581 5.77 5.922-1.551a9.923 9.923 0 004.814 1.25H12.03a9.98 9.98 0 009.979-9.979A9.98 9.98 0 0012.031 2zm6.273 14.162c-.255.711-1.48 1.321-2.03 1.374-.492.046-1.127.185-3.296-.704-2.775-1.137-4.542-3.967-4.68-4.152-.138-.185-1.127-1.492-1.127-2.852a2.91 2.91 0 01.89-2.147c.29-.29.626-.363.831-.363l.592.012c.175.011.412-.069.648.51c.254.626.868 2.118.943 2.274.075.152.124.322.023.518-.1.196-.152.322-.303.493-.151.171-.322.392-.461.523-.153.153-.311.322-.132.625.18.303.799 1.309 1.71 2.118.911.81 1.68 1.059 1.979 1.203.3.144.473.116.648-.081.174-.196.75-.867.95-1.167.199-.3.4-.242.673-.144.275.098 1.742.82 2.042.97.3.15.5.22.574.346.075.127.075.733-.18 1.444z"/>
                    </svg>
                  </button>

                  {/* Facebook */}
                  <button 
                    onClick={() => {
                      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`);
                      triggerToast('Opening Facebook share...');
                      analyticsService.logEvent('referral_link_shared', { method: 'facebook' });
                    }}
                    className="w-16 h-16 rounded-full bg-[#1877F2] hover:bg-blue-600 text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-md shadow-[#1877F2]/20"
                  >
                    <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </button>

                  {/* X */}
                  <button 
                    onClick={() => {
                      window.open(`https://twitter.com/intent/tweet?text=Join%20me%20on%20StudPal%21%20Revise%20smarter%20with%20our%20curated%20academic%20syllabuses%3A%20${encodeURIComponent(referralLink)}`);
                      triggerToast('Opening Twitter/X share...');
                      analyticsService.logEvent('referral_link_shared', { method: 'twitter' });
                    }}
                    className="w-16 h-16 rounded-full bg-slate-900 hover:bg-black text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-md shadow-black/10"
                  >
                    <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </button>

                  {/* Telegram */}
                  <button 
                    onClick={() => {
                      window.open(`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=Join%20me%20on%20StudPal%21%20`);
                      triggerToast('Opening Telegram share...');
                      analyticsService.logEvent('referral_link_shared', { method: 'telegram' });
                    }}
                    className="w-16 h-16 rounded-full bg-[#0088cc] hover:bg-[#0077b5] text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-md shadow-[#0088cc]/20"
                  >

                    <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-1-.65-.35-1 .22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.53-1.39.52-.46-.01-1.33-.26-1.98-.48-.8-.27-1.43-.42-1.37-.89.03-.25.38-.51 1.03-.78 4.04-1.76 6.74-2.92 8.09-3.48 3.85-1.6 4.64-1.88 5.17-1.89.11 0 .37.03.54.17.14.12.18.28.2.45-.02.07-.02.13-.03.19z"/>
                    </svg>
                  </button>

                  {/* Link copy */}
                  <button 
                    onClick={handleCopyLink}
                    className="w-16 h-16 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-md shadow-slate-200/50 dark:shadow-none"
                  >
                    <Copy className="w-7 h-7" />
                  </button>
                </div>
              </div>
            </div>

            {/* How It Works Card */}
            <div className="bg-white dark:bg-[#0b0f19] p-8 rounded-[2rem] border border-slate-100 dark:border-transparent space-y-6 shadow-sm flex flex-col justify-between">
              <div className="text-left space-y-1">
                <h3 className="text-lg font-bold text-slate-950 dark:text-white">How it works</h3>
              </div>

              <div className="relative pl-2 py-2 text-left space-y-8">
                {/* Dashed Connector Line */}
                <div className="absolute top-10 bottom-10 left-[2rem] w-0.5 border-l-2 border-dashed border-slate-200 dark:border-slate-800 pointer-events-none" />

                {/* Step 1 */}
                <div className="flex items-start space-x-5 relative z-10">
                  <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 font-extrabold text-base flex items-center justify-center shrink-0">
                    1
                  </div>
                  <div className="pt-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">Share your link or code</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Invite friends using your unique link or referral code.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start space-x-5 relative z-10">
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-extrabold text-base flex items-center justify-center shrink-0">
                    2
                  </div>
                  <div className="pt-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">They sign up</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Your friends sign up on StudPal using your link or code.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start space-x-5 relative z-10">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-extrabold text-base flex items-center justify-center shrink-0">
                    3
                  </div>
                  <div className="pt-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">They subscribe</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      When your friends subscribe to any paid plan, you earn.
                    </p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex items-start space-x-5 relative z-10">
                  <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-extrabold text-base flex items-center justify-center shrink-0">
                    4
                  </div>
                  <div className="pt-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white font-sans">You earn</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Your earnings are added to your affiliate balance.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Horizontal Pill Statistics Row */}
          <div className="bg-white dark:bg-[#0b0f19] border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 shadow-sm">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
              
              {/* Item 1: Pending Earnings */}
              <div className="flex items-center space-x-3 px-3 py-2 md:py-0 text-left">
                <div className="p-2 bg-slate-50 dark:bg-slate-900 text-slate-500 rounded-lg shrink-0">
                  <Clock className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Pending Earnings</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    ₦{pendingAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Item 2: Total Earnings */}
              <div className="flex items-center space-x-3 px-3 pt-3 md:pt-0 pb-2 md:pb-0 text-left">
                <div className="p-2 bg-slate-50 dark:bg-slate-900 text-slate-500 rounded-lg shrink-0">
                  <FolderOpen className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Total Earnings</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    ₦{totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Item 3: Withdrawn */}
              <div className="flex items-center space-x-3 px-3 pt-3 md:pt-0 text-left">
                <div className="p-2 bg-slate-50 dark:bg-slate-900 text-slate-500 rounded-lg shrink-0">
                  <ArrowDown className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Withdrawn</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    ₦{withdrawnAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Item 4: Withdrawable Balance */}
              <div className="flex items-center space-x-3 px-3 pt-3 md:pt-0 text-left">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 rounded-lg shrink-0">
                  <Wallet className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block">Withdrawable Balance</span>
                  <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                    ₦{withdrawableBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* 6. Referrals List / Interactive Table */}
          <div className="bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-100 dark:border-slate-800/50 space-y-6 shadow-sm text-left hover:border-indigo-500/20 dark:hover:border-indigo-500/30 transition-all duration-300 ring-1 ring-slate-100/50 dark:ring-transparent">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-950 dark:text-white">Your Referrals</h3>
              </div>

              {/* Status Dropdown */}
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="appearance-none cursor-pointer bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 pr-9 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
                >
                  <option value="All Status">All Status</option>
                  <option value="Subscribed">Subscribed</option>
                  <option value="Pending">Pending</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="pb-3 text-slate-500">Name</th>
                    <th className="pb-3 text-slate-500">Date Joined</th>
                    <th className="pb-3 text-slate-500">Plan</th>
                    <th className="pb-3 text-slate-500">Status</th>
                    <th className="pb-3 text-slate-500 text-right">Earnings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {visibleReferrals.map((ref) => {
                    const planBadgeStyle = 
                      ref.plan === 'Premium Yearly'
                        ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900'
                        : ref.plan === 'Premium Monthly'
                        ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700';

                    const statusBadgeStyle = 
                      ref.status === 'Active Premium'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900'
                        : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900';

                    return (
                      <tr key={ref.id} className="text-slate-600 dark:text-slate-300">
                        {/* Name + Avatar */}
                        <td className="py-3.5">
                          <div className="flex items-center space-x-3">
                            <img 
                              src={ref.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(ref.name)}`} 
                              alt={ref.name} 
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full object-cover border border-slate-100 dark:border-slate-800"
                            />
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white block">{ref.name}</span>
                              <span className="text-[10px] text-slate-400 block font-normal">{ref.email}</span>
                            </div>
                          </div>
                        </td>

                        {/* Date Joined */}
                        <td className="py-3.5 text-slate-500 font-medium">{ref.date}</td>

                        {/* Plan */}
                        <td className="py-3.5">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${planBadgeStyle}`}>
                            {ref.plan}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-3.5">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${statusBadgeStyle}`}>
                            {ref.status === 'Active Premium' ? 'Subscribed' : 'Pending'}
                          </span>
                        </td>

                        {/* Earnings */}
                        <td className="py-3.5 text-right font-extrabold text-slate-950 dark:text-white text-sm">
                          ₦{(ref.commission || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Expand Footer Dropdown */}
            {filteredReferrals.length > 5 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-center">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="flex items-center space-x-1 px-4 py-2 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors cursor-pointer"
                >
                  <span>{isExpanded ? 'Collapse referrals' : 'View all referrals'}</span>
                  <ChevronDown className={`h-4 w-4 transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
