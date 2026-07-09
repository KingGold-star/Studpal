import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  GraduationCap,
  Users,
  ArrowRight,
  ChevronLeft,
  User,
  Mail,
  Lock,
  UserPlus,
  AlertCircle,
  Sparkles,
  Zap,
  Activity,
  Fingerprint,
  Terminal,
  Compass,
  Award,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  sendPasswordReset,
  logoutUser,
  getCurrentUser
} from '../services/auth';
import {
  getUserRole,
  setUserRole
} from '../services/firestore';
import { analyticsService } from '../services/analytics';

interface AuthPortalProps {
  onLogin: (role: 'student' | 'parent' | 'school', extraDetails?: any) => void;
  defaultRole?: 'student' | 'parent' | 'school';
  onBackToLanding?: () => void;
  darkMode?: boolean;
  defaultRegistering?: boolean;
}

export default function AuthPortal({ onLogin, defaultRole = 'student', onBackToLanding, darkMode = false, defaultRegistering = true }: AuthPortalProps) {
  const getFriendlyErrorMessage = (msg: string) => {
    if (!msg) return '';
    const msgStr = typeof msg === 'string' ? msg : String(msg);
    const msgLower = msgStr.toLowerCase();

    // Catch any offline / connection errors proactively, even if truncated/incomplete JSON
    if (
      msgLower.includes('client is offline') || 
      msgLower.includes('failed to get document') || 
      msgLower.includes('offline') ||
      msgLower.includes('failed-precondition')
    ) {
      return 'Database Connection Unavailable: The sandbox is currently operating in offline mode. Please use the "DEMO PROFILE SELECTION HANDLERS" shortcuts at the bottom of this page to experience the student or parent dashboard!';
    }

    // Otherwise, try parsing JSON if it contains standard braces
    if (msgStr.includes('{') && msgStr.includes('}')) {
      try {
        const startIdx = msgStr.indexOf('{');
        const endIdx = msgStr.lastIndexOf('}');
        if (startIdx !== -1 && endIdx !== -1) {
          const jsonStr = msgStr.slice(startIdx, endIdx + 1);
          const parsed = JSON.parse(jsonStr);
          if (parsed && typeof parsed === 'object' && parsed.error) {
            return String(parsed.error);
          }
        }
      } catch (e) {
        // Fall back
      }
    }
    return msgStr;
  };

  const [step, setStep] = useState<'auth' | 'role_select'>(() => {
    return getCurrentUser() ? 'role_select' : 'auth';
  });
  const [selectedRole, setSelectedRole] = useState<'student' | 'parent'>(defaultRole === 'parent' ? 'parent' : 'student');
  const [rememberMe, setRememberMe] = useState(true);

  useEffect(() => {
    setSelectedRole(defaultRole === 'parent' ? 'parent' : 'student');
  }, [defaultRole]);
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studentName, setStudentName] = useState('');
  const [isRegistering, setIsRegistering] = useState(defaultRegistering);
  
  // Parental child association
  const [childEmail, setChildEmail] = useState('blessing.w@school.edu');
  const [childPassword, setChildPassword] = useState('');

  // Firebase states
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Password reset states
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetEmailSent, setResetEmailSent] = useState(false);

  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);
    try {
      // First trigger standard Firebase reset for safety and console state sync
      try {
        await sendPasswordReset(resetEmail.trim());
        analyticsService.logEvent('password_reset_requested', { email: resetEmail.trim() });
      } catch (fbErr) {
        console.warn('Standard Firebase reset send warning (ignored if backend handles it):', fbErr);
      }
      
      // Call backend to generate a gorgeous branded password reset email via Resend
      const response = await fetch('/api/email/generate-auth-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'reset',
          email: resetEmail.trim(),
          name: resetEmail.trim().split('@')[0],
          redirectUrl: window.location.origin
        })
      });
      
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to send branded reset link');
      }

      setResetEmailSent(true);
    } catch (err: any) {
      console.warn('Password Reset Error:', err);
      let friendlyMessage = err.message || 'Failed to send password reset email.';
      if (err.code === 'auth/user-not-found') {
        friendlyMessage = 'No account found with this email address.';
      } else if (err.code === 'auth/invalid-email') {
        friendlyMessage = 'Invalid email address format.';
      } else if (err.code === 'auth/network-request-failed') {
        friendlyMessage = 'A network connection issue is preventing this request.';
      }
      setErrorMessage(friendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (isRegistering) {
      setStep('role_select');
    } else {
      setIsLoading(true);
      try {
        const userCredential = await loginWithEmail(email, password);
        const targetEmail = email.toLowerCase().trim();

        // Retrieve existing role or default to student
        const existingRole = await getUserRole(targetEmail);
        const userRole: 'student' | 'parent' | 'school' = (existingRole as any) || 'student';

        onLogin(userRole, {
          email: email,
          studentName: studentName || email.split('@')[0],
          isRegistering: false,
          uid: userCredential.user.uid,
        });

        analyticsService.logEvent('login', { role: userRole, email: email, method: 'email' });
        analyticsService.identifyUser(userCredential.user.uid, { email: email, role: userRole });
      } catch (err: any) {
        console.warn('Core Firebase Auth Direct Sign In Error:', err);
        let friendlyMessage = err.message || 'An authentication error occurred';
        if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
          friendlyMessage = 'Invalid email or password combination.';
        } else if (err.code === 'auth/network-request-failed') {
          friendlyMessage = 'A network connection issue is preventing authentication.';
        }
        setErrorMessage(friendlyMessage);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleGoogleSubmit = async () => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const result = await loginWithGoogle();
      setEmail(result.user.email || '');
      setStudentName(result.user.displayName || 'Google User');
      setStep('role_select');
    } catch (err: any) {
      console.warn('Google Auth Error:', err);
      let friendlyMsg = 'Google Authentication failed. Please try again.';
      if (err.code === 'auth/popup-blocked') {
        friendlyMsg = 'The Google sign-in popup was blocked by your browser. Please enable popups in your browser settings, open the app in a new tab using the top-right button, or use the Email registration/login below.';
      } else if (err.code === 'auth/popup-closed-by-user' || (err.message && err.message.includes('popup-closed-by-user'))) {
        friendlyMsg = 'The Google login popup was closed. Because of sandbox/iframe security restrictions in some browsers, popups can be blocked or dismissed. To resolve this, click the "Open in New Tab" button in the top-right of your preview window, or simply use our standard Email login or the Quick Login shortcuts at the bottom of this page!';
      } else if (err.code === 'auth/cancelled-popup-request') {
        friendlyMsg = 'Only one login popup can be open at a time. Please wait, or use the standard Email login / Demo shortcuts.';
      }
      setErrorMessage(friendlyMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinalSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    setErrorMessage('');
    setIsLoading(true);

    const currentUser = getCurrentUser();
    const targetEmail = (currentUser?.email || email || '').toLowerCase().trim();

    try {
      // Rule constraint: check if the email is registered with a conflicting role ('student', 'school', 'teacher')
      if (selectedRole === 'parent' && targetEmail) {
        const registeredRole = await getUserRole(targetEmail);
        if (registeredRole === 'student' || registeredRole === 'school' || registeredRole === 'teacher') {
          setErrorMessage('This email is already registered as a student or teacher. You cannot sign up as a parent using this email.');
          setIsLoading(false);
          return;
        }
      }

      if (currentUser) {
        // Authenticated through Google provider already - save role mapping & carry forward selection
        if (targetEmail) {
          await setUserRole(targetEmail, selectedRole);
        }

        onLogin(selectedRole, {
          email: currentUser.email || email,
          studentName: currentUser.displayName || studentName || 'Google Scholar',
          isRegistering: isRegistering,
          uid: currentUser.uid,
          childEmail: selectedRole === 'parent' ? childEmail : undefined,
        });

        if (isRegistering) {
          analyticsService.logEvent('user_sign_up', { role: selectedRole, email: currentUser.email || email, method: 'google' });
        } else {
          analyticsService.logEvent('login', { role: selectedRole, email: currentUser.email || email, method: 'google' });
        }
        analyticsService.identifyUser(currentUser.uid, { email: currentUser.email || email, role: selectedRole });
      } else {
        if (isRegistering) {
          // Register brand new user with Firebase Auth
          const userCredential = await registerWithEmail(email, password);
          
          if (targetEmail) {
            await setUserRole(targetEmail, selectedRole);
          }

          // Trigger email verification link (branded via Resend)
          fetch('/api/email/generate-auth-link', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'verification',
              email: email.trim(),
              name: studentName || 'New Scholar',
              redirectUrl: window.location.origin
            })
          }).catch(err => console.error('[Verification Email Trigger Error]:', err));

          onLogin(selectedRole, {
            email: email,
            studentName: studentName || 'New Scholar',
            isRegistering: true,
            uid: userCredential.user.uid,
            childEmail: selectedRole === 'parent' ? childEmail : undefined,
          });

          analyticsService.logEvent('user_sign_up', { role: selectedRole, email: email, method: 'email' });
          analyticsService.identifyUser(userCredential.user.uid, { email: email, role: selectedRole });
        } else {
          // Sign in existing user with Firebase Auth
          const userCredential = await loginWithEmail(email, password);
          
          if (targetEmail) {
            await setUserRole(targetEmail, selectedRole);
          }

          onLogin(selectedRole, {
            email: email,
            studentName: studentName || email.split('@')[0],
            isRegistering: false,
            uid: userCredential.user.uid,
            childEmail: selectedRole === 'parent' ? childEmail : undefined,
          });

          analyticsService.logEvent('login', { role: selectedRole, email: email, method: 'email' });
          analyticsService.identifyUser(userCredential.user.uid, { email: email, role: selectedRole });
        }
      }
    } catch (err: any) {
      console.warn('Core Firebase Auth Error:', err);
      let friendlyMessage = err.message || 'An authentication error occurred';
      if (err.code === 'auth/email-already-in-use') {
        friendlyMessage = 'The email address is already registered as an account.';
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        friendlyMessage = 'Invalid email or password combination.';
      } else if (err.code === 'auth/weak-password') {
        friendlyMessage = 'Password is weak. Use at least 6 characters.';
      } else if (err.code === 'auth/network-request-failed') {
        friendlyMessage = 'A network connection issue is preventing authentication.';
      }
      setErrorMessage(friendlyMessage);
      setStep('auth'); // reset to credential editing
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (role: 'student' | 'parent') => {
    if (role === 'student') {
      const demoEmail = 'blessing.w@school.edu';
      try {
        await setUserRole(demoEmail, 'student');
      } catch (e) {
        console.warn('Sandbox role writing failure:', e);
      }
      onLogin('student', { email: demoEmail, studentName: 'Blessing Williams', uid: 'demo-student-uid' });
    } else if (role === 'parent') {
      const demoEmail = 'parent.monitor@email.com';
      try {
        await setUserRole(demoEmail, 'parent');
      } catch (e) {
        console.warn('Sandbox role writing failure:', e);
      }
      onLogin('parent', { email: demoEmail, childEmail: 'blessing.w@school.edu', uid: 'demo-parent-uid' });
    }
  };

  // Elegant Dynamic Tokens Supporting Both Dark and Light Modes
  const wrapperBg = darkMode 
    ? "bg-[#050814] text-white" 
    : "bg-[#F8FAFC] text-slate-900";

  const cardBg = darkMode 
    ? "bg-[#0E1528] border border-[#233560] shadow-[0_20px_50px_rgba(0,0,0,0.5)]" 
    : "bg-white border border-slate-200 shadow-[0_15px_30px_rgba(15,23,42,0.06)]";

  const textTitle = darkMode 
    ? "text-white" 
    : "text-slate-900";

  const textSub = darkMode 
    ? "text-slate-400" 
    : "text-slate-600";

  const labelTextClass = darkMode 
    ? "text-[#64748B] font-mono tracking-widest text-[10px]" 
    : "text-slate-500 font-mono tracking-widest text-[10px]";

  const inputBgClass = "clay-input text-slate-850 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500";

  const btnGoogleClass = darkMode 
    ? "clay-btn-dark" 
    : "clay-btn-white";

  const separatorLineClass = darkMode 
    ? "border-slate-800" 
    : "border-slate-200";

  const separatorTextBgClass = darkMode 
    ? "bg-[#050814] text-slate-400" 
    : "bg-[#F8FAFC] text-slate-400";

  const rightColumnBg = darkMode
    ? "bg-[#050814]"
    : "bg-[#F1F5F9]";

  const rightColumnBorder = darkMode
    ? "border-l border-slate-900"
    : "border-l border-slate-200";

  const rightPanelTextSub = darkMode
    ? "text-slate-400"
    : "text-slate-600";

  const headingGradient = darkMode
    ? "bg-gradient-to-r from-white via-cyan-100 to-slate-400 bg-clip-text text-transparent"
    : "bg-gradient-to-r from-slate-900 via-cyan-950 to-indigo-950 bg-clip-text text-transparent";

  // Graphics card claymorphism
  const graphicsCardBg = "clay-card-showcase";

  const profileAvatarBg = darkMode
    ? "bg-[#111A35] border-slate-800 text-white"
    : "bg-slate-100 border-slate-200 text-slate-900";

  const profileNameColor = darkMode
    ? "text-white"
    : "text-slate-900";

  const chartCardBg = darkMode
    ? "bg-[#090D1C] border-[#1F2F55]"
    : "bg-slate-50 border-slate-100";

  const statCardBg = darkMode
    ? "bg-[#090D1C] border-[#162343]"
    : "bg-slate-50 border-slate-100";

  const textWhiteDynamic = darkMode
    ? "text-white"
    : "text-slate-900";

  return (
    <div className={`min-h-screen ${wrapperBg} grid grid-cols-1 lg:grid-cols-12 font-sans antialiased relative`} id="auth-portal-root">
      
      {/* 1. LEFT FORM COLUMN */}
      <div className="lg:col-span-12 xl:col-span-5 flex flex-col justify-between py-10 px-6 sm:px-12 md:px-16 overflow-y-auto relative z-10 w-full">
        
        {/* Back navigation link on top */}
        <div className="flex items-center justify-between mb-8">
          {onBackToLanding ? (
            <button
              id="back-to-landing-btn"
              onClick={() => {
                if (step === 'role_select') {
                  setStep('auth');
                } else {
                  onBackToLanding();
                }
              }}
              className={`group flex items-center gap-2 font-mono tracking-widest text-[10px] uppercase transition duration-200 cursor-pointer ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <ChevronLeft className={`h-4 w-4 transition-all group-hover:-translate-x-0.5 ${darkMode ? 'text-slate-500 group-hover:text-white' : 'text-slate-400 group-hover:text-slate-900'}`} />
              <span>{step === 'role_select' ? 'Back to Credentials' : 'Back to Site'}</span>
            </button>
          ) : <div />}
          

        </div>

        {/* Central Auth Container */}
        <div className="w-full max-w-[420px] mx-auto my-auto py-4">
          
          <AnimatePresence mode="wait">
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mb-6 p-4 border rounded-2xl flex items-start space-x-3 text-left transition-all duration-200 shadow-[0_8px_24px_rgba(239,68,68,0.08)] ${darkMode ? 'bg-red-950/20 border-red-500/30 text-red-300' : 'bg-red-50/80 border-red-100 text-red-800'}`}
              >
                <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                <span className="text-xs font-semibold leading-relaxed font-sans">
                  {getFriendlyErrorMessage(errorMessage)}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {showResetPassword ? (
              /* ========================================================== */
              /* PASSWORD RESET FORM                                        */
              /* ========================================================== */
              <motion.div
                key="step-reset-password"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6 text-left"
              >
                <div className="flex flex-col items-center text-center">
                  {/* Rounded blue box with white mail icon - claymorphism style */}
                  <div className="w-16 h-16 rounded-2xl clay-icon-blue-solid flex items-center justify-center mb-6 flex-shrink-0 relative">
                    <span className="absolute inset-0 rounded-2xl bg-blue-500/20 blur-sm" />
                    <Mail className="h-7 w-7 text-white relative z-10" />
                  </div>

                  <h2 className={`text-3xl sm:text-[2.2rem] font-black tracking-tight mb-2 font-sans leading-none ${textTitle}`}>
                    Reset password
                  </h2>
                  <p className={`text-xs md:text-sm font-medium leading-relaxed font-sans max-w-sm mb-6 ${textSub}`}>
                    We'll send you a link to reset it
                  </p>
                </div>

                {resetEmailSent ? (
                  <div className={`p-6 text-center clay-card-blue ${darkMode ? 'text-blue-100' : 'text-blue-900'}`}>
                    <p className="text-base font-black tracking-tight mb-2 font-sans">Check your email</p>
                    <p className="text-xs md:text-[13px] leading-relaxed font-medium">We have sent a secure password reset link to <strong className="font-black break-all">{resetEmail}</strong>. Please follow the instructions in the email to set a new password.</p>
                  </div>
                ) : (
                  <form onSubmit={handlePasswordResetSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className={`block uppercase ${labelTextClass}`}>
                        Email address
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                          <Mail className="h-4.5 w-4.5 text-slate-500" />
                        </div>
                        <input
                          id="reset-email-input"
                          type="email"
                          required
                          disabled={isLoading}
                          placeholder="you@example.com"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          className={`block w-full pl-12 pr-6 py-3.5 focus:outline-none text-[13px] font-sans transition-all disabled:opacity-55 ${inputBgClass}`}
                        />
                      </div>
                    </div>

                    <button
                      id="send-reset-link-btn"
                      type="submit"
                      disabled={isLoading}
                      className="mt-6 w-full flex justify-center items-center py-4 px-6 text-xs tracking-widest uppercase font-black text-white clay-btn-blue focus:outline-none transition-all cursor-pointer disabled:opacity-50 font-sans"
                    >
                      <span>{isLoading ? "Sending..." : "Send reset link"}</span>
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </button>
                  </form>
                )}

                <div className="pt-4 text-center">
                  <button
                    id="back-to-login-btn"
                    onClick={() => {
                      setShowResetPassword(false);
                      setResetEmailSent(false);
                      setErrorMessage('');
                    }}
                    type="button"
                    className="group inline-flex items-center gap-1.5 text-xs font-bold transition duration-150 text-blue-600 hover:text-blue-700 cursor-pointer font-sans"
                  >
                    <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5 text-blue-600" />
                    <span className="text-blue-600 hover:text-blue-700">Back to log in</span>
                  </button>
                </div>
              </motion.div>
            ) : step === 'auth' ? (
              /* ========================================================== */
              /* STEP 1: ULTRA PREMIUM LOGIN FORM                          */
              /* ========================================================== */
              <motion.div
                key="step-auth"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6 text-left"
              >
                <div className="flex flex-col items-center text-center">
                  {/* Glowing central icon with brighter multi-color gradient */}
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-600 flex items-center justify-center shadow-[0_4px_24px_rgba(6,182,212,0.35)] mb-6 flex-shrink-0 relative">
                    <span className="absolute inset-0 rounded-2xl bg-cyan-500/30 blur-md animate-pulse" />
                    {isRegistering ? (
                      <UserPlus className="h-6 w-6 text-white relative z-10" />
                    ) : (
                      <User className="h-6 w-6 text-white relative z-10" />
                    )}
                  </div>

                  <h2 className={`text-3xl sm:text-[2.2rem] font-black tracking-tight mb-2 font-sans leading-none ${textTitle}`}>
                    Welcome
                  </h2>
                  <p className={`text-xs md:text-sm font-medium leading-relaxed font-sans max-w-sm mb-6 ${textSub}`}>
                    {isRegistering 
                      ? "Unlock personalized curriculum boards, diagnostic practice exams, adaptive flashcards, parents tracking triggers, and AI study tutor feedback."
                      : "Welcome back! Reconnect to access your personalized exam simulations, real-time tracker digests, and interactive study streak charts."}
                  </p>
                </div>

                {/* Form Elements */}
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  
                  {isRegistering && (
                    <div className="space-y-1.5">
                      <label className={`block uppercase ${labelTextClass}`}>
                        USERNAME / FULL NAME
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                          <User className="h-4.5 w-4.5 text-slate-500" />
                        </div>
                        <input
                          type="text"
                          required
                          disabled={isLoading}
                          placeholder="johndoe"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          className={`block w-full pl-12 pr-6 py-3.5 focus:outline-none text-[13px] font-sans transition-all disabled:opacity-55 ${inputBgClass}`}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className={`block uppercase ${labelTextClass}`}>
                      EMAIL ADDRESS
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                        <Mail className="h-4.5 w-4.5 text-slate-500" />
                      </div>
                      <input
                        type="email"
                        required
                        disabled={isLoading}
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`block w-full pl-12 pr-6 py-3.5 focus:outline-none text-[13px] font-sans transition-all disabled:opacity-55 ${inputBgClass}`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className={`block uppercase ${labelTextClass}`}>
                        PASSWORD
                      </label>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                        <Lock className="h-4.5 w-4.5 text-slate-500" />
                      </div>
                      <input
                        type="password"
                        required
                        disabled={isLoading}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`block w-full pl-12 pr-6 py-3.5 focus:outline-none text-[13px] font-sans transition-all disabled:opacity-55 ${inputBgClass}`}
                      />
                    </div>
                  </div>

                  {/* Remember Me and Forgot Password bar */}
                  <div className="flex items-center justify-between pt-1 select-none">
                    <label className="flex items-center space-x-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className={`rounded h-4 w-4 cursor-pointer focus:ring-0 focus:ring-offset-0 ${darkMode ? 'border-[#1F2F55] bg-[#090E1F] text-[#06B6D4]' : 'border-slate-300 bg-white text-indigo-600'}`}
                      />
                      <span className={`text-xs font-semibold transition duration-150 ${darkMode ? 'text-slate-400 hover:text-slate-300' : 'text-slate-600 hover:text-slate-800'}`}>Remember me</span>
                    </label>
                    {!isRegistering && (
                      <button
                        type="button"
                        className={`text-xs font-bold transition duration-150 ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                        onClick={() => {
                          setResetEmail(email);
                          setShowResetPassword(true);
                          setResetEmailSent(false);
                          setErrorMessage('');
                        }}
                      >
                        FORGOT PASSWORD?
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="mt-6 w-full flex justify-center items-center py-4 px-6 text-xs tracking-widest uppercase font-black text-white clay-btn-indigo focus:outline-none transition-all cursor-pointer disabled:opacity-50"
                  >
                    <span>{isLoading ? "Please wait..." : (isRegistering ? "Continue" : "Sign In")}</span>
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </button>
                </form>

                {/* Separator */}
                <div className="relative my-6 select-none border-0">
                  <div className="absolute inset-0 flex items-center">
                    <div className={`w-full border-t ${separatorLineClass}`} />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className={`px-4 text-[10px] tracking-widest font-mono ${separatorTextBgClass}`}>
                      OR CONTINUE WITH
                    </span>
                  </div>
                </div>

                {/* Google Sign In */}
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleGoogleSubmit}
                  className={`w-full flex items-center justify-center py-4 px-6 text-[12px] uppercase tracking-widest font-bold transition-all cursor-pointer disabled:opacity-50 ${btnGoogleClass}`}
                >
                  <svg className="w-4 h-4 mr-2.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                  </svg>
                  <span>Sign in with Google</span>
                </button>

                {/* Account Toggle */}
                <div className={`pt-4 text-center text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {isRegistering ? (
                    <span>
                      Already have an account?{' '}
                      <button
                        onClick={() => setIsRegistering(false)}
                        type="button"
                        className={`text-[#06B6D4] font-extrabold tracking-wider uppercase font-sans cursor-pointer hover:underline ${darkMode ? 'hover:text-cyan-300' : 'hover:text-cyan-700'}`}
                      >
                        Sign In
                      </button>
                    </span>
                  ) : (
                    <span>
                      Don't have a scholar profile?{' '}
                      <button
                        onClick={() => setIsRegistering(true)}
                        type="button"
                        className={`text-[#06B6D4] font-extrabold tracking-wider uppercase font-sans cursor-pointer hover:underline ${darkMode ? 'hover:text-cyan-300' : 'hover:text-cyan-700'}`}
                      >
                        Register Now
                      </button>
                    </span>
                  )}
                </div>
              </motion.div>
            ) : (
              /* ========================================================== */
              /* STEP 2: CHOOSE ACCOUNT TYPE (REDESIGNED GATEWAY)            */
              /* ========================================================== */
              <motion.div
                key="step-role-select"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6 text-left"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#06b6d4] via-[#3b82f6] to-[#a855f7] flex items-center justify-center shadow-lg mb-6 relative">
                    <span className="absolute inset-0 rounded-2xl bg-[#a855f7]/25 blur-md animate-pulse" />
                    <Users className="h-6 w-6 text-white relative z-10" />
                  </div>

                  <h2 className={`text-3xl font-black tracking-tight mb-2 ${textTitle}`}>
                    Are you a student or parent?
                  </h2>
                  <p className={`text-xs md:text-sm font-medium leading-relaxed font-sans mb-6 ${textSub}`}>
                    {isRegistering 
                      ? "Choose your academic path role to finalize your registration and enter the portal."
                      : "Choose the role mapping authorized for this credential set."}
                  </p>
                </div>

                {/* Role Switch Selection items */}
                <div className="space-y-4">
                  {/* Student choice */}
                  <div
                    onClick={() => setSelectedRole('student')}
                    className={`p-5 cursor-pointer transition-all duration-300 flex items-start space-x-4 hover:scale-[1.01] ${
                      selectedRole === 'student'
                        ? 'clay-card-white border-cyan-500 ring-2 ring-cyan-500/20'
                        : 'clay-card-white border-transparent'
                    }`}
                  >
                    <div className={`p-3 rounded-2xl shrink-0 transition-all ${
                      selectedRole === 'student' ? 'clay-badge-indigo' : 'clay-card-white !rounded-2xl p-2.5 shadow-none'
                    }`}>
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className={`font-extrabold text-base ${textTitle}`}>I am a Student</h4>
                      <p className={`text-xs leading-normal mt-1 ${textSub}`}>
                        Interact with curriculum cards, query AI assistance, build mock prep tracks, and monitor grades.
                      </p>
                    </div>
                  </div>

                  {/* Parent choice */}
                  <div
                    onClick={() => setSelectedRole('parent')}
                    className={`p-5 cursor-pointer transition-all duration-300 flex flex-col space-y-4 hover:scale-[1.01] ${
                      selectedRole === 'parent'
                        ? 'clay-card-white border-purple-500 ring-2 ring-purple-500/20'
                        : 'clay-card-white border-transparent'
                    }`}
                  >
                    <div className="flex items-start space-x-4">
                      <div className={`p-3 rounded-2xl shrink-0 transition-all ${
                        selectedRole === 'parent' ? 'clay-badge-indigo' : 'clay-card-white !rounded-2xl p-2.5 shadow-none'
                      }`}>
                        <Users className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className={`font-extrabold text-base ${textTitle}`}>I am a Parent</h4>
                        <p className={`text-xs leading-normal mt-1 ${textSub}`}>
                          Oversee student mock sessions, review complete performance digests, and configure SMS/email triggers.
                        </p>
                      </div>
                    </div>

                    {/* Sliding companion email form when Parent role is selected */}
                    {selectedRole === 'parent' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className={`pt-4 border-t space-y-3.5 block ${darkMode ? 'border-purple-900/40' : 'border-purple-200'}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="space-y-1.5">
                          <label className={`block text-[10px] font-mono tracking-widest font-bold uppercase ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                            CHILD'S REGISTERED EMAIL ADDRESS
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                              <Mail className="h-4 w-4 text-purple-400" />
                            </div>
                            <input
                              type="email"
                              required
                              placeholder="blessing.w@school.edu"
                              value={childEmail}
                              onChange={(e) => setChildEmail(e.target.value)}
                              className={`block w-full pl-12 pr-6 py-3.5 focus:outline-none text-[13px] ${inputBgClass}`}
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className={`block text-[10px] font-mono tracking-widest font-bold uppercase ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                            CHILD'S PASSWORD (FOR WORKSPACE PAIRING)
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                              <Lock className="h-4 w-4 text-purple-400" />
                            </div>
                            <input
                              type="password"
                              required
                              placeholder="••••••••"
                              value={childPassword}
                              onChange={(e) => setChildPassword(e.target.value)}
                              className={`block w-full pl-12 pr-6 py-3.5 focus:outline-none text-[13px] ${inputBgClass}`}
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Submit role mapped key */}
                <div className="space-y-4 pt-4">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleFinalSubmit}
                    className="w-full flex justify-center items-center py-4 px-6 text-xs tracking-widest uppercase font-black text-white clay-btn-indigo focus:outline-none transition-all cursor-pointer disabled:opacity-50"
                  >
                    <span>{isLoading ? "Signing In..." : "Sign In"}</span>
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </button>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={async () => {
                      const currentUser = getCurrentUser();
                      if (currentUser) {
                        await logoutUser();
                      }
                      setStep('auth');
                    }}
                    className={`w-full text-center text-xs tracking-wider uppercase font-extrabold transition duration-200 ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    {getCurrentUser() ? "Sign Out & Cancel" : "Back to credentials"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Footer info & demo triggers */}
        <div className={`w-full max-w-[420px] mx-auto pt-8 border-t border-dashed ${darkMode ? 'border-[#1A284C]' : 'border-slate-200'}`}>
          <details className="group cursor-pointer">
            <summary className="list-none flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-[#64748B] select-none hover:text-cyan-500 transition-colors">
              <span>DEMO PROFILE SELECTION HANDLERS</span>
              <span className={`text-[7.5px] px-2 py-0.5 rounded-full group-open:rotate-180 transition-transform border ${darkMode ? 'bg-[#090E1F] border-[#1F2F55] text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>▼</span>
            </summary>
            
            <div className="grid grid-cols-2 gap-3 mt-4 text-center pb-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('student')}
                className="flex flex-col items-center justify-center p-4.5 text-[11px] font-black transition duration-200 cursor-pointer hover:scale-[1.03] clay-card-white"
              >
                <GraduationCap className="h-4.5 w-4.5 text-cyan-500 dark:text-cyan-400 mb-1.5" />
                <span className="text-[10px] tracking-wide">Blessing Williams</span>
                <span className="text-[8px] font-mono text-slate-500 mt-0.5 uppercase">Student Guest</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('parent')}
                className="flex flex-col items-center justify-center p-4.5 text-[11px] font-black transition duration-200 cursor-pointer hover:scale-[1.03] clay-card-white"
              >
                <Users className="h-4.5 w-4.5 text-purple-500 dark:text-purple-400 mb-1.5" />
                <span className="text-[10px] tracking-wide font-sans">Blessing Parent</span>
                <span className="text-[8px] font-mono text-slate-500 mt-0.5 uppercase">Parent Monitor</span>
              </button>
            </div>
          </details>
          <div className="mt-4 text-center text-[9px] font-mono tracking-wider text-slate-600">
            StudPal Integrated System © 2026 • Environment Sandboxed
          </div>
        </div>

      </div>

      {/* 2. RIGHT GRAPHICS COLUMN: BEAUTIFUL GLOWING TELEMETRY PRESENTATION */}
      <div className={`hidden lg:col-span-12 xl:col-span-7 lg:flex flex-col justify-center items-center p-12 overflow-hidden border-l relative ${rightColumnBorder} ${rightColumnBg}`}>
        {/* Dynamic mesh backgrounds with much smoother and brighter color gradient transitions */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-cyan-500/20 via-indigo-500/20 to-purple-500/10 blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-purple-500/20 via-pink-500/20 to-cyan-500/10 blur-[120px] animate-pulse-slow" />
        
        {/* Subtle dot matrix grid background overlay */}
        <div className="absolute inset-0 opacity-[0.05] select-none" style={{ backgroundImage: 'radial-gradient(ellipse at center, #06b6d4 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />

        {/* Content Wrapper */}
        <div className="relative z-10 max-w-lg w-full text-center flex flex-col items-center">
          
          <div className="px-5 py-2.5 clay-badge-indigo font-mono text-[9px] uppercase tracking-[0.25em] mb-6 font-black">
            STUDPAL COGNITIVE SYSTEMS
          </div>

          <h3 className={`text-4xl md:text-5xl font-sans tracking-tight mb-4 leading-[1.15] text-center font-black bg-clip-text text-transparent ${headingGradient}`}>
            AI-Powered Academic Mastery
          </h3>
          
          <p className={`text-xs sm:text-sm font-medium mb-12 max-w-sm leading-relaxed text-center font-sans ${rightPanelTextSub}`}>
            Tailor-made exam diagnostics, personalized learning paths, instant answers from AI agents, and complete parental transparency.
          </p>

          {/* High-Fidelity Glassmorphic Dashboard Widget (mimicking video card layout exactly) */}
          <div className={`w-full rounded-[2rem] p-7 relative overflow-hidden transition-all duration-300 hover:scale-[1.01] ${graphicsCardBg}`}>
            
            {/* Ambient inner card glows with softer, highly elegant colors */}
            <div className={`absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl ${darkMode ? 'bg-cyan-500/10' : 'bg-cyan-200/35'}`} />
            <div className={`absolute -bottom-12 -left-12 w-40 h-40 rounded-full blur-3xl ${darkMode ? 'bg-purple-500/8' : 'bg-purple-200/25'}`} />

            {/* Profile Bar */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3.5">
                <div className="relative">
                  <span className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-[#06b6d4] to-indigo-500 opacity-80 blur-xs" />
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-extrabold text-sm tracking-tighter relative z-10 clay-badge-indigo">
                    {studentName ? studentName.substring(0, 2).toUpperCase() : "BW"}
                  </div>
                  <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full bg-cyan-400 border-2 z-20 ${darkMode ? 'border-slate-950' : 'border-white'}`} />
                </div>
                <div className="text-left">
                  <div className={`text-sm font-black tracking-wide ${profileNameColor}`}>
                    {studentName || "Blessing Williams"}
                  </div>
                  <div className="text-[9px] font-mono tracking-widest text-slate-500 uppercase mt-0.5">
                    ID: {getCurrentUser()?.uid ? getCurrentUser()!.uid.substring(0, 8).toUpperCase() : "SANDBOX-DEV"}
                  </div>
                </div>
              </div>

              {/* Status Indicator pill */}
              <div className="px-3.5 py-1.5 clay-badge-indigo text-[8px] font-black tracking-wider uppercase flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>ONLINE PORTAL PREP</span>
              </div>
            </div>

            {/* Simulated Live Track Data Values */}
            <div className={`grid grid-cols-2 gap-4 border-t pt-5 ${separatorLineClass}`}>
              <div className="text-left space-y-1">
                <div className="text-[9px] font-mono tracking-wider text-slate-500 uppercase">
                  ACTIVE PROGRESS
                </div>
                <div className={`text-xl font-bold tracking-tight flex items-baseline ${profileNameColor}`}>
                  <span>{selectedRole === 'student' ? "18,596" : "MONITOR"}</span>
                  <span className="text-[10px] text-cyan-400 font-bold ml-1.5 font-sans">+4.2%</span>
                </div>
              </div>

              <div className="text-left space-y-1">
                <div className="text-[9px] font-mono tracking-wider text-slate-500 uppercase">
                  AUTHORIZED AS
                </div>
                <div className="text-xs font-mono font-black text-indigo-400 tracking-wider uppercase py-0.5">
                  📁 {selectedRole === 'student' ? 'Student Cohort' : 'Parent Monitor'}
                </div>
              </div>
            </div>

            {/* Sparkline Neon Path Graph Representing Score Projections */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono tracking-widest uppercase mb-2">
                <span>WEEKLY LEVEL TREND</span>
                <span className="text-cyan-400 font-bold">STREAK SECURED</span>
              </div>
              
              <div className="w-full clay-input p-3 h-20 relative flex items-center justify-center border-0 rounded-2xl">
                <svg className="w-full h-full" viewBox="0 0 320 80" preserveAspectRatio="none">
                  {/* Glowing linear gradient path */}
                  <defs>
                    <linearGradient id="neonGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Fill shape beneath line */}
                  <path
                    d="M 10 75 Q 50 15, 90 55 T 170 10 T 250 45 T 310 5 L 310 80 L 10 80 Z"
                    fill="url(#neonGradient)"
                  />
                  
                  {/* Cyan glowing neon stroke */}
                  <path
                    d="M 10 75 Q 50 15, 90 55 T 170 10 T 250 45 T 310 5"
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]"
                  />
                  
                  {/* Active node dot */}
                  <circle cx="310" cy="5" r="4.5" fill="#06b6d4" className="animate-ping" />
                  <circle cx="310" cy="5" r="3" fill="#ffffff" />
                </svg>
              </div>
            </div>

            {/* Custom Telemetry stats beneath graph */}
            <div className="grid grid-cols-3 gap-2 mt-5 text-[9px] font-mono uppercase text-slate-500 text-left">
              <div className="clay-card-white !rounded-xl p-2.5 shadow-none border-slate-100 dark:border-slate-800">
                <div className="text-[8px] text-slate-500 mb-0.5">ROLE CLIENT</div>
                <div className={`font-bold font-sans ${textWhiteDynamic}`}>PREMIUM GR</div>
              </div>
              <div className="clay-card-white !rounded-xl p-2.5 shadow-none border-slate-100 dark:border-slate-800">
                <div className="text-[8px] text-slate-500 mb-0.5">MOCKS PLANNED</div>
                <div className={`font-bold font-sans ${textWhiteDynamic}`}>6 ACTIVE</div>
              </div>
              <div className="clay-card-white !rounded-xl p-2.5 shadow-none border-slate-100 dark:border-slate-800">
                <div className="text-[8px] text-slate-500 mb-0.5">PREP STREAK</div>
                <div className="text-cyan-600 dark:text-cyan-400 font-bold font-sans">12 DAYS</div>
              </div>
            </div>

            {/* Glowing Action Button Anchor inside graphics */}
            <div className={`mt-6 flex items-center justify-between border-t pt-4 ${separatorLineClass}`}>
              <span className="text-[9px] font-mono tracking-widest text-slate-500">SECURE PROFILE STATUS GATED</span>
              <div className="flex items-center gap-1 text-cyan-400 font-mono text-[9px] font-extrabold uppercase">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500" />
                </span>
                <span>SYNC TERMINAL ACTIVE</span>
              </div>
            </div>

          </div>

          <div className="flex items-center justify-center gap-6 mt-10 text-slate-500 text-[11px] font-medium font-sans max-w-sm">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-cyan-400" /> AES-256 Credentials</span>
            <span>•</span>
            <span className="flex items-center gap-1.5"><Zap className="h-4 w-4 text-[#06B6D4]" /> Instant Synced Alerts</span>
          </div>

        </div>

      </div>

    </div>
  );
}
