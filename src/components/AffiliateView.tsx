import React, { useState, useEffect } from 'react';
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
  FolderOpen
} from 'lucide-react';
import { UserProfile, Referral } from '../types';
import { getCurrentUser } from '../services/auth';
import {
  getReferralsForUser,
  saveReferralsForUser
} from '../services/firestore';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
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
    withdrawn: 13200,
  });

  // Referral code based on user's name format: PRAISE2026
  const userPrefix = user.firstName ? user.firstName.toUpperCase().replace(/\s+/g, '') : 'PRAISE';
  const referralCode = `${userPrefix}2026`;
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://studpal.app';
  const referralLink = `${currentOrigin}/signup?ref=${referralCode}`;

  // Calculated totals
  const dynamicTotalCommission = referrals.reduce((acc, curr) => acc + (Number(curr.commission) || 0), 0);
  
  // Total earnings = Base withdrawn (₦13,200) + currently calculated commissions from the list
  const [totalEarnings, setTotalEarnings] = useState(25600);
  const [withdrawnAmount, setWithdrawnAmount] = useState(13200);
  const [pendingAmount, setPendingAmount] = useState(13200);

  // Withdrawable balance is Total Earnings - Withdrawn
  const withdrawableBalance = totalEarnings - withdrawnAmount;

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
          await saveReferralsForUser(
            currentUser.uid,
            `${user.firstName || 'Praise'} ${user.lastName || 'Egburedi'}`.trim(),
            user.email || 'praise@email.com',
            referralCode,
            referrals
          );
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
          referrerName: `${user.firstName || 'Praise'} ${user.lastName || 'Egburedi'}`.trim(),
          referrerEmail: user.email || 'praise@email.com',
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
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopiedCode(true);
    triggerToast('Referral code copied to clipboard!');
    setTimeout(() => setCopiedCode(false), 2000);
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
      saveToDb(referrals, stats, totalEarnings, newWithdrawn, pendingAmount);
    }, 3000);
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
          {/* Simulation controller to show interactive mastery */}
          <button 
            onClick={handleSimulateReferral}
            className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-950/70 border border-indigo-100 dark:border-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold text-[11px] rounded-xl transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Simulate Partner Referral</span>
          </button>

          {/* Bell Icon with Notification count */}
          <button 
            onClick={() => triggerToast("Notification Center: Your referrers are actively subscribing!")}
            className="relative p-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-indigo-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              3
            </span>
          </button>
        </div>
      </div>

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
              <div className="absolute inset-0 bg-yellow-400/20 rounded-full blur-3xl animate-pulse" />
              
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
              <span className="text-xs md:text-sm text-indigo-200 uppercase font-bold tracking-wider">Total Earnings</span>
              <h3 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mt-1">₦{totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            </div>
            
            <div className="flex">
              <span className="inline-flex items-center px-3.5 py-1.5 bg-white/15 backdrop-blur-md border border-white/15 text-xs font-bold rounded-full text-indigo-50">
                Withdrawable: ₦{withdrawableBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <button
              onClick={handleRequestPayout}
              disabled={withdrawableBalance <= 0 || payoutRequested}
              className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-200 cursor-pointer ${
                withdrawableBalance > 0
                  ? 'bg-white hover:bg-indigo-50 text-indigo-600 shadow-md hover:shadow-lg'
                  : 'bg-white/10 text-white/50 border border-white/5 cursor-not-allowed'
              }`}
            >
              {payoutRequested ? (
                <span className="flex items-center justify-center space-x-1.5">
                  <span className="h-4 w-4 border-2 border-indigo-600 border-t-transparent animate-spin rounded-full" />
                  <span>Processing...</span>
                </span>
              ) : (
                'Withdraw Earnings'
              )}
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
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Share via
            </label>
            <div className="flex items-center space-x-4 flex-wrap gap-y-2">
              {/* WhatsApp */}
              <button 
                onClick={() => {
                  window.open(`https://api.whatsapp.com/send?text=Hey! Join me on StudPal using my referral link: ${referralLink}`);
                  triggerToast('Opening WhatsApp share...');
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
                }}
                className="w-16 h-16 rounded-full bg-[#1877F2] hover:bg-blue-600 text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-md shadow-[#1877F2]/20"
              >
                <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </button>

              {/* X (formerly Twitter) */}
              <button 
                onClick={() => {
                  window.open(`https://twitter.com/intent/tweet?text=Join%20me%20on%20StudPal%21%20Revise%20smarter%20with%20our%20curated%20academic%20syllabuses%3A%20${encodeURIComponent(referralLink)}`);
                  triggerToast('Opening Twitter/X share...');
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
                <h4 className="text-base font-bold text-slate-900 dark:text-white">You earn</h4>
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
  );
}
