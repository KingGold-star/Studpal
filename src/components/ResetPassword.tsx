import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Eye, 
  EyeOff, 
  Lock, 
  Check, 
  X, 
  AlertCircle, 
  CheckCircle2, 
  ArrowLeft, 
  Sparkles,
  RefreshCw,
  ShieldAlert
} from 'lucide-react';
import { verifyResetCode, confirmResetPassword } from '../services/auth';
import { analyticsService } from '../services/analytics';

interface ResetPasswordProps {
  darkMode: boolean;
  onGoToLogin: () => void;
}

export default function ResetPassword({ darkMode, onGoToLogin }: ResetPasswordProps) {
  const [oobCode, setOobCode] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  // Password fields
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Reset result state
  const [resetSuccess, setResetSuccess] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(5);

  // New request flow for expired/invalid tokens
  const [requestMode, setRequestMode] = useState(false);
  const [requestEmail, setRequestEmail] = useState('');
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);

  // Parse token on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('oobCode');
    setOobCode(code);

    if (!code) {
      setIsValidating(false);
      setVerificationError('Missing action code. Please check your reset link.');
      return;
    }

    // Handle standard preview simulation code
    if (code.startsWith('fallback-preview-')) {
      const emailParam = params.get('email') || 'user@example.com';
      setEmail(emailParam);
      setIsValidating(false);
      return;
    }

    // Verify code with Firebase
    verifyResetCode(code)
      .then((userEmail) => {
        setEmail(userEmail);
        setIsValidating(false);
      })
      .catch((err: any) => {
        console.error('[Reset Password] Token verification failed:', err);
        let errorMsg = 'This password reset link is invalid, expired, or has already been used.';
        if (err.code === 'auth/expired-action-code') {
          errorMsg = 'Your password reset link has expired. Please request a new one.';
        } else if (err.code === 'auth/invalid-action-code') {
          errorMsg = 'The password reset link is invalid. Please make sure the URL is intact.';
        } else if (err.code === 'auth/user-disabled') {
          errorMsg = 'The user associated with this reset link has been disabled.';
        }
        setVerificationError(errorMsg);
        setIsValidating(false);
      });
  }, []);

  // Countdown redirect on success
  useEffect(() => {
    if (resetSuccess && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (resetSuccess && countdown === 0) {
      onGoToLogin();
    }
  }, [resetSuccess, countdown, onGoToLogin]);

  // Password strength checks
  const rules = [
    { label: 'At least 8 characters long', test: (p: string) => p.length >= 8 },
    { label: 'Contains an uppercase letter (A-Z)', test: (p: string) => /[A-Z]/.test(p) },
    { label: 'Contains a lowercase letter (a-z)', test: (p: string) => /[a-z]/.test(p) },
    { label: 'Contains a number (0-9) or symbol', test: (p: string) => /[\d\W]/.test(p) },
  ];

  const strengthScore = rules.filter(r => r.test(newPassword)).length;
  
  const getStrengthLabel = () => {
    if (!newPassword) return { text: 'None', color: 'text-slate-400 bg-slate-100 dark:bg-slate-800' };
    if (strengthScore <= 1) return { text: 'Weak', color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/20' };
    if (strengthScore <= 3) return { text: 'Medium', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' };
    return { text: 'Strong', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' };
  };

  const getStrengthBarColor = () => {
    if (strengthScore <= 1) return 'bg-rose-500';
    if (strengthScore <= 3) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (strengthScore < 3) {
      setResetError('Please create a stronger password before resetting.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }
    if (!oobCode) {
      setResetError('Invalid reset context.');
      return;
    }

    setIsResetting(true);
    setResetError(null);

    // If it's a simulated code, succeed instantly
    if (oobCode.startsWith('fallback-preview-')) {
      setTimeout(() => {
        setIsResetting(false);
        setResetSuccess(true);
        analyticsService.logEvent('password_reset_completed', { email });
      }, 1500);
      return;
    }

    try {
      await confirmResetPassword(oobCode, newPassword);
      setIsResetting(false);
      setResetSuccess(true);
      analyticsService.logEvent('password_reset_completed', { email });
    } catch (err: any) {
      console.error('[Reset Password] Failed to set new password:', err);
      let errMsg = err.message || 'Failed to update your password. Please try again.';
      if (err.code === 'auth/expired-action-code') {
        errMsg = 'The password reset link has expired. Please request a new link.';
      } else if (err.code === 'auth/weak-password') {
        errMsg = 'The password chosen is too weak according to security guidelines.';
      }
      setResetError(errMsg);
      setIsResetting(false);
    }
  };

  const handleRequestNewReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestEmail.trim()) {
      setRequestError('Please provide your account email address.');
      return;
    }

    setIsRequesting(true);
    setRequestError(null);
    setRequestSuccess(false);

    try {
      const response = await fetch('/api/email/generate-auth-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'reset',
          email: requestEmail.trim(),
          name: requestEmail.trim().split('@')[0],
          redirectUrl: window.location.origin
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to dispatch reset request.');
      }

      setRequestSuccess(true);
      setRequestEmail('');
    } catch (err: any) {
      console.error('[Reset Request] Failed:', err);
      setRequestError(err.message || 'An error occurred. Please verify your connection.');
    } finally {
      setIsRequesting(false);
    }
  };

  const logoSrc = darkMode 
    ? "https://lh3.googleusercontent.com/d/1bQkA45w5T9j5aD6jTNLflw4JN33mhyWW" 
    : "https://lh3.googleusercontent.com/d/1HRM2D0U-DNnCPgEdtklDNnp6fVXDb86C";
  const logoMixBlend = darkMode ? "" : "mix-blend-multiply";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-6 bg-[#F2F5F9] dark:bg-[#030712] transition-colors duration-300 font-sans">
      <div className="w-full max-w-md bg-white dark:bg-[#070b16] rounded-3xl p-6 md:p-8 border-2 border-white/90 dark:border-slate-800/40 shadow-[inset_4px_4px_8px_rgba(255,255,255,1),_inset_-4px_-4px_8px_rgba(148,163,184,0.12),_10px_20px_40px_rgba(0,0,0,0.04)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.05),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_20px_40px_rgba(0,0,0,0.3)]">
        
        {/* LOGO CONTAINER */}
        <div className="flex flex-col items-center mb-8">
          <div className={`h-11 w-22 flex items-center justify-center relative overflow-hidden bg-transparent rounded-lg shrink-0 ${logoMixBlend}`}>
            <img 
              loading="lazy" 
              src={logoSrc} 
              alt="Stud Pal Logo"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white font-brand mt-2">
            Stud Pal
          </span>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Branded Password Reset System</p>
        </div>

        {/* VALIDATION LOADER */}
        {isValidating && (
          <div className="flex flex-col items-center justify-center py-10 space-y-4">
            <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Verifying reset token securely...</p>
          </div>
        )}

        {/* WORKFLOW VIEWS */}
        {!isValidating && (
          <AnimatePresence mode="wait">
            {/* SUCCESS CONTAINER */}
            {resetSuccess ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-4"
              >
                <div className="mx-auto h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 shadow-sm">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Password Reset Successful!</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Your new StudPal credentials are now active. You will be redirected to the login page automatically.
                </p>

                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 mt-6 border border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">
                  Redirecting in <span className="text-indigo-600 dark:text-indigo-400 font-bold font-mono text-sm">{countdown}</span> seconds...
                </div>

                <button
                  onClick={onGoToLogin}
                  className="w-full mt-6 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition duration-150 cursor-pointer"
                >
                  Log In Now
                </button>
              </motion.div>
            ) : requestMode ? (
              /* RE-REQUEST FORM FOR EXPIRED/INVALID LINKS */
              <motion.div
                key="request-new"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-center space-x-2 mb-4">
                  <button 
                    onClick={() => setRequestMode(false)}
                    className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg text-slate-500"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Request Password Reset</h3>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-normal">
                  Provide your account email address. We will generate and send a new branded password reset template.
                </p>

                {requestSuccess && (
                  <div className="mb-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-450 p-3.5 rounded-xl text-xs flex items-start space-x-2">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                    <span className="leading-normal">Branded reset email sent! Check your inbox or system mail queues.</span>
                  </div>
                )}

                {requestError && (
                  <div className="mb-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-450 p-3.5 rounded-xl text-xs flex items-start space-x-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{requestError}</span>
                  </div>
                )}

                <form onSubmit={handleRequestNewReset} className="space-y-4">
                  <div className="text-left">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={requestEmail}
                      onChange={(e) => setRequestEmail(e.target.value)}
                      placeholder="alex.miller@studpal.edu"
                      className="w-full mt-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-3 rounded-xl text-xs font-medium focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isRequesting}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-55 text-white font-bold text-xs py-3 rounded-xl transition duration-150 cursor-pointer flex items-center justify-center space-x-2"
                  >
                    {isRequesting ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        <span>Sending Request...</span>
                      </>
                    ) : (
                      <span>Send Reset Email</span>
                    )}
                  </button>
                </form>
              </motion.div>
            ) : verificationError ? (
              /* TOKEN ERROR BLOCK */
              <motion.div
                key="token-error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-4"
              >
                <div className="mx-auto h-12 w-12 rounded-full bg-rose-100 dark:bg-rose-950/30 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-4 shadow-sm">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Invalid Action Link</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  {verificationError}
                </p>

                <div className="space-y-3 mt-8">
                  <button
                    onClick={() => {
                      setRequestEmail(email || '');
                      setRequestMode(true);
                    }}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 rounded-xl transition duration-150 cursor-pointer"
                  >
                    Request Another Link
                  </button>

                  <button
                    onClick={onGoToLogin}
                    className="w-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs py-3 rounded-xl transition duration-150 cursor-pointer"
                  >
                    Back to Login
                  </button>
                </div>
              </motion.div>
            ) : (
              /* VALID RESET password FORM */
              <motion.div
                key="reset-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <div className="mb-6 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/40 dark:border-indigo-900/30 p-3 rounded-xl text-left">
                  <span className="text-[10px] uppercase font-bold text-indigo-500 dark:text-indigo-400 block tracking-wider">Account Found</span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block truncate mt-0.5">{email}</span>
                </div>

                {resetError && (
                  <div className="mb-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-450 p-3 rounded-xl text-xs flex items-start space-x-2 text-left animate-fade-in">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{resetError}</span>
                  </div>
                )}

                <form onSubmit={handleResetSubmit} className="space-y-4 text-left">
                  {/* Create password */}
                  <div className="relative">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Create New Password
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-3 pl-10 pr-10 rounded-xl text-xs font-medium focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:text-white"
                      />
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 p-1 rounded-md text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm password */}
                  <div className="relative">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Confirm New Password
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-3 pl-10 pr-10 rounded-xl text-xs font-medium focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:text-white"
                      />
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-3 p-1 rounded-md text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* PASSWORD STRENGTH VISUALIZER */}
                  {newPassword && (
                    <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-100 dark:border-slate-850 space-y-2 mt-2">
                      <div className="flex justify-between items-center text-[11px] font-medium">
                        <span className="text-slate-400">Password Strength:</span>
                        <span className={`px-2 py-0.5 rounded font-extrabold text-[10px] uppercase ${getStrengthLabel().color}`}>
                          {getStrengthLabel().text}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-350 ${getStrengthBarColor()}`}
                          style={{ width: `${(strengthScore / 4) * 100}%` }}
                        />
                      </div>

                      {/* Rule Checks */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1 text-[10px]">
                        {rules.map((rule, idx) => {
                          const passed = rule.test(newPassword);
                          return (
                            <div key={idx} className="flex items-center space-x-1">
                              {passed ? (
                                <Check className="h-3 w-3 text-emerald-500 shrink-0 font-bold" />
                              ) : (
                                <X className="h-3 w-3 text-rose-400 shrink-0 font-bold" />
                              )}
                              <span className={passed ? 'text-slate-650 dark:text-slate-300 font-medium' : 'text-slate-400'}>
                                {rule.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isResetting || strengthScore < 3}
                    className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-55 text-white font-bold text-xs py-3 rounded-xl transition duration-150 cursor-pointer flex items-center justify-center space-x-2"
                  >
                    {isResetting ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5 text-indigo-200" />
                        <span>Reset My Password</span>
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
