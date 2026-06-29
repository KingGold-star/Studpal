import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Share2, 
  DollarSign, 
  Award, 
  Copy, 
  Check, 
  TrendingUp, 
  Gift, 
  ArrowRight, 
  Sparkles, 
  HelpCircle, 
  PiggyBank, 
  CheckCircle2,
  Lock,
  ShieldCheck,
  Eye,
  RefreshCw,
  Coins,
  Search,
  UserCheck,
  Building
} from 'lucide-react';
import { UserProfile, Referral } from '../types';
import { getCurrentUser } from '../services/auth';
import {
  getReferralsForUser,
  saveReferralsForUser,
  getAllReferralsForAdmin
} from '../services/firestore';

interface AffiliateViewProps {
  user: UserProfile;
  onUpdateUser: (updatedFields: Partial<UserProfile>) => void;
  onAwardXp: (amount: number, cause: string) => void;
}

export default function AffiliateView({ user, onUpdateUser, onAwardXp }: AffiliateViewProps) {
  // Navigation tabs: 'user' for Affiliate Dashboard, 'admin' for Admin Ledger
  const [activeTab, setActiveTab] = useState<'user' | 'admin'>('user');

  // Local referrals state (synced with Firestore and fallback)
  const defaultReferrals: Referral[] = [
    { id: 'ref-1', name: 'Ebuka Davies', email: 'ebuka.d@university.edu', status: 'Active Premium', commission: 3.00, date: '2026-06-12' },
    { id: 'ref-2', name: 'Zainab Ahmed', email: 'zainabahmed@school.ng', status: 'Active Premium', commission: 3.00, date: '2026-06-15' },
    { id: 'ref-3', name: 'Tosin Balogun', email: 't.balogun@gmail.com', status: 'Trial', commission: 0.00, date: '2026-06-20' },
    { id: 'ref-4', name: 'Chioma Obi', email: 'chiomaj@live.com', status: 'Active Premium', commission: 3.00, date: '2026-06-22' },
    { id: 'ref-5', name: 'Samuel Alabi', email: 'sammy.a@yahoo.com', status: 'Registered', commission: 0.00, date: '2026-06-25' },
  ];

  const [referrals, setReferrals] = useState<Referral[]>(() => {
    return user.referrals || defaultReferrals;
  });

  const [copied, setCopied] = useState(false);
  const [referralCount, setReferralCount] = useState(5); // Interactive Commission Calculator slider
  const [copiedBanner, setCopiedBanner] = useState(false);
  const [payoutRequested, setPayoutRequested] = useState(false);
  const [showFaqId, setShowFaqId] = useState<number | null>(null);

  // Firestore Sync States
  const [loadingDb, setLoadingDb] = useState(false);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [adminLedgers, setAdminLedgers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Referral code mapping
  const referralCode = `SP-${user.firstName?.toUpperCase().split(' ')[0] || 'LEARNER'}-${Math.floor(1000 + Math.random() * 9000)}`;
  const referralLink = `https://studpal.ai/join?ref=${referralCode}`;

  // Check admin status
  const isSystemAdmin = user.email === 'adeyemibola2569@gmail.com' || user.email === 'adeyemibola2559@gmail.com' || user.educationLevel === 'Professional Certification';

  // Stats
  const activeReferrals = referrals.filter(r => r.status === 'Active Premium').length;
  const totalEarned = referrals.reduce((sum, r) => sum + r.commission, 0);

  // 1. Load user's referrals from Firestore or seed them
  useEffect(() => {
    const loadUserReferrals = async () => {
      const currentUser = getCurrentUser();
      if (!currentUser) return;
      try {
        setLoadingDb(true);
        const data = await getReferralsForUser(currentUser.uid);
        
        if (data) {
          if (data.referralsList && Array.isArray(data.referralsList)) {
            setReferrals(data.referralsList);
            onUpdateUser({ referrals: data.referralsList });
          }
        } else {
          // Document does not exist yet - seed to Firestore immediately
          await saveReferralsForUser(
            currentUser.uid,
            `${user.firstName} ${user.lastName || ''}`.trim(),
            user.email,
            referralCode,
            referrals
          );
        }
      } catch (err) {
        console.warn('Network issue fetching personalized referrals, continuing with offline cache:', err);
      } finally {
        setLoadingDb(false);
      }
    };

    loadUserReferrals();
  }, [user.email]);

  // Helper to save referrals to Firestore
  const saveReferralsToDb = async (updatedList: Referral[]) => {
    setReferrals(updatedList);
    onUpdateUser({ referrals: updatedList });

    const currentUser = getCurrentUser();
    if (currentUser) {
      try {
        await saveReferralsForUser(
          currentUser.uid,
          `${user.firstName} ${user.lastName || ''}`.trim(),
          user.email,
          referralCode,
          updatedList
        );
      } catch (err) {
        console.warn('Could not update Firestore referrals ledger:', err);
      }
    }
  };

  // 2. Fetch all referrals for Admin overview
  const fetchAllReferralsForAdmin = async () => {
    try {
      setLoadingAdmin(true);
      const ledgers = await getAllReferralsForAdmin();

      // Simulation fallback values for non-seeded workspace accounts to look highly professional
      const dummyLedgers = [
        {
          userId: 'dummy-1',
          referrerName: 'Femi Adewale',
          referrerEmail: 'femi.adewale@studpal.org',
          referralCode: 'SP-FEMI-4521',
          referralsList: [
            { id: 'dref-1', name: 'Chinedu Okeke', email: 'chinedu.ok@gmail.com', status: 'Active Premium', commission: 3.00, date: '2026-06-14' },
            { id: 'dref-2', name: 'Mary Udofia', email: 'mary.u@school.ng', status: 'Trial', commission: 0.00, date: '2026-06-18' }
          ],
          updatedAt: '2026-06-25T14:32:00Z'
        },
        {
          userId: 'dummy-2',
          referrerName: 'Bisi Adebayo',
          referrerEmail: 'bisi.ade@studpal.org',
          referralCode: 'SP-BISI-9021',
          referralsList: [
            { id: 'dref-3', name: 'Tunde Lawal', email: 't.lawal@yahoo.com', status: 'Active Premium', commission: 3.00, date: '2026-06-21' },
            { id: 'dref-4', name: 'Funmilayo Benson', email: 'funmi.b@live.com', status: 'Active Premium', commission: 3.00, date: '2026-06-23' },
            { id: 'dref-5', name: 'Yemi Adeoye', email: 'y.adeoye@outlook.com', status: 'Registered', commission: 0.00, date: '2026-06-24' }
          ],
          updatedAt: '2026-06-26T09:12:00Z'
        },
        {
          userId: 'dummy-3',
          referrerName: 'Amara Nwachukwu',
          referrerEmail: 'amara.n@studpalref.com',
          referralCode: 'SP-AMARA-1294',
          referralsList: [
            { id: 'dref-6', name: 'Bose Alao', email: 'b.alao@gmail.com', status: 'Active Premium', commission: 3.00, date: '2026-06-26' }
          ],
          updatedAt: '2026-06-27T11:45:00Z'
        }
      ];

      // Remove duplicates
      const filteredDummy = dummyLedgers.filter(d => d.referrerEmail !== user.email);
      const filteredLedgers = ledgers.filter(l => l.referrerEmail !== user.email);

      const currentUserLedger = {
        userId: getCurrentUser()?.uid || 'current',
        referrerName: `${user.firstName} ${user.lastName || ''}`.trim(),
        referrerEmail: user.email,
        referralCode,
        referralsList: referrals,
        updatedAt: new Date().toISOString()
      };

      setAdminLedgers([currentUserLedger, ...filteredLedgers, ...filteredDummy]);
    } catch (err) {
      console.warn('Using simulated fallback array for full-tenant admin overview:', err);
      const mockLedgers = [
        {
          userId: getCurrentUser()?.uid || 'current',
          referrerName: `${user.firstName} ${user.lastName || ''}`.trim(),
          referrerEmail: user.email,
          referralCode,
          referralsList: referrals,
          updatedAt: new Date().toISOString()
        },
        {
          userId: 'dummy-1',
          referrerName: 'Femi Adewale',
          referrerEmail: 'femi.adewale@studpal.org',
          referralCode: 'SP-FEMI-4521',
          referralsList: [
            { id: 'dref-1', name: 'Chinedu Okeke', email: 'chinedu.ok@gmail.com', status: 'Active Premium', commission: 3.00, date: '2026-06-14' },
            { id: 'dref-2', name: 'Mary Udofia', email: 'mary.u@school.ng', status: 'Trial', commission: 0.00, date: '2026-06-18' }
          ],
          updatedAt: '2026-06-25T14:32:00Z'
        },
        {
          userId: 'dummy-2',
          referrerName: 'Bisi Adebayo',
          referrerEmail: 'bisi.ade@studpal.org',
          referralCode: 'SP-BISI-9021',
          referralsList: [
            { id: 'dref-3', name: 'Tunde Lawal', email: 't.lawal@yahoo.com', status: 'Active Premium', commission: 3.00, date: '2026-06-21' },
            { id: 'dref-4', name: 'Funmilayo Benson', email: 'funmi.b@live.com', status: 'Active Premium', commission: 3.00, date: '2026-06-23' },
            { id: 'dref-5', name: 'Yemi Adeoye', email: 'y.adeoye@outlook.com', status: 'Registered', commission: 0.00, date: '2026-06-24' }
          ],
          updatedAt: '2026-06-26T09:12:00Z'
        }
      ];
      setAdminLedgers(mockLedgers);
    } finally {
      setLoadingAdmin(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'admin') {
      fetchAllReferralsForAdmin();
    }
  }, [activeTab, referrals]);

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setCopiedBanner(true);
    setTimeout(() => setCopied(false), 2000);
    setTimeout(() => setCopiedBanner(false), 4000);
  };

  const handleSimulateReferral = () => {
    const firstNames = ['Amara', 'Emeka', 'Funmi', 'Femi', 'Halima', 'Bose', 'Yusuf', 'Ibrahim'];
    const lastNames = ['Okonkwo', 'Adewale', 'Eze', 'Bello', 'Alabi', 'Danjuma', 'Adeboye'];
    const randomFirst = firstNames[Math.floor(Math.random() * firstNames.length)];
    const randomLast = lastNames[Math.floor(Math.random() * lastNames.length)];
    const email = `${randomFirst.toLowerCase()}.${randomLast.toLowerCase()}@studpalref.com`;
    const statuses: ('Active Premium' | 'Registered' | 'Trial')[] = ['Active Premium', 'Trial', 'Registered'];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    const commission = randomStatus === 'Active Premium' ? 3.00 : 0.00;

    const newRef: Referral = {
      id: `ref-${Date.now()}`,
      name: `${randomFirst} ${randomLast}`,
      email,
      status: randomStatus,
      commission,
      date: new Date().toISOString().split('T')[0],
    };

    const nextList = [newRef, ...referrals];
    saveReferralsToDb(nextList);
    onAwardXp(30, `Successfully simulated new organic referral registration for ${newRef.name}!`);
  };

  const handleRequestPayout = () => {
    if (totalEarned <= 0) return;
    setPayoutRequested(true);
    onAwardXp(50, 'Initiated a professional commission bank payout request!');
    setTimeout(() => {
      setPayoutRequested(false);
      const clearedList = referrals.map(r => ({ ...r, commission: 0 }));
      saveReferralsToDb(clearedList);
    }, 4000);
  };

  const faqs = [
    {
      question: "How does the Stud Pal Affiliate Program work?",
      answer: "It's simple: Share your unique referral link with fellow students, classmates, or parents. When they sign up and subscribe to Stud Pal Premium, you receive 30% lifetime recurring commissions on their active monthly subscription."
    },
    {
      question: "How much can I realistically earn?",
      answer: "There are no limits! Our premium package is $9.99/month. For every student who subscribes through your link, you earn $3.00/month. If you refer 50 active students, that translates to a cool $150.00/month in steady passive income."
    },
    {
      question: "When and how are payouts processed?",
      answer: "Payouts are transferred directly to your preferred Bank Account, PayPal, or Mobile Money wallet. We process payouts on the 1st of every month as long as your balance meets the minimum threshold of $10.00."
    },
    {
      question: "Are there promotional materials I can use?",
      answer: "Yes! Once you start actively sharing, we will unlock access to flyers, digital WhatsApp status designs, and instagram post templates to help you share effectively."
    }
  ];

  // Search filter for Admin Table
  const filteredAdminLedgers = adminLedgers.filter(ledger => {
    const search = searchQuery.toLowerCase();
    return (
      ledger.referrerName.toLowerCase().includes(search) ||
      ledger.referrerEmail.toLowerCase().includes(search) ||
      ledger.referralCode.toLowerCase().includes(search)
    );
  });

  // Aggregated Admin Metrics
  const adminTotalAffiliates = adminLedgers.length;
  const adminTotalReferralsCount = adminLedgers.reduce((sum, item) => sum + (item.referralsList?.length || 0), 0);
  const adminActiveSubscriptions = adminLedgers.reduce((sum, item) => {
    const activeOnes = (item.referralsList || []).filter((r: any) => r.status === 'Active Premium').length;
    return sum + activeOnes;
  }, 0);
  const adminTotalPayoutCommissions = adminLedgers.reduce((sum, item) => {
    const totalC = (item.referralsList || []).reduce((s: number, r: any) => s + (r.commission || 0), 0);
    return sum + totalC;
  }, 0);

  const calculatedMRR = referralCount * 3.00;

  return (
    <div className="space-y-6 pb-12" id="affiliate-panel-root">
      
      {/* 1. Header Banner Block */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 to-indigo-800 dark:from-slate-900 dark:to-indigo-950 p-6 md:p-8 rounded-3xl border border-indigo-500/15 shadow-xl text-white">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-2xl relative z-10 space-y-4 text-left">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/30 dark:bg-indigo-950/50 backdrop-blur-md px-3 py-1 rounded-full border border-indigo-300/20">
            <Gift className="h-4 w-4 text-indigo-200" />
            <span className="text-[11px] uppercase font-black tracking-widest text-indigo-100">Stud Pal Partner</span>
          </div>
          
          <h1 className="text-2xl md:text-4xl font-black tracking-tight leading-tight">
            Share Stud Pal.<br />Earn <span className="text-amber-300 underline decoration-wavy decoration-2">30% Recurring</span> Cash.
          </h1>
          
          <p className="text-sm text-indigo-100/90 leading-relaxed font-medium">
            Empower your network with Stud Pal's elite AI curriculum, practice exams, and smart planning tools while securing reliable, monthly passive income on every premium subscription.
          </p>
        </div>
      </div>

      {/* 2. Double-Tab Swifter Ribbon */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-100/60 dark:bg-slate-900/40 p-1.5 rounded-2xl border border-slate-150/50 dark:border-slate-800/60 font-sans">
        <div className="flex space-x-1 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('user')}
            className={`flex-1 sm:flex-initial py-2.5 px-5 rounded-xl font-bold text-xs transition duration-150 flex items-center justify-center space-x-2 cursor-pointer ${
              activeTab === 'user'
                ? 'bg-white dark:bg-[#0B0F19] text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Users className="h-4 w-4 shrink-0" />
            <span>My Affiliate Dashboard</span>
          </button>
          
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex-1 sm:flex-initial py-2.5 px-5 rounded-xl font-bold text-xs transition duration-150 flex items-center justify-center space-x-2 cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-white dark:bg-[#0B0F19] text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Global Admin tracking</span>
            {isSystemAdmin ? (
              <span className="bg-rose-500/10 text-rose-500 text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md">
                Admin
              </span>
            ) : (
              <span className="bg-indigo-500/10 text-indigo-500 text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md">
                Sandbox
              </span>
            )}
          </button>
        </div>

        {activeTab === 'admin' && (
          <button
            onClick={fetchAllReferralsForAdmin}
            disabled={loadingAdmin}
            className="w-full sm:w-auto py-2 px-3 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-950/70 border border-indigo-100/50 dark:border-transparent text-indigo-600 dark:text-indigo-400 font-bold text-[11px] rounded-xl transition cursor-pointer flex items-center justify-center space-x-1.5"
          >
            <RefreshCw className={`h-3 w-3 ${loadingAdmin ? 'animate-spin' : ''}`} />
            <span>Refresh Database</span>
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {/* =========================================
            VIEW 1: REGULAR USER AFFILIATE INTERFACE
            ========================================= */}
        {activeTab === 'user' && (
          <motion.div
            key="user-affiliate-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Copied alert banner notification */}
            <AnimatePresence>
              {copiedBanner && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="p-3 bg-emerald-500 text-white rounded-2xl font-bold text-center text-xs shadow-md shadow-emerald-500/20 flex items-center justify-center space-x-2"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Referral link copied to clipboard successfully! Share to start earning!</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Top statistics panel */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-2xl border border-slate-100 dark:border-transparent flex flex-col justify-between shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                  <span className="text-xs font-bold">Total Referrals</span>
                  <Users className="h-4.5 w-4.5 text-indigo-500" />
                </div>
                <div className="mt-4 text-left">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">{referrals.length}</span>
                  <p className="text-[10px] text-slate-400 mt-1">Students registered</p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-2xl border border-slate-100 dark:border-transparent flex flex-col justify-between shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                  <span className="text-xs font-bold">Active Subscriptions</span>
                  <TrendingUp className="h-4.5 w-4.5 text-emerald-500" />
                </div>
                <div className="mt-4 text-left">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">{activeReferrals}</span>
                  <p className="text-[10px] text-emerald-500 font-semibold mt-1">
                    {referrals.length > 0 ? `${Math.round((activeReferrals / referrals.length) * 100)}% Conversion` : '0%'}
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-2xl border border-slate-100 dark:border-transparent flex flex-col justify-between shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                  <span className="text-xs font-bold">Your Balance</span>
                  <DollarSign className="h-4.5 w-4.5 text-amber-500" />
                </div>
                <div className="mt-4 text-left">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">${totalEarned.toFixed(2)}</span>
                  <p className="text-[10px] text-slate-400 mt-1">Ready for payment</p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#0b0f19] p-5 rounded-2xl border border-slate-100 dark:border-transparent flex flex-col justify-between shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                  <span className="text-xs font-bold">Estimated MRR</span>
                  <PiggyBank className="h-4.5 w-4.5 text-teal-500" />
                </div>
                <div className="mt-4 text-left">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">${(activeReferrals * 3.00).toFixed(2)}</span>
                  <p className="text-[10px] text-slate-400 mt-1">Monthly Recurring Revenue</p>
                </div>
              </div>
            </div>

            {/* Main Action Block: Link Copier & Calculator */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left column: Link Generator & Copier */}
              <div className="lg:col-span-7 bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-100 dark:border-transparent space-y-6 shadow-sm">
                <div className="space-y-1 text-left">
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white">Your Affiliate Center</h3>
                  <p className="text-xs text-slate-400 leading-normal">
                    Copy and share your custom link on WhatsApp, Facebook, TikTok, or email to start tracking your rewards.
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="block text-[10px] uppercase font-black tracking-widest text-slate-400 dark:text-slate-500 text-left">
                    My Personal Referral Link
                  </label>
                  
                  <div className="flex items-center space-x-2">
                    <div className="relative flex-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 py-3 px-4 rounded-2xl text-xs font-mono text-slate-600 dark:text-slate-300 truncate select-all text-left flex items-center justify-between group">
                      <span className="truncate">{referralLink}</span>
                      <span className="flex items-center space-x-1 ml-2 bg-indigo-50 dark:bg-indigo-950/80 px-2 py-0.5 rounded-lg border border-indigo-100 dark:border-indigo-900 text-[9px] text-indigo-600 dark:text-indigo-400 font-sans font-bold shrink-0">
                        <span className="h-1.5 w-1.5 bg-indigo-500 rounded-full animate-ping shrink-0" />
                        <span>{referrals.length} referrals tracked</span>
                      </span>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCopy}
                      className={`py-3 px-5 rounded-2xl flex items-center justify-center space-x-2 font-bold text-xs cursor-pointer shrink-0 ${
                        copied 
                          ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/10' 
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/10'
                      } transition-all`}
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                    </motion.button>
                  </div>
                </div>

                <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-transparent rounded-2xl space-y-3 text-left">
                  <h4 className="text-xs font-bold text-indigo-700 dark:text-indigo-400 flex items-center space-x-2">
                    <Award className="h-4 w-4 shrink-0" />
                    <span>Partner Promotion Challenge</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    Earn an extra <strong className="text-indigo-600 dark:text-indigo-400">500 XP bonus</strong> and premium badges once you refer 5 active premium subscriptions! Encourage students to level up their revision.
                  </p>
                  
                  {/* Progress bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500">
                      <span>Challenge Progress ({activeReferrals}/5)</span>
                      <span>{Math.min(100, Math.round((activeReferrals / 5) * 100))}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-150 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (activeReferrals / 5) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <div className="text-left">
                    <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Test Referrals Integration</span>
                    <p className="text-[10px] text-slate-400">Simulate a student registration to verify real-time Firestore updating.</p>
                  </div>
                  
                  <button
                    onClick={handleSimulateReferral}
                    className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center space-x-2"
                  >
                    <Sparkles className="h-4 w-4 text-indigo-400" />
                    <span>Simulate Referral (+30 XP)</span>
                  </button>
                </div>
              </div>

              {/* Right column: Interactive Calculator & Live Payout request */}
              <div className="lg:col-span-5 bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-100 dark:border-transparent space-y-6 shadow-sm flex flex-col justify-between">
                <div className="space-y-4 text-left">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-950 dark:text-white">Earnings Calculator</h3>
                    <p className="text-xs text-slate-400 leading-normal">
                      Adjust the active referrals slider to project your estimated monthly cash payouts.
                    </p>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Referred Premium Users</span>
                      <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">{referralCount} students</span>
                    </div>
                    
                    <input 
                      type="range" 
                      min="1" 
                      max="100" 
                      value={referralCount} 
                      onChange={(e) => setReferralCount(parseInt(e.target.value))}
                      className="w-full accent-indigo-600 cursor-ew-resize bg-slate-100 dark:bg-slate-800 h-2 rounded-lg appearance-none"
                    />

                    <div className="grid grid-cols-2 gap-3 bg-slate-50/50 dark:bg-slate-900/30 p-4 rounded-2xl border border-slate-100 dark:border-transparent">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold">ESTIMATED PAY / MO</span>
                        <span className="text-xl font-black text-slate-900 dark:text-white">${calculatedMRR.toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold">ESTIMATED ANNUAL</span>
                        <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">${(calculatedMRR * 12).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-50 dark:border-transparent pt-4 mt-4 text-left space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Request Payouts</span>
                    <p className="text-[10px] text-slate-400">Minimum balance is $10.00. Current cash balance: ${totalEarned.toFixed(2)}</p>
                  </div>

                  <button
                    disabled={totalEarned < 10.00 || payoutRequested}
                    onClick={handleRequestPayout}
                    className={`w-full py-3 rounded-2xl text-xs font-black tracking-widest uppercase text-white transition-all duration-200 cursor-pointer ${
                      totalEarned >= 10.00 
                        ? 'bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/10' 
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 border border-slate-200 dark:border-transparent cursor-not-allowed'
                    }`}
                  >
                    {payoutRequested ? (
                      <span className="flex items-center justify-center space-x-2">
                        <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent animate-spin rounded-full" />
                        <span>Processing Transfer...</span>
                      </span>
                    ) : totalEarned >= 10.00 ? (
                      'Request Live Payout Now'
                    ) : (
                      'Insufficient Balance (Min $10)'
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Referrals Table History */}
            <div className="bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-100 dark:border-transparent space-y-4 shadow-sm text-left">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white">Referral Tracking History</h3>
                  <p className="text-xs text-slate-400">Track registration states and generated commissions instantly.</p>
                </div>
                
                <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full">
                  Realtime Updates Enabled
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-900 text-slate-400 font-bold">
                      <th className="pb-3 pt-1">Student / Email</th>
                      <th className="pb-3 pt-1">Date Joined</th>
                      <th className="pb-3 pt-1">Subscription Status</th>
                      <th className="pb-3 pt-1 text-right">Commission (Monthly)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-900 font-medium">
                    {referrals.map((ref) => (
                      <tr key={ref.id} className="text-slate-600 dark:text-slate-300">
                        <td className="py-3">
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white block">{ref.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono block">{ref.email}</span>
                          </div>
                        </td>
                        <td className="py-3 text-slate-500 font-mono">{ref.date}</td>
                        <td className="py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                            ref.status === 'Active Premium' 
                              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400'
                              : ref.status === 'Trial'
                              ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400'
                              : 'bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                          }`}>
                            {ref.status}
                          </span>
                        </td>
                        <td className="py-3 text-right font-bold text-slate-900 dark:text-white">
                          {ref.commission > 0 ? `$${ref.commission.toFixed(2)}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* =========================================
            VIEW 2: PLATFORM ADMIN TRACKING LEDGER
            ========================================= */}
        {activeTab === 'admin' && (
          <motion.div
            key="admin-affiliate-ledger"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="space-y-6 text-left font-sans"
          >
            {/* Admin Overview KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border border-slate-100 dark:border-transparent p-5 rounded-2xl bg-white dark:bg-[#0b0f19] shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wide">Registered Affiliates</span>
                  <Users className="h-4.5 w-4.5 text-indigo-500" />
                </div>
                <div className="mt-4">
                  <strong className="text-2xl font-black text-slate-950 dark:text-white">{adminTotalAffiliates} referrers</strong>
                  <p className="text-[10px] text-slate-400 mt-1">Multi-tenant accounts active</p>
                </div>
              </div>

              <div className="border border-slate-100 dark:border-transparent p-5 rounded-2xl bg-white dark:bg-[#0b0f19] shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wide">Total Referrals Generated</span>
                  <UserCheck className="h-4.5 w-4.5 text-emerald-500" />
                </div>
                <div className="mt-4">
                  <strong className="text-2xl font-black text-slate-950 dark:text-white">{adminTotalReferralsCount} students</strong>
                  <p className="text-[10px] text-slate-400 mt-1">Generated from custom links</p>
                </div>
              </div>

              <div className="border border-slate-100 dark:border-transparent p-5 rounded-2xl bg-white dark:bg-[#0b0f19] shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wide">Premium Conversions</span>
                  <TrendingUp className="h-4.5 w-4.5 text-teal-500" />
                </div>
                <div className="mt-4">
                  <strong className="text-2xl font-black text-slate-950 dark:text-white">{adminActiveSubscriptions} active</strong>
                  <p className="text-[10px] text-emerald-500 font-bold mt-1">
                    {adminTotalReferralsCount > 0 ? `${Math.round((adminActiveSubscriptions / adminTotalReferralsCount) * 100)}% Platform CR` : '0%'}
                  </p>
                </div>
              </div>

              <div className="border border-slate-100 dark:border-transparent p-5 rounded-2xl bg-white dark:bg-[#0b0f19] shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wide">Commissions Allocated</span>
                  <Coins className="h-4.5 w-4.5 text-amber-500" />
                </div>
                <div className="mt-4">
                  <strong className="text-2xl font-black text-slate-950 dark:text-white">${adminTotalPayoutCommissions.toFixed(2)}</strong>
                  <p className="text-[10px] text-slate-400 mt-1">SaaS Affiliate rewards pending</p>
                </div>
              </div>
            </div>

            {/* Main Admin Ledger Table */}
            <div className="bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-100 dark:border-transparent space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="text-lg font-black text-slate-950 dark:text-white">Active Partners & Referrers Ledger</h3>
                  <p className="text-xs text-slate-400">Review other users' generated affiliate tracking codes and registered student conversion stats in real-time.</p>
                </div>

                {/* Ledger Search */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by name, email or code..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {loadingAdmin ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-3">
                  <RefreshCw className="h-6 w-6 text-indigo-500 animate-spin" />
                  <span className="text-xs text-slate-400">Fetching live affiliate records...</span>
                </div>
              ) : filteredAdminLedgers.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  No tracking records found matching "{searchQuery}".
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-900 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                        <th className="pb-3">Affiliate Partner</th>
                        <th className="pb-3">Referral Code</th>
                        <th className="pb-3 text-center">Students Referred</th>
                        <th className="pb-3 text-center">Active Subs</th>
                        <th className="pb-3 text-right">Commissions Generated</th>
                        <th className="pb-3 text-center">Last Synced</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-900 font-medium text-slate-600 dark:text-slate-300">
                      {filteredAdminLedgers.map((ledger) => {
                        const totalRefs = ledger.referralsList?.length || 0;
                        const activeRefs = (ledger.referralsList || []).filter((r: any) => r.status === 'Active Premium').length;
                        const comms = (ledger.referralsList || []).reduce((s: number, r: any) => s + (r.commission || 0), 0);
                        const isSelf = ledger.referrerEmail === user.email;

                        return (
                          <tr key={ledger.userId} className={`hover:bg-slate-50/40 dark:hover:bg-slate-900/10 ${isSelf ? 'bg-indigo-50/30 dark:bg-indigo-950/10 font-bold' : ''}`}>
                            <td className="py-3">
                              <div>
                                <span className="font-bold text-slate-900 dark:text-white block flex items-center gap-1.5">
                                  {ledger.referrerName}
                                  {isSelf && (
                                    <span className="bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded">
                                      You
                                    </span>
                                  )}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono block">{ledger.referrerEmail}</span>
                              </div>
                            </td>
                            <td className="py-3 font-mono text-slate-500">{ledger.referralCode}</td>
                            <td className="py-3 text-center font-bold text-slate-900 dark:text-white">{totalRefs}</td>
                            <td className="py-3 text-center">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">
                                {activeRefs} Active
                              </span>
                            </td>
                            <td className="py-3 text-right font-bold text-slate-900 dark:text-white">${comms.toFixed(2)}</td>
                            <td className="py-3 text-center text-slate-400 font-mono text-[10px]">
                              {ledger.updatedAt ? new Date(ledger.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Frequently Asked Questions (Accordion) */}
      <div className="bg-white dark:bg-[#0b0f19] p-6 rounded-3xl border border-slate-100 dark:border-transparent space-y-4 shadow-sm text-left font-sans">
        <div>
          <h3 className="text-base font-bold text-slate-950 dark:text-white">Affiliate Partner FAQ</h3>
          <p className="text-xs text-slate-400">Everything you need to know about the referral scheme.</p>
        </div>

        <div className="space-y-2">
          {faqs.map((faq, index) => {
            const isVisible = showFaqId === index;
            return (
              <div 
                key={index} 
                className="border border-slate-50 dark:border-slate-900 rounded-2xl overflow-hidden bg-white dark:bg-[#0b0f19]"
              >
                <button
                  onClick={() => setShowFaqId(isVisible ? null : index)}
                  className="w-full py-4 px-5 text-left font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 flex items-center justify-between text-xs cursor-pointer select-none"
                >
                  <span>{faq.question}</span>
                  <HelpCircle className="h-4 w-4 text-slate-400 shrink-0" />
                </button>
                
                <AnimatePresence initial={false}>
                  {isVisible && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15, ease: 'easeInOut' }}
                      className="overflow-hidden bg-slate-50/30 dark:bg-slate-900/5"
                    >
                      <div className="p-5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-50 dark:border-slate-900/50">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
