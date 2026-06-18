import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';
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
}

export default function Billing({ user, onUpgradePremium }: BillingProps) {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  
  // Coupon processing
  const [coupon, setCoupon] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [billingPrice, setBillingPrice] = useState(14.99);

  const handleApplyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (code === 'FAST30' || code === 'TOPICMASTER') {
      setDiscountApplied(true);
      setBillingPrice(9.99);
      alert('Coupon applied! Subscription reduced to $9.99/mo.');
    } else {
      alert('Invalid or expired coupon code.');
    }
  };

  const handleCompletePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCvc) {
      alert('Please fill in some mock credit card criteria first.');
      return;
    }
    onUpgradePremium();
    setIsCheckoutOpen(false);
    alert('Congratulations! Payment processed successfully via Stripe. Your Stud Pal Premium features are now unlocked.');
  };

  return (
    <div className="space-y-6 text-left animate-fade-in" id="billing-root">
      {/* Upper overview card */}
      <div className="flex justify-between items-center bg-white p-5 border border-slate-100 shadow-sm rounded-2xl font-sans">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Stripe Billing & Invoices</h1>
            <p className="text-xs text-slate-500">
              Active Tier: <strong className="text-indigo-600 uppercase">{user.subscription}</strong>
            </p>
          </div>
        </div>

        {user.subscription === 'premium' && (
          <span className="bg-emerald-50 text-emerald-700 py-1.5 px-3 border border-emerald-100 rounded-full text-xs font-semibold flex items-center space-x-1">
            <ShieldCheck className="h-4 w-4" />
            <span>Premium Active</span>
          </span>
        )}
      </div>

      {/* Plans comparison cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-sans">
        {/* FREE PLAN */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col justify-between hover:shadow-md transition">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] bg-slate-100 text-slate-500 py-0.5 px-2 rounded font-mono uppercase tracking-wider">
                Basic Tier
              </span>
              <h2 className="text-lg font-bold text-slate-800 mt-2">Free Plan</h2>
              <p className="text-xs text-slate-400">Essential studying tools for individual curriculum review</p>
            </div>

            <div className="pt-2">
              <span className="text-3xl font-extrabold text-slate-950 font-sans">$0</span>
              <span className="text-xs text-slate-400"> / Forever</span>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-slate-50 text-xs">
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-slate-600">5 Syllabus subjects capacity</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-slate-600">Unlimited academic topics listing</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-slate-600">Basic revision calendar schedules</span>
              </div>
              <div className="flex items-center space-x-2 font-semibold text-slate-400">
                <Check className="h-4 w-4 text-slate-300 shrink-0" />
                <span>AI Study tutoring (Locked)</span>
              </div>
              <div className="flex items-center space-x-2 font-semibold text-slate-400">
                <Check className="h-4 w-4 text-slate-300 shrink-0" />
                <span>AI multiple choice Quizzer (Locked)</span>
              </div>
            </div>
          </div>

          <button
            disabled={user.subscription === 'free'}
            className="w-full mt-8 border border-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-bold font-sans cursor-pointer disabled:opacity-50"
          >
            {user.subscription === 'free' ? 'Currently Active' : 'Downgrade (Locked)'}
          </button>
        </div>

        {/* PREMIUM PLAN */}
        <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 border border-indigo-950/80 rounded-2xl p-6 flex flex-col justify-between text-white hover:shadow-xl transition relative overflow-hidden">
          {/* Sparkle badge */}
          <div className="absolute top-4 right-4 bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 py-0.5 px-2 rounded-full text-[9px] uppercase font-mono tracking-widest font-semibold flex items-center space-x-0.5">
            <Sparkles className="h-3 w-3 text-indigo-400 animate-pulse" />
            <span>Recommended</span>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-300 border border-indigo-505/20 py-0.5 px-2 rounded font-mono uppercase tracking-wider font-semibold">
                Complete AI Integration
              </span>
              <h2 className="text-lg font-bold text-white mt-2">Premium Master Plan</h2>
              <p className="text-xs text-slate-400">Complete curriculum optimization under generative AI coaching</p>
            </div>

            <div className="pt-2">
              <span className="text-3xl font-extrabold text-white font-sans">$14.99</span>
              <span className="text-xs text-slate-400"> / Month</span>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-indigo-900/60 text-xs">
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                <span className="text-slate-200"><strong className="text-white">20 Active subjects</strong> capacity limits</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                <span className="text-slate-200">Interactive conversational AI Study Coach tutor</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                <span className="text-slate-200">Adaptive multiple-choice Quiz assessment drafts</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                <span className="text-slate-200">Generative syllabus planners and timetables</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-indigo-400 shrink-0" />
                <span className="text-slate-200">Parent / Teacher dashboards and student monitoring portals</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (user.subscription === 'premium') {
                alert('You are already enjoying Stud Pal Premium!');
              } else {
                setIsCheckoutOpen(true);
              }
            }}
            className="w-full mt-8 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl text-xs font-bold font-sans transition shadow shadow-indigo-600/30 cursor-pointer"
          >
            {user.subscription === 'premium' ? 'Plan Active 🎉' : 'Upgrade to Premium'}
          </button>
        </div>
      </div>

      {/* Receipts list */}
      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center">
          <FileText className="h-5 w-5 mr-1.5 text-indigo-500" /> Recent Stripe Billing Logs
        </h3>
        {user.subscription === 'premium' ? (
          <div className="space-y-2 text-xs">
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex justify-between items-center text-left">
              <div>
                <strong className="block text-slate-800 font-sans">Stud Pal Premium Subscription (Monthly)</strong>
                <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Inv: Stripe_5594-W • Trans: Successful on 2026-06-10</span>
              </div>
              <span className="font-mono font-bold text-slate-700 bg-white border border-slate-100 py-1 px-2.5 rounded-lg shadow-sm">
                $14.99
              </span>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-400">
            <Activity className="h-8 w-8 text-slate-200 mx-auto mb-2 animate-pulse" />
            <p className="text-xs">No transaction receipts available for basic accounts.</p>
          </div>
        )}
      </div>

      {/* Stripe secure overlay modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border rounded-2xl w-full max-w-sm shadow-2xl p-6 text-left space-y-4 font-sans">
            <div className="border-b border-slate-50 pb-2">
              <span className="text-[10px] text-slate-400 font-mono tracking-widest font-bold uppercase block">Stripe secure checkout</span>
              <h2 className="text-base font-bold text-slate-900 mt-1 flex items-center">
                <CreditCard className="h-4 w-4 mr-1.5 text-indigo-600" />
                Pay with Stripe Checkout
              </h2>
            </div>

            <form onSubmit={handleCompletePayment} className="space-y-4 text-xs select-text">
              <div className="space-y-1">
                <label className="font-semibold text-slate-500 block">Stripe Test Card Number</label>
                <input
                  type="text"
                  placeholder="4242 4242 4242 4242"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full border border-slate-200 p-2 text-xs rounded-lg select-text focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-500 block">Expires</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full border border-slate-200 p-2 text-xs rounded-lg select-text focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-500 block">CVC</label>
                  <input
                    type="text"
                    placeholder="123"
                    required
                    maxLength={3}
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full border border-slate-200 p-2 text-xs rounded-lg select-text focus:outline-none"
                  />
                </div>
              </div>

              {/* Coupon block */}
              <div className="pt-2 border-t border-slate-50">
                <label className="font-semibold text-slate-500 block">Promo Coupon Code</label>
                <div className="flex space-x-2 mt-1">
                  <input
                    type="text"
                    placeholder="e.g. FAST30"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="flex-1 border border-slate-200 p-2 text-xs rounded-lg select-text focus:outline-none uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="bg-slate-800 text-white font-bold text-xs px-3.5 py-2 rounded-lg cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>

              {/* Secure payment confirmation */}
              <button
                type="submit"
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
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
