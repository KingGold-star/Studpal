import React, { useState } from 'react';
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
} from 'lucide-react';
import { auth } from '../firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';

interface AuthPortalProps {
  onLogin: (role: 'student' | 'parent' | 'school', extraDetails?: any) => void;
  defaultRole?: 'student' | 'parent' | 'school';
  onBackToLanding?: () => void;
  darkMode?: boolean;
}

export default function AuthPortal({ onLogin, defaultRole = 'student', onBackToLanding, darkMode = false }: AuthPortalProps) {
  const [step, setStep] = useState<'auth' | 'role_select'>('auth');
  const [selectedRole, setSelectedRole] = useState<'student' | 'parent'>('student');
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studentName, setStudentName] = useState('');
  const [isRegistering, setIsRegistering] = useState(true);
  
  // Parental child association
  const [childEmail, setChildEmail] = useState('blessing.w@school.edu');
  const [childPassword, setChildPassword] = useState('');

  // Firebase states
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    setStep('role_select');
  };

  const handleGoogleSubmit = async () => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      setEmail(result.user.email || '');
      setStudentName(result.user.displayName || 'Google User');
      setStep('role_select');
    } catch (err: any) {
      console.error('Google Auth Error:', err);
      let friendlyMsg = 'Google Authentication failed. Please try again.';
      if (err.code === 'auth/popup-blocked') {
        friendlyMsg = 'Sign-in popup blocked by browser. Please enable popups or use email.';
      } else if (err.code === 'auth/popup-closed-by-user') {
        friendlyMsg = 'Authentication window closed. Please try again.';
      }
      setErrorMessage(friendlyMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      if (auth.currentUser) {
        // Authenticated through Google provider already - carry forward selection
        onLogin(selectedRole, {
          email: auth.currentUser.email || email,
          studentName: auth.currentUser.displayName || studentName || 'Google Scholar',
          isRegistering: isRegistering,
          uid: auth.currentUser.uid,
          childEmail: selectedRole === 'parent' ? childEmail : undefined,
        });
      } else {
        if (isRegistering) {
          // Register brand new user with Firebase Auth
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          onLogin(selectedRole, {
            email: email,
            studentName: studentName || 'New Scholar',
            isRegistering: true,
            uid: userCredential.user.uid,
            childEmail: selectedRole === 'parent' ? childEmail : undefined,
          });
        } else {
          // Sign in existing user with Firebase Auth
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          onLogin(selectedRole, {
            email: email,
            studentName: studentName || email.split('@')[0],
            isRegistering: false,
            uid: userCredential.user.uid,
            childEmail: selectedRole === 'parent' ? childEmail : undefined,
          });
        }
      }
    } catch (err: any) {
      console.error('Core Firebase Auth Error:', err);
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

  const handleQuickLogin = (role: 'student' | 'parent') => {
    // Quick login for demonstrations with automatic credentials creation if desired, or fallback
    if (role === 'student') {
      onLogin('student', { email: 'blessing.w@school.edu', studentName: 'Blessing Williams', uid: 'demo-student-uid' });
    } else if (role === 'parent') {
      onLogin('parent', { email: 'parent.monitor@email.com', childEmail: 'blessing.w@school.edu', uid: 'demo-parent-uid' });
    }
  };

  // Explicit Dynamic Theme Styling Variables (Protects against parent-iframe dark theme forcing)
  const wrapperBg = darkMode ? "bg-black text-white" : "bg-[#f8fafc] text-slate-800";
  const cardBg = darkMode ? "bg-[#02040a] border-slate-900 shadow-[0_8px_30px_rgba(0,0,0,0.3)]" : "bg-white border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)]";
  
  const btnBackClass = darkMode 
    ? "text-slate-400 hover:text-white bg-[#02040a] border-slate-800/60 hover:bg-slate-900" 
    : "text-slate-600 hover:text-slate-900 bg-white border-slate-200/60 hover:bg-slate-50";
  
  const textTitle = darkMode ? "text-white" : "text-slate-900";
  const textSub = darkMode ? "text-slate-400" : "text-slate-500";
  const labelTextClass = darkMode ? "text-slate-400" : "text-[#4b5563]";
  
  const inputBgClass = darkMode 
    ? "bg-[#090d16] border-slate-800/80 text-slate-100 placeholder-slate-500" 
    : "bg-[#f8fafc] border-slate-200 text-slate-900 placeholder-slate-400";
  
  const btnGoogleClass = darkMode 
    ? "border-slate-800/80 bg-[#02040a] text-slate-300 hover:bg-slate-900" 
    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50";
  
  const separatorLineClass = darkMode ? "border-slate-800/80" : "border-slate-100";
  const separatorTextBgClass = darkMode ? "bg-[#02040a] text-slate-500" : "bg-white text-slate-400";
  
  const studentCardClass = selectedRole === 'student'
    ? (darkMode ? 'border-blue-500 bg-blue-950/20 ring-4 ring-blue-500/5' : 'border-blue-600 bg-blue-50/20 ring-4 ring-blue-500/5')
    : (darkMode ? 'border-slate-800 bg-[#02040a] hover:border-slate-700' : 'border-slate-200 hover:border-slate-300 bg-white');
    
  const parentCardClass = selectedRole === 'parent'
    ? (darkMode ? 'border-purple-500 bg-purple-950/20 ring-4 ring-purple-500/5' : 'border-purple-600 bg-purple-50/10 ring-4 ring-purple-500/5')
    : (darkMode ? 'border-slate-800 bg-[#02040a] hover:border-slate-700' : 'border-slate-200 hover:border-slate-300 bg-white');

  const studentIconClass = selectedRole === 'student'
    ? 'bg-blue-600 text-white'
    : (darkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-500');

  const parentIconClass = selectedRole === 'parent'
    ? 'bg-purple-600 text-white'
    : (darkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-500');

  const parentInputBgClass = darkMode
    ? "bg-[#090d16] border-purple-900 text-slate-100 placeholder-slate-500"
    : "bg-[#fdfeff] border-purple-200 text-slate-900 placeholder-slate-400";

  return (
    <div className={`min-h-screen ${wrapperBg} flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans antialiased relative`} id="auth-portal-root">
      
      {/* Back button */}
      {onBackToLanding && (
        <div className="absolute top-6 left-6 z-10">
          <button
            onClick={() => {
              if (step === 'role_select') {
                setStep('auth');
              } else {
                onBackToLanding();
              }
            }}
            className={`flex items-center space-x-1 px-4 py-2 text-xs font-bold rounded-xl transition shadow-sm cursor-pointer border ${btnBackClass}`}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{step === 'role_select' ? 'Back to Credentials' : 'Back to Home'}</span>
          </button>
        </div>
      )}

      <motion.div 
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="sm:mx-auto sm:w-full sm:max-w-[460px]"
      >
        <div className={`py-10 px-6 sm:px-10 rounded-[2.5rem] border flex flex-col justify-between ${cardBg}`}>
          
          <AnimatePresence mode="wait">
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-5 p-4 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 rounded-2xl flex items-start space-x-2.5 text-left"
              >
                <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
                <span className="text-xs font-semibold text-red-600 dark:text-red-400 leading-relaxed font-sans">
                  {errorMessage}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {step === 'auth' ? (
            /* ========================================================== */
            /* STEP 1: STRAIGHTFORWARD CREDENTIALS FLOW                    */
            /* ========================================================== */
            <>
              <div className="flex flex-col items-center text-center">
                {/* Visual Icon */}
                <div className="w-16 h-16 rounded-[1.25rem] bg-gradient-to-tr from-[#3b82f6] to-[#a855f7] flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-5 relative animate-none">
                  {isRegistering ? (
                    <UserPlus className="h-7 w-7 text-white animate-none" />
                  ) : (
                    <User className="h-7 w-7 text-white animate-none" />
                  )}
                </div>

                <h2 className={`text-3.5xl font-extrabold tracking-tight font-sans ${textTitle}`}>
                  {isRegistering ? "Create Account" : "Sign In"}
                </h2>
                <p className={`mt-1.5 text-sm max-w-sm mx-auto mb-8 font-medium font-sans ${textSub}`}>
                  {isRegistering 
                    ? "Join StudyMaster and excel in your exams" 
                    : "Welcome back! Access your customized study system"}
                </p>
              </div>

              {/* Dynamic Form */}
              <form onSubmit={handleAuthSubmit} className="space-y-5 text-left">
                {isRegistering && (
                  <div className="space-y-1.5">
                    <label className={`block text-[11px] font-extrabold tracking-wider uppercase font-sans ${labelTextClass}`}>
                      USERNAME
                    </label>
                    <div className="relative rounded-2xl">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User className="h-4.5 w-4.5 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        required
                        disabled={isLoading}
                        placeholder="johndoe"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        className={`block w-full pl-11 pr-4 py-3.5 border rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-[13px] font-sans transition-all disabled:opacity-55 ${inputBgClass}`}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className={`block text-[11px] font-extrabold tracking-wider uppercase font-sans ${labelTextClass}`}>
                    EMAIL ADDRESS
                  </label>
                  <div className="relative rounded-2xl">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="h-4.5 w-4.5 text-slate-400" />
                    </div>
                    <input
                      type="email"
                      required
                      disabled={isLoading}
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`block w-full pl-11 pr-4 py-3.5 border rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-[13px] font-sans transition-all disabled:opacity-55 ${inputBgClass}`}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className={`block text-[11px] font-extrabold tracking-wider uppercase font-sans ${labelTextClass}`}>
                    PASSWORD
                  </label>
                  <div className="relative rounded-2xl">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-4.5 w-4.5 text-slate-400" />
                    </div>
                    <input
                      type="password"
                      required
                      disabled={isLoading}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`block w-full pl-11 pr-4 py-3.5 border rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-[13px] font-sans transition-all disabled:opacity-55 ${inputBgClass}`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-6 w-full flex justify-center items-center space-x-2 py-3.5 px-4 rounded-2xl text-sm font-bold text-white bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-[0.99] focus:outline-none transition-all shadow-[0_4px_16px_rgba(37,99,235,0.2)] dark:shadow-[0_4px_16px_rgba(37,99,235,0.1)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.3)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="font-bold flex items-center justify-center space-x-1">
                    <span>{isLoading ? "Please wait..." : "Continue"}</span>
                    <ArrowRight className="h-4 w-4 ml-1.5" />
                  </span>
                </button>
              </form>

              {/* Separator */}
              <div className="relative my-6 select-none border-0">
                <div className="absolute inset-0 flex items-center">
                  <div className={`w-full border-t ${separatorLineClass}`} />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className={`px-4 text-[10.5px] font-extrabold tracking-wider uppercase font-sans ${separatorTextBgClass}`}>
                    OR CONTINUE WITH
                  </span>
                </div>
              </div>

              {/* Google Button */}
              <div className="space-y-4">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleGoogleSubmit}
                  className={`w-full flex items-center justify-center py-3.5 px-4 border rounded-2xl text-[14px] font-semibold transition-colors shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${btnGoogleClass}`}
                >
                  <svg className="w-4.5 h-4.5 mr-2.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                  </svg>
                  <span className="font-semibold text-[13px]">Sign in with Google</span>
                </button>
              </div>

              {/* Register / Login toggle */}
              <div className={`mt-6 text-center text-[13px] font-semibold leading-relaxed font-sans ${textSub}`}>
                {isRegistering ? (
                  <>
                    Already have an account?{" "}
                    <button
                      onClick={() => setIsRegistering(false)}
                      type="button"
                      className="text-[#2563eb] hover:text-[#1d4ed8] dark:text-[#60a5fa] font-bold hover:underline cursor-pointer transition-colors ml-1"
                    >
                      Sign In
                    </button>
                  </>
                ) : (
                  <>
                    Don't have an account?{" "}
                    <button
                      onClick={() => setIsRegistering(true)}
                      type="button"
                      className="text-[#2563eb] hover:text-[#1d4ed8] dark:text-[#60a5fa] font-bold hover:underline cursor-pointer transition-colors ml-1"
                    >
                      Sign Up
                    </button>
                  </>
                )}
              </div>

              {/* Demo Sandbox Profiles */}
              <div className="mt-8 pt-6 border-t border-dashed border-slate-200 dark:border-slate-800/80">
                <details className="group cursor-pointer text-left">
                  <summary className="list-none flex items-center justify-between text-[11px] font-extrabold text-[#94a3b8] dark:text-[#475569] tracking-wider uppercase font-mono select-none">
                    <span>Demo Profiles Sandbox</span>
                    <span className="text-[9px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-900 rounded-full group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <div className="grid grid-cols-2 gap-3 mt-3 pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => handleQuickLogin('student')}
                      className="flex flex-col items-center justify-center p-3 border border-slate-200 dark:border-slate-800/60 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/10 dark:hover:bg-blue-950/10 text-[#475569] dark:text-slate-300 rounded-2xl text-[11px] font-bold transition-all cursor-pointer"
                    >
                      <GraduationCap className="h-4.5 w-4.5 text-blue-500 mb-1" />
                      <span>Blessing (Student)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickLogin('parent')}
                      className="flex flex-col items-center justify-center p-3 border border-slate-200 dark:border-slate-800/60 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/10 dark:hover:bg-blue-950/10 text-[#475569] dark:text-slate-300 rounded-2xl text-[11px] font-bold transition-all cursor-pointer"
                    >
                      <Users className="h-4.5 w-4.5 text-purple-500 mb-1" />
                      <span>Blessing Parent</span>
                    </button>
                  </div>
                </details>
              </div>
            </>
          ) : (
            /* ========================================================== */
            /* STEP 2: CHOOSE ACCOUNT TYPE (POST-AUTH SELECTION)           */
            /* ========================================================== */
            <>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-[1.25rem] bg-gradient-to-tr from-[#3b82f6] to-[#a855f7] flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-5 relative">
                  <Users className="h-7 w-7 text-white" />
                </div>

                <h2 className={`text-2.5xl font-extrabold tracking-tight font-sans ${textTitle}`}>
                  Account Type
                </h2>
                <p className={`mt-1.5 text-sm max-w-sm mx-auto mb-6 font-medium leading-relaxed font-sans ${textSub}`}>
                  {isRegistering ? "Tell us who you are to complete your sign-up" : "Select your profile gateway to access the workspace"}
                </p>
              </div>

              {/* Grid of Choices */}
              <div className="space-y-4 text-left">
                {/* 1. STUDENT CARD */}
                <div
                  onClick={() => setSelectedRole('student')}
                  className={`border-2 rounded-[1.5rem] p-5 cursor-pointer transition-all duration-200 flex items-start space-x-4 ${studentCardClass}`}
                >
                  <div className={`p-3 rounded-2xl shrink-0 transition-colors ${studentIconClass}`}>
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className={`font-extrabold text-base ${textTitle}`}>
                      I am a Student
                    </h3>
                    <p className={`text-xs leading-relaxed font-semibold ${textSub}`}>
                      Study curriculum topics, query the AI Study coach, and practice mock exams.
                    </p>
                  </div>
                </div>

                {/* 2. PARENT CARD */}
                <div
                  onClick={() => setSelectedRole('parent')}
                  className={`border-2 rounded-[1.5rem] p-5 cursor-pointer transition-all duration-200 flex flex-col space-y-4 ${parentCardClass}`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-2xl shrink-0 transition-colors ${parentIconClass}`}>
                      <Users className="h-6 w-6" />
                    </div>
                    <div className="space-y-1 block">
                      <h3 className={`font-extrabold text-base ${textTitle}`}>
                        I am a Parent
                      </h3>
                      <p className={`text-xs leading-relaxed font-semibold ${textSub}`}>
                        Track progress, view mock grades, and subscribe to diagnostic digest alerts.
                      </p>
                    </div>
                  </div>

                  {/* Child Email Slide-In Input (Only visible when Parent card is active) */}
                  {selectedRole === 'parent' && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="pt-3.5 border-t border-purple-100 dark:border-purple-950/40 space-y-3.5 text-left"
                      onClick={(e) => e.stopPropagation()} // Avoid triggering card toggle when clicking input
                    >
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-extrabold text-purple-700 dark:text-purple-400 tracking-wider font-sans uppercase">
                          CHILD'S REGISTERED EMAIL ADDRESS
                        </label>
                        <div className="relative rounded-2xl">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Mail className="h-4 w-4 text-purple-500 dark:text-purple-400" />
                          </div>
                          <input
                            type="email"
                            required
                            placeholder="blessing.w@school.edu"
                            value={childEmail}
                            onChange={(e) => setChildEmail(e.target.value)}
                            className={`block w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-[13px] ${parentInputBgClass}`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-extrabold text-purple-700 dark:text-purple-400 tracking-wider font-sans uppercase">
                          CHILD'S REGISTERED PASSWORD
                        </label>
                        <div className="relative rounded-2xl">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Lock className="h-4 w-4 text-purple-500 dark:text-purple-400" />
                          </div>
                          <input
                            type="password"
                            required
                            placeholder="••••••••"
                            value={childPassword}
                            onChange={(e) => setChildPassword(e.target.value)}
                            className={`block w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-[13px] ${parentInputBgClass}`}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="mt-8 space-y-4">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleFinalSubmit}
                  className="w-full flex justify-center items-center space-x-2 py-3.5 px-4 rounded-2xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] focus:outline-none transition-all shadow-[0_4px_16px_rgba(37,99,235,0.2)] dark:shadow-[0_4px_16px_rgba(37,99,235,0.1)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.3)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>{isLoading ? "Authenticating..." : isRegistering ? "Sign Up" : "Unlock Workspace"}</span>
                  {!isLoading && <ArrowRight className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => setStep('auth')}
                  className={`w-full py-2.5 px-4 text-xs font-semibold text-center transition-colors cursor-pointer disabled:opacity-50 ${textSub}`}
                >
                  Back to Credentials
                </button>
              </div>
            </>
          )}

        </div>
      </motion.div>
    </div>
  );
}
