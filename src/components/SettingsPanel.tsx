import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  Clock,
  Sparkles,
  Bell,
  Volume2,
  Trash2,
  Shield,
  Palette,
  CreditCard,
  Target,
  ChevronRight,
  ShieldAlert,
  Settings,
  X,
  Plus,
  Compass,
  ArrowRight,
  Lock,
  LogOut,
  HelpCircle,
  TrendingUp,
  MessageSquare,
  VolumeX,
  Wand2,
  Mail,
} from 'lucide-react';
import { UserProfile } from '../types';

interface SettingsPanelProps {
  user: UserProfile;
  onUpdateUser: (updatedFields: Partial<UserProfile>) => void;
  darkMode: boolean;
  onToggleDarkMode: (val: boolean) => void;
  onLogOut: () => void;
  onAwardXp: (amount: number, reason: string) => void;
}

export default function SettingsPanel({
  user,
  onUpdateUser,
  darkMode,
  onToggleDarkMode,
  onLogOut,
  onAwardXp,
}: SettingsPanelProps) {
  // Navigation sidebar items list
  const [activeSubTab, setActiveSubTab] = useState<string>('general');
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [editedName, setEditedName] = useState<string>(
    user.lastName ? `${user.firstName} ${user.lastName}` : user.firstName
  );
  const [editedEmail, setEditedEmail] = useState<string>(user.email);

  // Sync state if user prop changes
  useEffect(() => {
    setEditedName(user.lastName ? `${user.firstName} ${user.lastName}` : user.firstName);
    setEditedEmail(user.email);
  }, [user]);

  // Toggle States for Notifications & Preferences
  const [prefStudyHours, setPrefStudyHours] = useState<string>('2:00 PM - 8:00 PM');
  const [prefDailyGoal, setPrefDailyGoal] = useState<string>('4 hours');
  const [prefBreakInterval, setPrefBreakInterval] = useState<string>('25 min study / 5 min break');
  const [prefWeekStarts, setPrefWeekStarts] = useState<string>('Monday');

  // Multi-color Swatch Accent
  const [activeAccentColor, setActiveAccentColor] = useState<string>('blue'); // purple, blue, green, orange, magenta, teal

  // Notifications switches
  const [notifDailyPlan, setNotifDailyPlan] = useState<boolean>(true);
  const [notifTaskAlerts, setNotifTaskAlerts] = useState<boolean>(true);
  const [notifStreaks, setNotifStreaks] = useState<boolean>(true);
  const [notifWeeklyProgress, setNotifWeeklyProgress] = useState<boolean>(true);

  // Email Preferences toggles helper
  const defaultPrefs = {
    authAlerts: true,
    parentReports: true,
    subscriptionAlerts: true,
    referralMilestones: true,
    weeklyNewsletter: false
  };

  const emailPrefs = user.emailPreferences || defaultPrefs;

  const handleToggleEmailPref = (key: keyof typeof defaultPrefs) => {
    const updatedPrefs = {
      ...emailPrefs,
      [key]: !emailPrefs[key]
    };
    onUpdateUser({
      emailPreferences: updatedPrefs
    });
    onAwardXp(5, `Configured customized email subscription alert: ${key}`);
  };

  // Reminders Dropdowns
  const [reminderDaily, setReminderDaily] = useState<string>('8:00 AM');
  const [reminderEvening, setReminderEvening] = useState<string>('8:00 PM');
  const [reminderSnooze, setReminderSnooze] = useState<string>('10 minutes');

  // Focus Mode
  const [focusEnable, setFocusEnable] = useState<boolean>(true);
  const [focusAuto, setFocusAuto] = useState<boolean>(true);

  // Handle Edit profile state saving
  const handleSaveProfile = () => {
    const parts = editedName.trim().split(' ');
    const firstName = parts[0] || 'Student';
    const lastName = parts.slice(1).join(' ') || 'User';
    onUpdateUser({
      firstName,
      lastName,
      email: editedEmail.trim() || user.email,
    });
    setIsEditingProfile(false);
    onAwardXp(0, 'Updated security parameters and configured customized avatar bio!');
  };

  const navMenuItems = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'reminders', label: 'Reminders', icon: Clock },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'focus', label: 'Focus Mode', icon: Target },
    { id: 'privacy', label: 'Data & Privacy', icon: Shield },
    { id: 'account', label: 'Account', icon: Lock },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'email-preferences', label: 'Email Preferences', icon: Mail },
  ];

  return (
    <div className="space-y-6 text-left font-sans select-none" id="settings-stage-wrapper">
      {/* Settings Header Title */}
      <div className="flex justify-between items-center pb-2">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Settings
          </h1>
          <p className="text-sm text-slate-505 dark:text-slate-400 mt-1 font-medium">
            Customize your study experience and preferences
          </p>
        </div>
      </div>

      {/* Main Double Grid Dashboard Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* =======================================================
            LEFT COLUMN: SETTINGS LIST NAVIGATION & ILLUSTRATION CARD
            ======================================================= */}
        <div className="lg:col-span-3 flex flex-col space-y-8">
          {/* Nav List Wrapper */}
          <div className="bg-white dark:bg-[#0B0F19] border border-slate-100 dark:border-slate-800/60 p-4 rounded-3xl shadow-xs">
            <nav className="space-y-1">
              {navMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSubTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSubTab(item.id)}
                    className={`w-full flex items-center space-x-3.5 py-2.5 px-4 rounded-2xl text-[13.5px] font-bold tracking-tight transition duration-150 cursor-pointer text-left ${
                      isActive
                        ? 'bg-[#1E1B4B] dark:bg-indigo-950/40 text-indigo-100 dark:text-indigo-300 shadow-sm border-l-4 border-indigo-500'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon
                      className={`h-4.5 w-4.5 ${
                        isActive ? 'text-indigo-400' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Gorgeous Alarm Clock standing on Book Illustration */}
          <div className="hidden lg:flex flex-col items-center justify-center p-4">
            <div className="relative group w-44 h-44 drop-shadow-[0_8px_24px_rgba(99,102,241,0.25)] dark:drop-shadow-[0_8px_32px_rgba(99,102,241,0.15)] select-none">
              <svg viewBox="0 0 200 200" className="w-full h-full transform group-hover:scale-105 transition-all duration-300">
                {/* Book gradients */}
                <defs>
                  <linearGradient id="bookCoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4F46E5" />
                    <stop offset="100%" stopColor="#312E81" />
                  </linearGradient>
                  <linearGradient id="bookPageGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#E2E8F0" />
                    <stop offset="100%" stopColor="#FFFFFF" />
                  </linearGradient>
                  <linearGradient id="clockMetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#818CF8" />
                    <stop offset="50%" stopColor="#4F46E5" />
                    <stop offset="100%" stopColor="#3730A3" />
                  </linearGradient>
                  <radialGradient id="ringLight" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#818CF8" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Ambient glow light under clock support */}
                <ellipse cx="100" cy="165" rx="70" ry="15" fill="url(#ringLight)" opacity="0.6" className="animate-pulse" />

                {/* Stood stack of 2 notebooks on desk */}
                {/* Bottom book pages and cover */}
                <path d="M 40,160 L 160,160 L 170,165 L 50,165 Z" fill="#94A3B8" /> {/* base thickness */}
                <path d="M 35,152 L 155,152 Q 165,155 155,158 L 35,158 Z" fill="url(#bookPageGrad)" />
                <path d="M 30,154 Q 95,150 160,154 L 155,162 Q 95,158 35,162 Z" fill="url(#bookCoverGrad)" />

                {/* Top Book (slightly rotated accentuating visual rhythm) */}
                <g transform="rotate(-3 100 145)">
                  <path d="M 45,138 L 150,138 Q 158,141 150,144 L 45,144 Z" fill="#F1F5F9" />
                  <path d="M 40,140 Q 95,137 150,140 L 145,147 Q 95,144 40,147 Z" fill="#4338CA" />
                </g>

                {/* Small potted desk plant sitting next to stack */}
                <g id="pot-plant" transform="translate(145, 120)">
                  {/* Pot */}
                  <ellipse cx="15" cy="25" rx="10" ry="4" fill="#3B82F6" />
                  <path d="M 5,25 L 7,37 Q 15,40 23,37 L 25,25 Z" fill="#2563EB" />
                  {/* Plant stem & 2 Leaves with glowing center */}
                  <path d="M 15,25 Q 10,12 5,14 Q 10,22 15,25 Z" fill="#10B981" />
                  <path d="M 15,25 Q 22,8 28,12 Q 22,20 15,25 Z" fill="#059669" />
                  <path d="M 15,25 Q 14,5 15,4 Q 18,12 15,25 Z" fill="#34D399" />
                </g>

                {/* Retro Dual-Bell Alarm Clock standing centrally */}
                <g id="retro-alarm-clock">
                  {/* Feet of clock */}
                  <line x1="75" y1="130" x2="60" y2="152" stroke="url(#clockMetalGrad)" strokeWidth="6" strokeLinecap="round" />
                  <line x1="125" y1="130" x2="140" y2="152" stroke="url(#clockMetalGrad)" strokeWidth="6" strokeLinecap="round" />

                  {/* Ring Handle atop bells */}
                  <path d="M 85,55 Q 100,35 115,55" fill="none" stroke="url(#clockMetalGrad)" strokeWidth="5" strokeLinecap="round" />

                  {/* Left Bell */}
                  <g transform="translate(68, 62) rotate(-35)">
                    <ellipse cx="0" cy="0" rx="16" ry="10" fill="url(#clockMetalGrad)" />
                    <rect x="-10" y="4" width="20" height="4" fill="#312E81" rx="1" />
                  </g>

                  {/* Right Bell */}
                  <g transform="translate(132, 62) rotate(35)">
                    <ellipse cx="0" cy="0" rx="16" ry="10" fill="url(#clockMetalGrad)" />
                    <rect x="-10" y="4" width="20" height="4" fill="#312E81" rx="1" />
                  </g>

                  {/* Ring striker middle */}
                  <circle cx="100" cy="50" r="4" fill="#6366F1" />

                  {/* Central Main Case sphere */}
                  <circle cx="100" cy="100" r="38" fill="url(#clockMetalGrad)" />
                  <circle cx="100" cy="100" r="32" fill="#E0E7FF" />
                  <circle cx="100" cy="100" r="30" fill="#FFFFFF" />

                  {/* Clock Numbers Markers */}
                  <circle cx="100" cy="74" r="1.5" fill="#1E1B4B" /> {/* 12 */}
                  <circle cx="126" cy="100" r="1.5" fill="#1E1B4B" /> {/* 3 */}
                  <circle cx="100" cy="126" r="1.5" fill="#1E1B4B" /> {/* 6 */}
                  <circle cx="74" cy="100" r="1.5" fill="#1E1B4B" /> {/* 9 */}

                  {/* Clock Hands with custom study mode configuration (e.g. 2:05) */}
                  <line x1="100" y1="100" x2="100" y2="82" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" /> {/* minute */}
                  <line x1="100" y1="100" x2="114" y2="94" stroke="#4F46E5" strokeWidth="3.5" strokeLinecap="round" /> {/* hour */}

                  {/* Seconds Hand tick */}
                  <line x1="100" y1="100" x2="88" y2="112" stroke="#C084FC" strokeWidth="1" strokeLinecap="round" />
                  <circle cx="100" cy="100" r="2.5" fill="#4F46E5" />
                </g>
              </svg>

              {/* Glowing purple dots */}
              <div className="absolute top-1/4 left-1/3 w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping" />
              <div className="absolute bottom-1/3 right-1/4 w-1 h-1 bg-purple-400 rounded-full animate-pulse" />
            </div>
          </div>
        </div>

        {/* =======================================================
            RIGHT COLUMN: PRESET GRIDS OR EXPANDED PANELS
            ======================================================= */}
        <div className="lg:col-span-9 space-y-6">
          <AnimatePresence mode="wait">
            {activeSubTab === 'general' ? (
              <motion.div
                key="general-tab-grid"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.18 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {/* 1. PROFILE CARD */}
                <div className="bg-white dark:bg-[#0B0F19] border border-slate-100 dark:border-slate-800/60 p-6 rounded-3xl shadow-xs text-left relative flex flex-col justify-between h-48">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 tracking-tight">
                      Profile
                    </h3>
                    <button
                      onClick={() => setIsEditingProfile(true)}
                      className="text-xs font-extrabold px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    >
                      Edit Profile
                    </button>
                  </div>

                  {isEditingProfile ? (
                    <div className="space-y-2 mt-2">
                      <input
                        type="text"
                        value={editedName}
                        onChange={(e) => setEditedName(e.target.value)}
                        className="w-full text-xs p-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 dark:text-white"
                        placeholder="Candidate Name"
                      />
                      <div className="flex space-x-2">
                        <input
                          type="email"
                          value={editedEmail}
                          onChange={(e) => setEditedEmail(e.target.value)}
                          className="flex-1 text-xs p-2 rounded-lg border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 dark:text-white"
                          placeholder="Email Address"
                        />
                        <button
                          onClick={handleSaveProfile}
                          className="bg-indigo-600 text-white font-bold text-xs px-3 rounded-lg hover:bg-indigo-700"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-4 mt-2">
                      {/* Avatar container matching image and green active node */}
                      <div className="relative">
                        <img
                          src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${user.firstName || 'Alex'}&backgroundColor=b6e3f4`}
                          alt="Student Avatar"
                          className="w-14 h-14 rounded-full border border-slate-200 dark:border-indigo-950 object-cover"
                        />
                        <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white dark:border-[#0B0F19] shadow-sm animate-pulse" />
                      </div>
                      <div>
                        <strong className="text-base font-black text-slate-900 dark:text-white leading-tight">
                          {user.firstName} {user.lastName}
                        </strong>
                        <span className="block text-xs text-slate-400 mt-1">
                          {user.email}
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="border-t border-slate-50 dark:border-slate-800/40 pt-2 flex justify-between items-center text-[10.5px] text-slate-400">
                    <span>Account Status: {user.subscription === 'premium' ? 'Premium Academic' : 'Standard Learner'}</span>
                  </div>
                </div>

                {/* 3. APP APPEARANCE CARD */}
                <div className="bg-white dark:bg-[#0B0F19] border border-slate-100 dark:border-slate-800/60 p-6 rounded-3xl shadow-xs text-left space-y-4">
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 tracking-tight">
                    App Appearance
                  </h3>

                  {/* Tri Theme Graphic Selectors */}
                  <div className="grid grid-cols-2 gap-3">
                    {/* Light theme preview item */}
                    <button
                      onClick={() => onToggleDarkMode(false)}
                      className={`relative flex flex-col items-center justify-between p-2 rounded-2xl border transition duration-150 cursor-pointer h-18 text-[11px] font-bold ${
                        !darkMode
                          ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20 text-indigo-700'
                          : 'border-slate-100 dark:border-slate-800/80 hover:border-slate-300 text-slate-500'
                      }`}
                    >
                      <div className="w-full flex-1 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center p-1">
                        {/* Sun illustration */}
                        <div className="w-3.5 h-3.5 bg-amber-400 rounded-full animate-pulse shadow-sm shadow-amber-400/40" />
                        <div className="ml-1 w-6 h-1.5 bg-slate-200 rounded-xs" />
                      </div>
                      <span className="mt-1">Light</span>
                      {!darkMode && (
                        <div className="absolute top-1 right-1 w-3.5 h-3.5 bg-indigo-600 rounded-full flex items-center justify-center text-[8px] text-white font-black">
                          ✓
                        </div>
                      )}
                    </button>

                    {/* Dark theme preview item */}
                    <button
                      onClick={() => onToggleDarkMode(true)}
                      className={`relative flex flex-col items-center justify-between p-2 rounded-2xl border transition duration-150 cursor-pointer h-18 text-[11px] font-bold ${
                        darkMode
                          ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20 text-indigo-400'
                          : 'border-slate-100 dark:border-slate-800/80 hover:border-slate-300 text-slate-500'
                      }`}
                    >
                      <div className="w-full flex-1 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center p-1">
                        {/* Moon illustration */}
                        <div className="w-3.5 h-3.5 bg-indigo-400 rounded-full shadow-sm" />
                        <div className="ml-1 w-6 h-1.5 bg-slate-800 rounded-xs" />
                      </div>
                      <span className="mt-1">Dark</span>
                      {darkMode && (
                        <div className="absolute top-1 right-1 w-3.5 h-3.5 bg-indigo-500 rounded-full flex items-center justify-center text-[8px] text-white font-black">
                          ✓
                        </div>
                      )}
                    </button>
                  </div>
                </div>

                {/* 4. NOTIFICATIONS SWITCHES CARD */}
                <div className="bg-white dark:bg-[#0B0F19] border border-slate-100 dark:border-slate-800/60 p-6 rounded-3xl shadow-xs text-left space-y-4 select-none">
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 tracking-tight">
                    Notifications
                  </h3>

                  <div className="space-y-3.5 text-xs">
                    {/* Row 1 */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center">
                          <Bell className="h-4 w-4" />
                        </div>
                        <div>
                          <strong className="text-slate-800 dark:text-slate-200 block text-xs">Daily Plan Reminder</strong>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Get reminded of your today's plan</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setNotifDailyPlan(!notifDailyPlan)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer ${
                          notifDailyPlan ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      >
                        <div
                          className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform duration-200 ${
                            notifDailyPlan ? 'translate-x-[18px]' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Row 2 */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 rounded-xl flex items-center justify-center">
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <div>
                          <strong className="text-slate-800 dark:text-slate-200 block text-xs">Task Completion Alerts</strong>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Get notified when tasks are due</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setNotifTaskAlerts(!notifTaskAlerts)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer ${
                          notifTaskAlerts ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      >
                        <div
                          className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform duration-200 ${
                            notifTaskAlerts ? 'translate-x-[18px]' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Row 3 */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 bg-amber-50 dark:bg-amber-950/20 text-amber-650 dark:text-amber-400 rounded-xl flex items-center justify-center">
                          <TrendingUp className="h-4 w-4" />
                        </div>
                        <div>
                          <strong className="text-slate-800 dark:text-slate-200 block text-xs">Study Streak Alerts</strong>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Stay motivated and consistent</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setNotifStreaks(!notifStreaks)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer ${
                          notifStreaks ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      >
                        <div
                          className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform duration-200 ${
                            notifStreaks ? 'translate-x-[18px]' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Row 4 */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 bg-blue-50 dark:bg-blue-950/15 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
                          <Volume2 className="h-4 w-4" />
                        </div>
                        <div>
                          <strong className="text-slate-800 dark:text-slate-200 block text-xs">Weekly Progress Report</strong>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Receive weekly summary</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setNotifWeeklyProgress(!notifWeeklyProgress)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer ${
                          notifWeeklyProgress ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      >
                        <div
                          className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform duration-200 ${
                            notifWeeklyProgress ? 'translate-x-[18px]' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 5. STUDY REMINDERS CARD */}
                <div className="bg-white dark:bg-[#0B0F19] border border-slate-100 dark:border-slate-800/60 p-6 rounded-3xl shadow-xs text-left space-y-4 select-none">
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 tracking-tight">
                    Study Reminders
                  </h3>

                  <div className="space-y-3.5 text-xs">
                    {/* Time Input 1 */}
                    <div className="space-y-1">
                      <label className="text-[9.5px] uppercase font-mono font-bold text-slate-450 dark:text-slate-500 block">
                        Daily reminder time
                      </label>
                      <div className="relative">
                        <select
                          value={reminderDaily}
                          onChange={(e) => setReminderDaily(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-2.5 pl-9 outline-none focus:border-indigo-650 text-slate-850 dark:text-white font-bold cursor-pointer transition"
                        >
                          <option value="6:00 AM">6:00 AM</option>
                          <option value="7:00 AM">7:00 AM</option>
                          <option value="8:00 AM">8:00 AM</option>
                          <option value="9:00 AM">9:00 AM</option>
                          <option value="10:00 AM">10:00 AM</option>
                        </select>
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Clock className="h-4 w-4 text-slate-400" />
                        </div>
                      </div>
                    </div>

                    {/* Time Input 2 */}
                    <div className="space-y-1">
                      <label className="text-[9.5px] uppercase font-mono font-bold text-slate-450 dark:text-slate-500 block">
                        Evening review reminder
                      </label>
                      <div className="relative">
                        <select
                          value={reminderEvening}
                          onChange={(e) => setReminderEvening(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-2.5 pl-9 outline-none focus:border-indigo-650 text-slate-850 dark:text-white font-bold cursor-pointer transition"
                        >
                          <option value="6:00 PM">6:00 PM</option>
                          <option value="7:00 PM">7:00 PM</option>
                          <option value="8:00 PM">8:00 PM</option>
                          <option value="9:00 PM">9:00 PM</option>
                          <option value="10:00 PM">10:00 PM</option>
                        </select>
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Bell className="h-4 w-4 text-slate-400" />
                        </div>
                      </div>
                    </div>

                    {/* Duration Input 3 */}
                    <div className="space-y-1">
                      <label className="text-[9.5px] uppercase font-mono font-bold text-slate-450 dark:text-slate-500 block">
                        Snooze duration
                      </label>
                      <div className="relative">
                        <select
                          value={reminderSnooze}
                          onChange={(e) => setReminderSnooze(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-2.5 pl-9 outline-none focus:border-indigo-650 text-slate-850 dark:text-white font-bold cursor-pointer transition"
                        >
                          <option value="5 minutes">5 minutes</option>
                          <option value="10 minutes">10 minutes</option>
                          <option value="15 minutes">15 minutes</option>
                          <option value="30 minutes">30 minutes</option>
                        </select>
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Settings className="h-4 w-4 text-slate-400" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 6. FOCUS MODE AND HOLOGRAPHIC BRAIN ANIMATION */}
                <div className="bg-white dark:bg-[#0B0F19] border border-slate-100 dark:border-slate-800/60 p-6 rounded-3xl shadow-xs text-left flex flex-col justify-between h-72 relative select-none">
                  <div className="space-y-3.5">
                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 tracking-tight">
                      Focus Mode
                    </h3>

                    <div className="space-y-3 text-xs pr-20 md:pr-24">
                      {/* Row 1 */}
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <strong className="text-slate-800 dark:text-slate-200 block text-[11px] font-bold">Enable Focus Mode</strong>
                          <span className="text-[9.5px] text-slate-450 block leading-tight mt-0.5">Block distracting apps & notifications</span>
                        </div>
                        <button
                          onClick={() => setFocusEnable(!focusEnable)}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer shrink-0 ${
                            focusEnable ? 'bg-indigo-650' : 'bg-slate-200 dark:bg-slate-800'
                          }`}
                        >
                          <div
                            className={`bg-white w-4 h-4 rounded-full shadow transform duration-200 ${
                              focusEnable ? 'translate-x-[16px]' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Row 2 */}
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <strong className="text-slate-800 dark:text-slate-200 block text-[11px] font-bold">Start automatically</strong>
                          <span className="text-[9.5px] text-slate-450 block leading-tight mt-0.5">During study hours</span>
                        </div>
                        <button
                          onClick={() => setFocusAuto(!focusAuto)}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer shrink-0 ${
                            focusAuto ? 'bg-indigo-650' : 'bg-slate-200 dark:bg-slate-800'
                          }`}
                        >
                          <div
                            className={`bg-white w-4 h-4 rounded-full shadow transform duration-200 ${
                              focusAuto ? 'translate-x-[16px]' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Row 3 */}
                      <div className="flex items-center justify-between text-slate-500 pt-1 border-t border-slate-50 dark:border-slate-850/30 font-semibold text-[11px] cursor-pointer hover:text-indigo-600 transition">
                        <span>Block Social Media</span>
                        <div className="flex items-center text-slate-400 font-bold">
                          <span className="text-[9px] mr-1">Instagram, TikTok...</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Holographic Glowing SVG Brain Container aligned inside right side of Focus Module */}
                  <div className="absolute right-3 bottom-8 w-24 h-24 md:w-28 md:h-28 drop-shadow-[0_0_15px_rgba(59,130,246,0.35)] flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <defs>
                        <radialGradient id="holoGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                        </radialGradient>
                        <linearGradient id="brainLines" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#60A5FA" />
                          <stop offset="50%" stopColor="#818CF8" />
                          <stop offset="100%" stopColor="#C084FC" />
                        </linearGradient>
                      </defs>

                      {/* Holo target base platform */}
                      <ellipse cx="50" cy="85" rx="30" ry="8" fill="url(#holoGlow)" className="animate-pulse" />
                      <ellipse cx="50" cy="85" rx="20" ry="5" fill="none" stroke="#2563EB" strokeWidth="1" strokeDasharray="3,1" />
                      <ellipse cx="50" cy="85" rx="14" ry="3" fill="none" stroke="#60A5FA" strokeWidth="1.5" />

                      {/* Laser scanners lines rising upwards */}
                      <line x1="28" y1="83" x2="38" y2="45" stroke="#3B82F6" strokeWidth="0.5" strokeDasharray="1,2" opacity="0.4" />
                      <line x1="72" y1="83" x2="62" y2="45" stroke="#3B82F6" strokeWidth="0.5" strokeDasharray="1,2" opacity="0.4" />

                      {/* Futuristic Brain Node network */}
                      <g className="animate-bounce" style={{ animationDuration: '4s' }}>
                        {/* Brain outlines glowing nodes */}
                        {/* Left hemisphere lobes */}
                        <path
                          d="M48,25 C34,25 25,32 25,48 C25,58 32,65 42,68 C44,69 48,64 48,60 C48,55 45,54 45,46 C45,38 48,32 48,25 Z"
                          fill="none"
                          stroke="url(#brainLines)"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {/* Right hemisphere lobes */}
                        <path
                          d="M52,25 C66,25 75,32 75,48 C75,58 68,65 58,68 C56,69 52,64 52,60 C52,55 55,54 55,46 C55,38 52,32 52,25 Z"
                          fill="none"
                          stroke="url(#brainLines)"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {/* Inter-neuronal micro connectors */}
                        <path d="M48,32 C40,36 40,44 48,48 Q44,52 35,52" fill="none" stroke="#818CF8" strokeWidth="1" opacity="0.75" />
                        <path d="M52,32 C60,36 60,44 52,48 Q56,52 65,52" fill="none" stroke="#818CF8" strokeWidth="1" opacity="0.75" />
                        <path d="M48,58 L52,58" stroke="#F472B6" strokeWidth="1.5" />

                        {/* Spark dots glowing */}
                        <circle cx="36" cy="38" r="1.5" fill="#FFFFFF" className="animate-ping" />
                        <circle cx="64" cy="38" r="1.5" fill="#FFFFFF" className="animate-ping" />
                        <circle cx="50" cy="25" r="2" fill="#60A5FA" />
                        <circle cx="28" cy="50" r="2" fill="#C084FC" />
                        <circle cx="72" cy="50" r="2" fill="#C084FC" />
                        <circle cx="42" cy="62" r="1.5" fill="#34D399" />
                        <circle cx="58" cy="62" r="1.5" fill="#34D399" />
                      </g>
                    </svg>
                  </div>
                </div>

                {/* 7. DATA & PRIVACY CARD */}
                <div className="bg-white dark:bg-[#0B0F19] border border-slate-100 dark:border-slate-800/60 p-6 rounded-3xl shadow-xs text-left h-48 flex flex-col justify-between select-none">
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 tracking-tight">
                    Data & Privacy
                  </h3>

                  <div className="space-y-3.5 text-xs">
                    {/* Row Item 1 */}
                    <button
                      onClick={() => {
                        alert('Data compile process initiated. We are packaging your personal study statistics records in CSV/JSON. This file will be transmitted shortly to your inbox: ' + user.email);
                        onAwardXp(0, 'Exported raw history logs archive!');
                      }}
                      className="w-full flex items-center justify-between text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition"
                    >
                      <div className="text-left">
                        <strong className="text-slate-800 dark:text-slate-200 block text-xs font-bold">Download My Data</strong>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Export your study data</span>
                      </div>
                      <ChevronRight className="h-4.5 w-4.5 text-slate-400" />
                    </button>

                    {/* Row Item 2 */}
                    <button
                      onClick={() => {
                        if (confirm('Are you absolutely sure you desire to clear all active learning track indicators, completed study progress, and mock test scores? This is permanent and clears offline cache!')) {
                          alert('Profile statistics reset successfully.');
                          onUpdateUser({ xp: 0, level: 1 });
                        }
                      }}
                      className="w-full flex items-center justify-between text-slate-500 dark:text-slate-400 hover:text-rose-650 transition"
                    >
                      <div className="text-left">
                        <strong className="text-rose-600 dark:text-rose-400 block text-xs font-bold">Clear Study History</strong>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Reset your progress history</span>
                      </div>
                      <ChevronRight className="h-4.5 w-4.5 text-slate-400" />
                    </button>

                    {/* Row Item 3 */}
                    <button
                      onClick={() => alert('Baselines privacy policies loaded. Shared credentials are encrypted.')}
                      className="w-full flex items-center justify-between text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition"
                    >
                      <div className="text-left">
                        <strong className="text-slate-800 dark:text-slate-200 block text-xs font-bold">Privacy Settings</strong>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Manage your data and privacy</span>
                      </div>
                      <ChevronRight className="h-4.5 w-4.5 text-slate-400" />
                    </button>
                  </div>
                </div>

                {/* =======================================================
                    UNIVERSAL STATIC FOLLIAGE BOTTOM BAR
                    ======================================================= */}
                <div className="md:col-span-2 border-t border-slate-100 dark:border-slate-850/40 pt-4 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 dark:text-slate-500 gap-4">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono">App Version v1.0.0</span>
                    <span className="h-1 w-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
                    <span>Client Cloud Build</span>
                  </div>

                  {/* High emphasis visual Tip pill */}
                  <div className="py-1 px-4 rounded-full bg-indigo-50/65 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-300 text-[11px] font-bold border border-indigo-100/30 dark:border-transparent tracking-tight animate-pulse">
                    ⭐ Tip: Consistency is the key to success!
                  </div>

                  {/* Secondary Logout */}
                  <button
                    onClick={onLogOut}
                    className="flex items-center space-x-1.5 text-rose-600 dark:text-rose-400 hover:underline font-bold cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log out</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              /* INDIVIDUAL DETAILED TABS SWITCH PANELS */
              <motion.div
                key={activeSubTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="bg-white dark:bg-[#0B0F19] border border-slate-100 dark:border-slate-800/60 p-6 rounded-3xl shadow-xs text-left"
              >
                {/* Back button to dashboard overview */}
                <button
                  onClick={() => setActiveSubTab('general')}
                  className="mb-4 text-xs font-bold text-slate-500 hover:text-indigo-650 flex items-center space-x-1"
                >
                  <span>← Back to General Overview Settings</span>
                </button>

                {activeSubTab === 'profile' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">Profile Management</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 block mb-1">First Name</label>
                        <input
                          type="text"
                          value={user.firstName}
                          onChange={(e) => onUpdateUser({ firstName: e.target.value })}
                          className="w-full text-xs p-2.5 rounded-xl border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 block mb-1">Last Name</label>
                        <input
                          type="text"
                          value={user.lastName}
                          onChange={(e) => onUpdateUser({ lastName: e.target.value })}
                          className="w-full text-xs p-2.5 rounded-xl border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-[11px] font-bold text-slate-400 block mb-1">Registered School/Hub Code</label>
                        <input
                          type="text"
                          value="StudPal National Academy"
                          readOnly
                          className="w-full text-xs p-2.5 rounded-xl border dark:border-slate-800 bg-slate-100 dark:bg-slate-950/60 text-slate-500 block select-none cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeSubTab === 'preferences' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">Study Preferences</h2>
                    <div className="space-y-4 text-xs font-sans">
                      <div>
                        <label className="font-bold text-slate-600 block mb-1">Preferred Daily Study Hours Block</label>
                        <select
                          value={prefStudyHours}
                          onChange={(e) => setPrefStudyHours(e.target.value)}
                          className="w-full text-xs p-2.5 rounded-xl border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 dark:text-white"
                        >
                          <option value="2:00 PM - 8:00 PM">2:00 PM - 8:00 PM</option>
                          <option value="8:00 AM - 12:00 PM">8:00 AM - 12:00 PM</option>
                          <option value="6:00 PM - 10:00 PM">6:00 PM - 10:00 PM</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-600 block mb-1">Target Daily Study Hours Goal</label>
                        <select
                          value={prefDailyGoal}
                          onChange={(e) => setPrefDailyGoal(e.target.value)}
                          className="w-full text-xs p-2.5 rounded-xl border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 dark:text-white"
                        >
                          <option value="2 hours">2 hours</option>
                          <option value="4 hours">4 hours</option>
                          <option value="6 hours">6 hours</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-600 block mb-1">Break Interval Configuration</label>
                        <select
                          value={prefBreakInterval}
                          onChange={(e) => setPrefBreakInterval(e.target.value)}
                          className="w-full text-xs p-2.5 rounded-xl border dark:border-slate-800 bg-slate-50 dark:bg-slate-900 dark:text-white"
                        >
                          <option value="25 min study / 5 min break">25 min study / 5 min break (Pomodoro)</option>
                          <option value="50 min study / 10 min break">50 min study / 10 min break</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {activeSubTab === 'notifications' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">Granular Notification Options</h2>
                    <p className="text-xs text-slate-500">Configure parameters for automated alerts and in-app system highlights.</p>
                    <div className="border border-slate-100 dark:border-slate-800 p-4 rounded-2xl space-y-3">
                      <label className="flex items-center space-x-3 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-350">
                        <input type="checkbox" defaultChecked className="rounded text-indigo-650" />
                        <span>Email weekly progress reports to parent monitors</span>
                      </label>
                      <label className="flex items-center space-x-3 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-350">
                        <input type="checkbox" defaultChecked className="rounded text-indigo-650" />
                        <span>SMS critical alerts for upcoming exam prep countdowns</span>
                      </label>
                    </div>
                  </div>
                )}

                {activeSubTab === 'reminders' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">Alarms & Reminders</h2>
                    <p className="text-xs text-slate-500">Set snooze time scales and review prompts triggered inside your browser stage.</p>
                  </div>
                )}

                {activeSubTab === 'appearance' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-lg font-black text-slate-900 dark:text-white">Visual Styling Parameters</h2>
                      <p className="text-xs text-slate-500">Enable high-contrast mode, modify active fonts, or disable animated transitions.</p>
                    </div>

                    {/* Visual Appearance & Custom Cursor Card (Recreating the user's mockup image exactly) */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-[0_4px_24px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.25)] p-6 rounded-[24px] space-y-6">
                      
                      {/* Appearance Section Header - Exact Match */}
                      <div className="flex items-center space-x-3.5">
                        <div className="h-10 w-10 bg-[#F1F0FF] dark:bg-indigo-950/50 text-indigo-650 dark:text-indigo-400 rounded-2xl flex items-center justify-center shadow-sm">
                          <Wand2 className="h-5 w-5" />
                        </div>
                        <h3 className="text-base font-bold text-slate-850 dark:text-white">Appearance</h3>
                      </div>

                      {/* Custom Cursor Option Block */}
                      <div className="flex items-center justify-between">
                        <div>
                          <strong className="text-[13px] font-bold text-slate-850 dark:text-slate-200 block">Custom Cursor</strong>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {user.customCursorStyle === 'magic-stick' 
                              ? 'Animated magic-stick cursor with particle effects'
                              : 'Animated mascot cursor with particle effects'}
                          </span>
                        </div>
                        <button
                          onClick={() => onUpdateUser({ customCursorEnabled: user.customCursorEnabled === false })}
                          className={`w-11 h-6.5 rounded-full p-1 transition-all duration-300 focus:outline-none cursor-pointer relative ${
                            user.customCursorEnabled !== false 
                              ? 'bg-[#00BCD4] shadow-[0_0_10px_rgba(0,188,212,0.3)]' 
                              : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                        >
                          <div
                            className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform duration-300 ${
                              user.customCursorEnabled !== false ? 'translate-x-[18px]' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Additional customization if enabled: Choose Cursor Style and Trail */}
                      {user.customCursorEnabled !== false && (
                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4 animate-fadeIn">
                          {/* Style Selection */}
                          <div className="flex items-center justify-between">
                            <div>
                              <strong className="text-[11.5px] font-bold text-slate-750 dark:text-slate-300 block">Mascot or Magic Stick Style</strong>
                              <span className="text-[10px] text-slate-400 block mt-0.5">Choose your favorite custom floating design</span>
                            </div>
                            <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl">
                              <button
                                onClick={() => onUpdateUser({ customCursorStyle: 'mascot' })}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                                  user.customCursorStyle !== 'magic-stick'
                                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                                }`}
                              >
                                Mascot
                              </button>
                              <button
                                onClick={() => onUpdateUser({ customCursorStyle: 'magic-stick' })}
                                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                                  user.customCursorStyle === 'magic-stick'
                                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                                }`}
                              >
                                Magic Stick
                              </button>
                            </div>
                          </div>

                          {/* Trail Toggle */}
                          <div className="flex items-center justify-between">
                            <div>
                              <strong className="text-[11.5px] font-bold text-slate-750 dark:text-slate-300 block">Enable Cursor Particle Trail</strong>
                              <span className="text-[10px] text-slate-400 block mt-0.5">Show glowing particles fading dynamically after movement</span>
                            </div>
                            <button
                              onClick={() => onUpdateUser({ cursorTrailEnabled: user.cursorTrailEnabled === false })}
                              className={`w-10 h-5.5 rounded-full p-0.5 transition-all duration-300 focus:outline-none cursor-pointer relative ${
                                user.cursorTrailEnabled !== false 
                                  ? 'bg-[#00BCD4]' 
                                  : 'bg-slate-200 dark:bg-slate-800'
                              }`}
                            >
                              <div
                                className={`bg-white w-4.5 h-4.5 rounded-full shadow-sm transform duration-300 ${
                                  user.cursorTrailEnabled !== false ? 'translate-x-[18px]' : 'translate-x-0'
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeSubTab === 'focus' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">AI Focus Shield Rules</h2>
                    <p className="text-xs text-slate-500">Customize blocks lists and set strict rules which help maintain high focus scores.</p>
                  </div>
                )}

                {activeSubTab === 'privacy' && (
                  <div className="space-y-6 text-xs text-slate-700 dark:text-slate-300">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">Data Governance</h2>
                    <p className="leading-relaxed">All mock exam scores, practice history, and syllabus items are processed using zero-knowledge models. You can retrieve a downloadable copy of all cached metrics at any time.</p>
                  </div>
                )}

                {activeSubTab === 'account' && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">Account Parameters</h2>
                    <div className="text-xs font-medium space-y-3">
                      <div>
                        <span className="text-[11px] text-slate-400 block uppercase font-mono">Current Tier</span>
                        <strong className="text-indigo-600 block text-sm mt-0.5">StudPal Pro Starter Account</strong>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-400 block uppercase font-mono">Login Credentials</span>
                        <strong className="block text-slate-800 dark:text-white mt-0.5">{user.email} (Authenticated via OAuth/Google)</strong>
                      </div>
                    </div>
                  </div>
                )}

                {activeSubTab === 'subscription' && (
                  <div className="space-y-6 text-xs text-slate-700 dark:text-slate-350">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">Billing & Plan</h2>
                    <div className="bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 p-5 rounded-2xl">
                      <strong className="text-indigo-900 dark:text-indigo-300 block text-sm font-bold">Standard Student Free Sandbox</strong>
                      <span className="block text-slate-450 mt-1">Unlock unrestricted exam simulations, customized AI Socratic audio modules, and teacher tracking integrations by upgrading now.</span>
                    </div>
                  </div>
                )}

                {activeSubTab === 'email-preferences' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-lg font-black text-slate-900 dark:text-white">Email Preferences</h2>
                      <p className="text-xs text-slate-500 mt-1">Manage which transactional and advisory emails you receive from StudPal.</p>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-6 rounded-[24px] space-y-6">
                      
                      {/* Section Heading */}
                      <div className="flex items-center space-x-3.5">
                        <div className="h-10 w-10 bg-[#E0F2FE] dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 rounded-2xl flex items-center justify-center shadow-sm">
                          <Mail className="h-5 w-5" />
                        </div>
                        <h3 className="text-base font-bold text-slate-850 dark:text-white">Configure Alerts</h3>
                      </div>

                      <div className="space-y-5">
                        {/* 1. Auth Alerts */}
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-[13.5px] font-bold text-slate-850 dark:text-slate-200 block">Security & Auth Alerts</strong>
                            <span className="text-[11px] text-slate-400 block mt-0.5">Password resets, sign-in alerts, and account changes</span>
                          </div>
                          <button
                            onClick={() => handleToggleEmailPref('authAlerts')}
                            className={`w-11 h-6.5 rounded-full p-1 transition-all duration-350 cursor-pointer relative ${
                              emailPrefs.authAlerts ? 'bg-indigo-600 shadow-sm' : 'bg-slate-200 dark:bg-slate-850'
                            }`}
                          >
                            <div
                              className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform duration-350 ${
                                emailPrefs.authAlerts ? 'translate-x-[18px]' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        {/* 2. Parent Reports */}
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-[13.5px] font-bold text-slate-850 dark:text-slate-200 block">Parent Supervisor Digests</strong>
                            <span className="text-[11px] text-slate-400 block mt-0.5">Weekly and monthly automated learning progress metrics</span>
                          </div>
                          <button
                            onClick={() => handleToggleEmailPref('parentReports')}
                            className={`w-11 h-6.5 rounded-full p-1 transition-all duration-350 cursor-pointer relative ${
                              emailPrefs.parentReports ? 'bg-indigo-600 shadow-sm' : 'bg-slate-200 dark:bg-slate-850'
                            }`}
                          >
                            <div
                              className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform duration-350 ${
                                emailPrefs.parentReports ? 'translate-x-[18px]' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        {/* 3. Subscription Alerts */}
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-[13.5px] font-bold text-slate-850 dark:text-slate-200 block">Subscription & Billing Updates</strong>
                            <span className="text-[11px] text-slate-400 block mt-0.5">Invoice summaries, billing updates, and plan upgrades</span>
                          </div>
                          <button
                            onClick={() => handleToggleEmailPref('subscriptionAlerts')}
                            className={`w-11 h-6.5 rounded-full p-1 transition-all duration-350 cursor-pointer relative ${
                              emailPrefs.subscriptionAlerts ? 'bg-indigo-600 shadow-sm' : 'bg-slate-200 dark:bg-slate-850'
                            }`}
                          >
                            <div
                              className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform duration-350 ${
                                emailPrefs.subscriptionAlerts ? 'translate-x-[18px]' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        {/* 4. Referral Milestones */}
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-[13.5px] font-bold text-slate-850 dark:text-slate-200 block">Referral Milestone Alerts</strong>
                            <span className="text-[11px] text-slate-400 block mt-0.5">Get notified instantly when friends sign up or activate premium</span>
                          </div>
                          <button
                            onClick={() => handleToggleEmailPref('referralMilestones')}
                            className={`w-11 h-6.5 rounded-full p-1 transition-all duration-350 cursor-pointer relative ${
                              emailPrefs.referralMilestones ? 'bg-indigo-650' : 'bg-slate-200 dark:bg-slate-850'
                            }`}
                          >
                            <div
                              className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform duration-350 ${
                                emailPrefs.referralMilestones ? 'translate-x-[18px]' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        {/* 5. Weekly Newsletter */}
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-[13.5px] font-bold text-slate-850 dark:text-slate-200 block">Weekly AI Learning Newsletter</strong>
                            <span className="text-[11px] text-slate-400 block mt-0.5">Helpful study recommendations, tech updates, and features</span>
                          </div>
                          <button
                            onClick={() => handleToggleEmailPref('weeklyNewsletter')}
                            className={`w-11 h-6.5 rounded-full p-1 transition-all duration-350 cursor-pointer relative ${
                              emailPrefs.weeklyNewsletter ? 'bg-indigo-600 shadow-sm' : 'bg-slate-200 dark:bg-slate-850'
                            }`}
                          >
                            <div
                              className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transform duration-350 ${
                                emailPrefs.weeklyNewsletter ? 'translate-x-[18px]' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
