import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';
import { analyticsService } from '../services/analytics';
import {
  CreditCard,
  Check,
  Zap,
  Activity,
  FileText,
  DollarSign,
  AlertCircle,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface BillingProps {
  user: UserProfile;
  onUpgradePremium: () => void;
  onDowngradeFree?: () => void;
}

export default function Billing({ user, onUpgradePremium, onDowngradeFree }: BillingProps) {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  
  // Coupon processing
  const [coupon, setCoupon] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [billingPrice, setBillingPrice] = useState(14.99);
  
  // Inline feedback state
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showFeedback = (type: 'success' | 'error', msg: string) => {
    setFeedback({ type, message: msg });
    setTimeout(() => {
      setFeedback(null);
    }, 5000);
  };

  const handleApplyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (code === 'FAST30' || code === 'TOPICMASTER') {
      setDiscountApplied(true);
      setBillingPrice(9.99);
      showFeedback('success', 'Coupon applied! Subscription reduced to $9.99/mo.');
    } else {
      showFeedback('error', 'Invalid or expired coupon code.');
    }
  };

  const handleCompletePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCvc) {
      showFeedback('error', 'Please fill in some mock credit card criteria first.');
      return;
    }
    onUpgradePremium();
    setIsCheckoutOpen(false);
    showFeedback('success', 'Congratulations! Payment processed successfully via Stripe. Your Stud Pal Premium features are now unlocked.');
    analyticsService.logEvent('subscription_upgrade', {
      plan: 'premium',
      amount: billingPrice,
      coupon_applied: discountApplied ? coupon.trim().toUpperCase() : 'none'
    });
  };

  return (
    <div className="space-y-6 text-left animate-fade-in" id="billing-root">
      {/* Inline Feedback Banner */}
      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-bold font-sans flex items-center space-x-2 border-2 ${
          feedback.type === 'success' 
            ? 'bg-emerald-50/80 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-100/50 dark:border-emerald-900/30 shadow-[inset_2px_2px_4px_rgba(255,255,255,1),_inset_-2px_-2px_4px_rgba(16,185,129,0.05)]' 
            : 'bg-rose-50/80 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border-rose-100/50 dark:border-rose-900/30 shadow-[inset_2px_2px_4px_rgba(255,255,255,1),_inset_-2px_-2px_4px_rgba(239,68,68,0.05)]'
        }`} id="billing-feedback-banner">
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Upper overview card */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-[#070b16] p-5 border-2 border-white/90 dark:border-slate-850/40 rounded-3xl font-sans shadow-[inset_4px_4px_8px_rgba(255,255,255,1),_inset_-4px_-4px_8px_rgba(148,163,184,0.12),_10px_10px_25px_rgba(148,163,184,0.06)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.05),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_10px_25px_rgba(0,0,0,0.3)] gap-4">
        <div className="flex items-center space-x-3 text-left">
          <div className="p-2 bg-indigo-55 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,1),_inset_-1.5px_-1.5px_3px_rgba(79,70,229,0.08)]">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Stripe Billing & Invoices</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active Tier: <strong className="text-indigo-650 dark:text-indigo-400 uppercase">{user.subscription}</strong>
            </p>
          </div>
        </div>

        {user.subscription === 'premium' && (
          <span className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-705 dark:text-emerald-400 py-1.5 px-3 border border-emerald-100 dark:border-emerald-900/30 rounded-full text-xs font-semibold flex items-center space-x-1 shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.8)]">
            <ShieldCheck className="h-4 w-4" />
            <span>Premium Active</span>
          </span>
        )}
      </div>

      {/* Plans comparison cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-sans">
        {/* FREE PLAN */}
        <div className="bg-white dark:bg-[#070b16] border-2 border-white/90 dark:border-slate-855/35 rounded-3xl p-6 flex flex-col justify-between hover:scale-[1.01] transition-all duration-200 shadow-[inset_4px_4px_8px_rgba(255,255,255,1),_inset_-4px_-4px_8px_rgba(148,163,184,0.12),_10px_10px_25px_rgba(148,163,184,0.06)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.05),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_10px_25px_rgba(0,0,0,0.3)]">
          <div className="space-y-4 text-left">
            <div>
              <span className="text-[10px] bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 py-0.5 px-2 rounded font-mono uppercase tracking-wider font-bold shadow-[inset_1px_1px_2px_rgba(0,0,0,0.04)]">
                Basic Tier
              </span>
              <h2 className="text-lg font-bold text-slate-800 dark:text-white mt-2">Free Plan</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">Essential studying tools for individual curriculum review</p>
            </div>

            <div className="pt-2">
              <span className="text-3xl font-extrabold text-slate-950 dark:text-white font-sans">$0</span>
              <span className="text-xs text-slate-450 dark:text-slate-500"> / Forever</span>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-left">
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-slate-600 dark:text-slate-350">5 Syllabus subjects capacity</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-slate-600 dark:text-slate-350">Unlimited academic topics listing</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-slate-600 dark:text-slate-350">Basic revision calendar schedules</span>
              </div>
              <div className="flex items-center space-x-2 font-semibold text-slate-400 dark:text-slate-550">
                <Check className="h-4 w-4 text-slate-300 dark:text-slate-700 shrink-0" />
                <span>AI Study tutoring (Locked)</span>
              </div>
              <div className="flex items-center space-x-2 font-semibold text-slate-400 dark:text-slate-550">
                <Check className="h-4 w-4 text-slate-300 dark:text-slate-700 shrink-0" />
                <span>AI multiple choice Quizzer (Locked)</span>
              </div>
            </div>
          </div>

          <button
            disabled={user.subscription === 'free'}
            onClick={() => {
              if (onDowngradeFree) {
                onDowngradeFree();
                showFeedback('success', 'Your subscription has been successfully cancelled. You are now on the Free tier.');
              }
            }}
            className="w-full mt-8 border border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-350 py-2.5 rounded-xl text-xs font-bold font-sans cursor-pointer disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-900 transition"
          >
            {user.subscription === 'free' ? 'Currently Active' : 'Cancel Premium Subscription'}
          </button>
        </div>

        {/* PREMIUM PLAN */}
        <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 border border-indigo-950/80 rounded-3xl p-6 flex flex-col justify-between text-white hover:scale-[1.01] transition-all duration-200 shadow-[inset_4px_4px_8px_rgba(255,255,255,0.06),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_10px_25px_rgba(79,70,229,0.15)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.04),_inset_-4px_-4px_8px_rgba(0,0,0,0.55)] relative overflow-hidden">
          {/* Sparkle badge */}
          <div className="absolute top-4 right-4 bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 py-0.5 px-2 rounded-full text-[9px] uppercase font-mono tracking-widest font-semibold flex items-center space-x-0.5 shadow-xs">
            <Sparkles className="h-3 w-3 text-indigo-400 animate-pulse" />
            <span>Recommended</span>
          </div>

          <div className="space-y-4 text-left">
            <div>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-300 border border-indigo-505/20 py-0.5 px-2 rounded font-mono uppercase tracking-wider font-semibold">
                Complete AI Integration
              </span>
              <h2 className="text-lg font-bold text-white mt-2">Premium Master Plan</h2>
              <p className="text-xs text-slate-300">Complete curriculum optimization under generative AI coaching</p>
            </div>

            <div className="pt-2">
              <span className="text-3xl font-extrabold text-white font-sans">$14.99</span>
              <span className="text-xs text-slate-300"> / Month</span>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-indigo-900/60 text-xs">
              <div className="flex items-center space-x-2 text-left">
                <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                <span className="text-slate-200"><strong className="text-white">20 Active subjects</strong> capacity limits</span>
              </div>
              <div className="flex items-center space-x-2 text-left">
                <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                <span className="text-slate-200">Interactive conversational AI Study Coach tutor</span>
              </div>
              <div className="flex items-center space-x-2 text-left">
                <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                <span className="text-slate-200">Adaptive multiple-choice Quiz assessment drafts</span>
              </div>
              <div className="flex items-center space-x-2 text-left">
                <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                <span className="text-slate-200">Generative syllabus planners and timetables</span>
              </div>
              <div className="flex items-center space-x-2 text-left">
                <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                <span className="text-slate-200">Parent / Teacher dashboards and student monitoring portals</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (user.subscription === 'premium') {
                showFeedback('success', 'You are already enjoying Stud Pal Premium!');
              } else {
                setIsCheckoutOpen(true);
              }
            }}
            className="w-full mt-8 bg-indigo-650 hover:bg-indigo-600 text-white py-2.5 rounded-xl text-xs font-bold font-sans transition shadow shadow-indigo-600/30 cursor-pointer border-0"
          >
            {user.subscription === 'premium' ? 'Plan Active 🎉' : 'Upgrade to Premium'}
          </button>
        </div>
      </div>

      {/* Receipts list */}
      <div className="bg-white dark:bg-[#070b16] border-2 border-white/90 dark:border-slate-855/35 p-6 rounded-3xl shadow-[inset_4px_4px_8px_rgba(255,255,255,1),_inset_-4px_-4px_8px_rgba(148,163,184,0.12),_10px_10px_25px_rgba(148,163,184,0.06)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.05),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_10px_25px_rgba(0,0,0,0.3)] space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center">
          <FileText className="h-5 w-5 mr-1.5 text-indigo-505" /> Recent Stripe Billing Logs
        </h3>
        {user.subscription === 'premium' ? (
          <div className="space-y-2 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-xl flex justify-between items-center text-left">
              <div>
                <strong className="block text-slate-800 dark:text-white font-sans">Stud Pal Premium Subscription (Monthly)</strong>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono block mt-0.5">Inv: Stripe_5594-W • Trans: Successful on 2026-06-10</span>
              </div>
              <span className="font-mono font-bold text-slate-700 dark:text-slate-350 bg-white dark:bg-slate-850 border border-slate-100 dark:border-slate-800 py-1 px-2.5 rounded-lg shadow-[inset_1px_1px_2px_rgba(255,255,255,1)] dark:shadow-none">
                $14.99
              </span>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-450 dark:text-slate-500">
            <Activity className="h-8 w-8 text-slate-200 dark:text-slate-800 mx-auto mb-2 animate-pulse" />
            <p className="text-xs">No transaction receipts available for basic accounts.</p>
          </div>
        )}
      </div>

      {/* Stripe secure overlay modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-[#070b16] border-2 border-white/95 dark:border-slate-800/60 rounded-3xl w-full max-w-sm shadow-2xl p-6 text-left space-y-4 font-sans">
            <div className="border-b border-slate-100 dark:border-slate-800/80 pb-2.5 flex justify-between items-start">
              <div>
                <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono tracking-widest font-bold uppercase block">Stripe secure checkout</span>
                <h2 className="text-base font-bold text-slate-900 dark:text-white mt-1 flex items-center">
                  <CreditCard className="h-4.5 w-4.5 mr-1.5 text-indigo-600" />
                  Pay with Stripe Checkout
                </h2>
              </div>
              <button 
                onClick={() => setIsCheckoutOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white font-black text-xs p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCompletePayment} className="space-y-4 text-xs select-text">
              <div className="space-y-1">
                <label className="font-semibold text-slate-500 dark:text-slate-400 block">Stripe Test Card Number</label>
                <input
                  type="text"
                  placeholder="4242 4242 4242 4242"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 text-xs rounded-lg select-text focus:outline-none focus:border-indigo-505 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-500 dark:text-slate-400 block">Expires</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 text-xs rounded-lg select-text focus:outline-none dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-500 dark:text-slate-400 block">CVC</label>
                  <input
                    type="text"
                    placeholder="123"
                    required
                    maxLength={3}
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 text-xs rounded-lg select-text focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              {/* Coupon block */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <label className="font-semibold text-slate-500 dark:text-slate-400 block">Promo Coupon Code</label>
                <div className="flex space-x-2 mt-1">
                  <input
                    type="text"
                    placeholder="e.g. FAST30"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="flex-1 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 text-xs rounded-lg select-text focus:outline-none uppercase dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="bg-slate-800 hover:bg-slate-700 dark:bg-slate-900 text-white font-bold text-xs px-3.5 py-2 rounded-lg cursor-pointer transition border-0"
                  >
                    Apply
                  </button>
                </div>
              </div>

              {/* Secure payment confirmation */}
              <button
                type="submit"
                className="w-full mt-4 bg-indigo-650 hover:bg-indigo-600 text-white py-2.5 rounded-xl text-xs font-bold transition shadow-md cursor-pointer border-0"
              >
                Pay ${billingPrice} & Unlock Premium
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
