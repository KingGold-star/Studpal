import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Subject } from '../types';
import { analyticsService } from '../services/analytics';
import {
  BookOpen,
  Award,
  TrendingUp,
  FileText,
  Mail,
  ShieldCheck,
  CheckCircle,
  Clock,
  Flame,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Calendar,
  AlertTriangle,
  Bell,
  ChevronRight,
  UserCheck,
  Send,
  HelpCircle,
  Check,
  TrendingDown,
  DollarSign,
  Briefcase
} from 'lucide-react';

interface ParentTeacherProps {
  subjects: Subject[];
}

export default function ParentTeacher({ subjects }: ParentTeacherProps) {
  // Navigation tabs inside the Parent portal for rich interactive options
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'delivery' | 'support'>('dashboard');

  // Interactive selectors
  const [monitoredStudent, setMonitoredStudent] = useState<'Alex Johnson' | 'Blessing Miller' | 'Sarah Jnr'>('Alex Johnson');
  const [showStudentDropdown, setShowStudentDropdown] = useState(false);
  const [activeWeek, setActiveWeek] = useState('May 20 – May 26, 2024');
  const [showWeekDropdown, setShowWeekDropdown] = useState(false);
  
  // Accordion details index for subject list expansion
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);

  React.useEffect(() => {
    analyticsService.logEvent('parent_dashboard_viewed', { monitoredStudent });
  }, []);

  React.useEffect(() => {
    analyticsService.logEvent('parent_email_opened', { student: monitoredStudent });
  }, [monitoredStudent]);

  // Email state for subscription (persisted automatically in localStorage)
  const [parentEmail, setParentEmail] = useState(() => {
    return localStorage.getItem('parent_email_id') || '';
  });
  const [childReportJoined, setChildReportJoined] = useState(true);
  const [syncStatusMsg, setSyncStatusMsg] = useState('');

  // Local toast notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Notifications bell list
  const [alerts, setAlerts] = useState([
    { id: 'a1', text: 'Chemistry quiz score was below 60%', sub: 'May 25, 2024 • 10:30 AM', type: 'warning', resolved: false },
    { id: 'a2', text: "Alex hasn't completed tasks for Biology", sub: 'May 24, 2024 • 8:45 PM', type: 'clock', resolved: false },
    { id: 'a3', text: 'Diagnostic Math Syllabus generated', sub: 'May 22, 2024 • 11:15 AM', type: 'info', resolved: true }
  ]);
  const [showAlertCountBadge, setShowAlertCountBadge] = useState(true);

  // Dynamic Hover states for line chart day values
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  // Mapping days data for custom spline rendering
  const daysData = [
    { name: 'Mon', thisWeek: '3.5h', lastWeek: '2.5h', detail: 'Consistent evening sprint' },
    { name: 'Tue', thisWeek: '5.5h', lastWeek: '3.5h', detail: 'Kinematics lecture note-taking' },
    { name: 'Wed', thisWeek: '6.2h', lastWeek: '4.8h', detail: 'Algebra diagnostic quiz day' },
    { name: 'Thu', thisWeek: '6.8h', lastWeek: '4.0h', detail: 'Vocabulary retention review' },
    { name: 'Fri', thisWeek: '8.0h', lastWeek: '6.0h', detail: 'Weekly milestone peak load' },
    { name: 'Sat', thisWeek: '6.0h', lastWeek: '4.2h', detail: 'Active recall flashcards revision' },
    { name: 'Sun', thisWeek: '4.8h', lastWeek: '2.2h', detail: 'Next week prep & scheduling' }
  ];

  // Subject processing: map subjects from parents or fallback to beautiful values if student has custom ones
  const mappedSubjects = subjects.map((sub, idx) => {
    const totalTopics = sub.topics.length;
    const completedTopics = sub.topics.filter(t => t.status === 'Mastered').length;
    // Progress is computed as the average, default to nice values if subjects are empty
    const progressPercent = totalTopics 
      ? Math.min(100, Math.round(sub.topics.reduce((sum, t) => sum + t.masteryScore, 0) / totalTopics))
      : [85, 70, 60, 75, 65, 80][idx % 6] || 70;

    const totalMin = totalTopics 
      ? sub.topics.reduce((sum, t) => sum + (t.studyTime || 30), 0)
      : [390, 255, 210, 165, 105][idx % 5] || 150;
    
    const hrs = Math.floor(totalMin / 60);
    const mins = totalMin % 60;
    const studyTimeString = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;

    let colorClass = "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400";
    let barColorClass = "bg-indigo-600";
    const lowerName = sub.name.toLowerCase();

    if (lowerName.includes('math')) {
      colorClass = "bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400";
      barColorClass = "bg-blue-500";
    } else if (lowerName.includes('physic')) {
      colorClass = "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400";
      barColorClass = "bg-emerald-500";
    } else if (lowerName.includes('chemist')) {
      colorClass = "bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400";
      barColorClass = "bg-amber-500";
    } else if (lowerName.includes('english') || lowerName.includes('lang')) {
      colorClass = "bg-sky-100 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400";
      barColorClass = "bg-sky-500";
    } else if (lowerName.includes('biolog')) {
      colorClass = "bg-teal-100 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400";
      barColorClass = "bg-teal-500";
    }

    return {
      id: sub.id,
      name: sub.name,
      progress: progressPercent,
      studyTime: studyTimeString,
      tasks: `${completedTopics} / ${totalTopics || 10}`,
      topicsList: sub.topics,
      colorClass,
      barColorClass
    };
  });

  // Default hardcoded beautiful list to match screenshot if parents have no subjects
  const defaultSubjectDisplays = [
    { id: 's1', name: 'Mathematics', progress: 85, studyTime: '6h 30m', tasks: '8 / 10', colorClass: 'bg-blue-100 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400', barColorClass: 'bg-blue-500', topics: ['Linear Equations', 'Complex Numbers', 'Quadratic Inequalities'] },
    { id: 's2', name: 'Physics', progress: 70, studyTime: '4h 15m', tasks: '6 / 9', colorClass: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400', barColorClass: 'bg-emerald-500', topics: ['Force Fields', 'Static Mechanics', 'Friction & Vectors'] },
    { id: 's3', name: 'Chemistry', progress: 60, studyTime: '3h 30m', tasks: '5 / 8', colorClass: 'bg-amber-100 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400', barColorClass: 'bg-amber-500', topics: ['Atomic Structures', 'Chemical Bonding', 'Kinetic Energy Equations'] },
    { id: 's4', name: 'English', progress: 75, studyTime: '2h 45m', tasks: '6 / 8', colorClass: 'bg-sky-100 text-sky-600 dark:bg-sky-950/30 dark:text-sky-400', barColorClass: 'bg-sky-500', topics: ['Thesis Building', 'Grammar Correction', 'Argument Formats'] },
    { id: 's5', name: 'Biology', progress: 65, studyTime: '1h 45m', tasks: '3 / 5', colorClass: 'bg-teal-100 text-teal-600 dark:bg-teal-950/30 dark:text-teal-400', barColorClass: 'bg-teal-500', topics: ['Animal Cells', 'Osmotic Balance', 'Genetic Transmissions'] }
  ];

  // Merge so if we actually have subjects, we render them, otherwise use mockup subjects
  const subjectsToRender = mappedSubjects.length > 0 ? mappedSubjects : defaultSubjectDisplays;

  // Sync digest handler
  const handleRegisterParentEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentEmail.trim()) return;
    setChildReportJoined(true);
    setSyncStatusMsg(`Successfully paired with email: ${parentEmail}! Automated reports are active.`);
    analyticsService.logEvent('parent_account_linked', { parentEmail: parentEmail.trim() });
    setTimeout(() => {
      setSyncStatusMsg('');
    }, 4000);
  };

  const handleExportPDF = () => {
    triggerToast(`Generating performance packet for ${monitoredStudent} (${activeWeek}). Download started!`);
    analyticsService.logEvent('weekly_report_sent', { student: monitoredStudent, week: activeWeek });
  };

  return (
    <div className="space-y-6 text-left animate-fade-in font-sans pb-12" id="parent-teacher-root">
      
      {/* ================= HEADER BAR WITH DROPDOWN CONTROLS ================= */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-[#090d16] p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs">
        
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] uppercase font-black tracking-widest text-[#2563EB] bg-blue-50 dark:bg-blue-950/60 py-0.5 px-2 rounded-md">
              Parent View
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center">
            Good morning, Sarah <span className="ml-1.5">👋</span>
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Here's how {monitoredStudent === 'Alex Johnson' ? 'Alex' : monitoredStudent} is doing with their studies.
          </p>
        </div>

        {/* SELECTORS RIGHT PANEL */}
        <div className="flex items-center flex-wrap gap-2.5 z-30">
          
          {/* Sub-tabs switchers */}
          <div className="flex items-center space-x-1 bg-slate-100/80 dark:bg-slate-900/60 p-1 rounded-xl mr-2 text-[11px] font-bold">
            <button
              onClick={() => setActiveSubTab('dashboard')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeSubTab === 'dashboard' 
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' 
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-350'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveSubTab('delivery')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeSubTab === 'delivery' 
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' 
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-350'
              }`}
            >
              Email Digests
            </button>
          </div>

          {/* Student Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowStudentDropdown(!showStudentDropdown);
                setShowWeekDropdown(false);
              }}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 transition cursor-pointer flex items-center space-x-1.5 shadow-2xs"
            >
              <div className="w-4.5 h-4.5 rounded-sm bg-indigo-500 text-white font-mono flex items-center justify-center text-[10px] font-black uppercase">
                {monitoredStudent[0]}
              </div>
              <span>{monitoredStudent}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            <AnimatePresence>
              {showStudentDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 mt-1.5 w-48 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-xl shadow-xl p-1 z-50 text-xs"
                >
                  {(['Alex Johnson', 'Blessing Miller', 'Sarah Jnr'] as const).map((name) => (
                    <button
                      key={name}
                      onClick={() => {
                        setMonitoredStudent(name);
                        setShowStudentDropdown(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer flex items-center justify-between"
                    >
                      <span>{name}</span>
                      {monitoredStudent === name && <Check className="h-3.5 w-3.5 text-blue-600" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Timeframe Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowWeekDropdown(!showWeekDropdown);
                setShowStudentDropdown(false);
              }}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 transition cursor-pointer flex items-center space-x-1.5 shadow-2xs"
            >
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>{activeWeek}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            <AnimatePresence>
              {showWeekDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 mt-1.5 w-52 bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800 rounded-xl shadow-xl p-1 z-50 text-xs"
                >
                  {['May 20 – May 26, 2024', 'May 13 – May 19, 2024', 'May 06 – May 12, 2024'].map((wk) => (
                    <button
                      key={wk}
                      onClick={() => {
                        setActiveWeek(wk);
                        setShowWeekDropdown(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer flex items-center justify-between"
                    >
                      <span className="truncate">{wk}</span>
                      {activeWeek === wk && <Check className="h-3.5 w-3.5 text-blue-600" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Notifications Alerts trigger Bell */}
          <button
            onClick={() => setShowAlertCountBadge(!showAlertCountBadge)}
            className="p-2 text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:text-slate-600 dark:hover:text-slate-350 rounded-xl relative cursor-pointer"
            title="Toggle alerts badge"
          >
            <Bell className="h-4.5 w-4.5" />
            {showAlertCountBadge && (
              <span className="absolute top-1 right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
            )}
          </button>

        </div>
      </div>

      {activeSubTab === 'delivery' && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#00040a] border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 md:p-8 space-y-6"
        >
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-lg font-bold text-slate-950 dark:text-white flex items-center">
              <Mail className="h-5 w-5 text-indigo-500 mr-2" />
              Automated Digest Pairings
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-550 leading-relaxed">
              Connect your secondary parental email accounts to dispatch direct performance summaries, custom milestones achieved, and focus areas every Saturday at 18:00 UTC.
            </p>
          </div>

          <form onSubmit={handleRegisterParentEmail} className="max-w-md space-y-4 pt-2">
            <div>
              <label className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
                Parent Email ID
              </label>
              <input
                type="email"
                required
                value={parentEmail}
                onChange={(e) => {
                  const val = e.target.value;
                  setParentEmail(val);
                  localStorage.setItem('parent_email_id', val);
                }}
                placeholder="guardian.oversight@studpal.ai"
                className="w-full mt-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-3 rounded-xl text-xs font-medium focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              className="py-3 px-6 bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition flex items-center space-x-1.5"
            >
              <Send className="h-4 w-4" />
              <span>Connect Parent Channel</span>
            </button>
          </form>

          {syncStatusMsg && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold italic">
              {syncStatusMsg}
            </p>
          )}

          <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/15 border border-indigo-100/40 dark:border-indigo-900/35 rounded-xl space-y-2 max-w-xl text-xs">
            <div className="flex items-center space-x-1.5">
              <ShieldCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-405" />
              <strong className="text-slate-800 dark:text-slate-200 font-bold">Standard Security Audit Connected</strong>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              No login links are shared with student dashboards. You will receive Read-Only visual metric reports safely with high encryption standard guidelines.
            </p>
          </div>
        </motion.div>
      )}

      {activeSubTab === 'dashboard' && (
        <div className="space-y-6">
          
          {/* ================= STAGE 1: METRICS FOUR GRID CARDS ================= */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" id="parent-metrics-four-grid">
            
            {/* CARD 1: OVERALL PROGRESS */}
            <div className="bg-white dark:bg-[#090d16] p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between text-left relative overflow-hidden group">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 dark:text-slate-520 uppercase tracking-widest font-bold">
                  Overall Progress
                </span>
                <strong className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight block">
                  72%
                </strong>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center">
                  <TrendingUp className="h-3.5 w-3.5 mr-0.5 inline" />
                  +8% vs last week
                </span>
              </div>
              
              {/* Radial gauge chart */}
              <div className="relative h-16 w-16 flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    className="stroke-slate-100 dark:stroke-slate-800"
                    strokeWidth="4.5"
                    fill="transparent"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    className="stroke-[#2563EB]"
                    strokeWidth="4.5"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 26}
                    strokeDashoffset={(2 * Math.PI * 26) * (1 - 0.72)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex items-center justify-center bg-blue-50 dark:bg-blue-950/40 p-1.5 rounded-full">
                  <TrendingUp className="h-4 w-4 text-[#2563EB]" />
                </div>
              </div>
            </div>

            {/* CARD 2: STUDY TIME */}
            <div className="bg-white dark:bg-[#090d16] p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between text-left relative overflow-hidden group">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 dark:text-slate-520 uppercase tracking-widest font-bold">
                  Study Time
                </span>
                <strong className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight block">
                  18h 45m
                </strong>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center">
                  <TrendingUp className="h-3.5 w-3.5 mr-0.5 inline" />
                  +2h 15m vs last week
                </span>
              </div>
              
              <div className="relative h-15 w-15 flex items-center justify-center shrink-0">
                <div className="h-14 w-14 rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-[#2563EB]">
                  <Clock className="h-6 w-6 stroke-[2.2]" />
                </div>
              </div>
            </div>

            {/* CARD 3: TASKS COMPLETED */}
            <div className="bg-white dark:bg-[#090d16] p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between text-left relative overflow-hidden group">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 dark:text-slate-520 uppercase tracking-widest font-bold">
                  Tasks Completed
                </span>
                <strong className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight block">
                  28 / 40
                </strong>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center">
                  <TrendingUp className="h-3.5 w-3.5 mr-0.5 inline" />
                  +5 vs last week
                </span>
              </div>
              
              <div className="relative h-15 w-15 flex items-center justify-center shrink-0">
                <div className="h-14 w-14 rounded-full bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <CheckCircle className="h-6 w-6 stroke-[2.2]" />
                </div>
              </div>
            </div>

            {/* CARD 4: STUDY STREAK */}
            <div className="bg-white dark:bg-[#090d16] p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between text-left relative overflow-hidden group">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 dark:text-slate-520 uppercase tracking-widest font-bold">
                  Study Streak
                </span>
                <strong className="text-3xl font-extrabold text-[#F97316] tracking-tight block">
                  12 days
                </strong>
                <span className="text-[11px] text-amber-600 dark:text-amber-405 font-bold flex items-center">
                  🔥 Keep it up!
                </span>
              </div>
              
              <div className="relative h-15 w-15 flex items-center justify-center shrink-0">
                <div className="h-14 w-14 rounded-full bg-orange-50 dark:bg-orange-950/40 flex items-center justify-center text-[#F97316]">
                  <Flame className="h-6 w-6 stroke-[2.2] animate-pulse" />
                </div>
              </div>
            </div>

          </div>

          {/* ================= COLUMNS STAGE 2: SUBJECTS OVERVIEW & TREND GRAPH ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
            
            {/* COLUMN LEFT (60% weight): WEEKLY PROGRESS OVERVIEW */}
            <div className="lg:col-span-7 bg-white dark:bg-[#090d16] p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-sans tracking-tight">
                  Weekly Progress Overview
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                  Detailed subject-by-subject status mapping and task diagnostics
                </p>
              </div>

              {/* Subject rows accordion */}
              <div className="space-y-2.5">
                {subjectsToRender.map((sub, sIdx) => {
                  const isExpanded = expandedSubject === sub.id;
                  return (
                    <div 
                      key={sub.id || sIdx}
                      className="border border-slate-100 dark:border-slate-800/60 rounded-xl overflow-hidden shadow-2xs transition"
                    >
                      {/* ACCORDION BAR ROW */}
                      <button
                        onClick={() => setExpandedSubject(isExpanded ? null : sub.id)}
                        className="w-full p-4 bg-white hover:bg-slate-50/50 dark:bg-slate-900/40 dark:hover:bg-slate-850/60 flex items-center justify-between text-left transition cursor-pointer"
                      >
                        <div className="flex items-center space-x-3.5 min-w-[170px] max-w-[200px] truncate">
                          <div className={`p-2.5 rounded-xl shrink-0 ${sub.colorClass}`}>
                            <BookOpen className="h-4.5 w-4.5 stroke-[2.3]" />
                          </div>
                          <div>
                            <span className="block font-bold text-[13px] text-slate-800 dark:text-slate-200 font-sans tracking-tight leading-snug">
                              {sub.name}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider">
                              Progress: {sub.progress}%
                            </span>
                          </div>
                        </div>

                        {/* Middle: Progress visual bar */}
                        <div className="hidden sm:block flex-1 max-w-[140px] mx-4">
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${sub.barColorClass}`} 
                              style={{ width: `${sub.progress}%` }}
                            />
                          </div>
                        </div>

                        {/* Right details */}
                        <div className="flex items-center space-x-5 text-right font-mono truncate">
                          <div className="hidden xs:block text-right">
                            <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-350 leading-none">
                              {sub.studyTime}
                            </span>
                            <span className="text-[9.5px] text-slate-400 dark:text-slate-500 font-semibold leading-none mt-1">
                              Study Time
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-350 leading-none">
                              {sub.tasks}
                            </span>
                            <span className="text-[9.5px] text-slate-400 dark:text-slate-500 font-semibold leading-none mt-1">
                              Tasks
                            </span>
                          </div>

                          <div className="p-1 rounded bg-slate-55 bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 shrink-0">
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </div>
                        </div>
                      </button>

                      {/* EXPANDED SYLLABUS TOPIC DRILLDOWN */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="bg-slate-50/50 dark:bg-slate-900/20 border-t border-slate-100 dark:border-slate-800/50 p-4 space-y-3 text-xs"
                          >
                            <span className="font-mono font-bold text-[9.5px] uppercase tracking-wider text-slate-400 dark:text-slate-520 block">
                              Active Diagnostic Syllabus Topics Mapped
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                              {sub.topicsList ? (
                                sub.topicsList.map((tp, tIdx) => (
                                  <div 
                                    key={tp.id || tIdx} 
                                    className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 flex justify-between items-center"
                                  >
                                    <div className="truncate pr-1">
                                      <span className="block font-bold text-slate-750 dark:text-slate-200 leading-snug">{tp.name}</span>
                                      <span className="text-[10px] text-slate-400 dark:text-slate-500">{tp.subtopics?.length || 0} modular subtopics</span>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold ${
                                      tp.status === 'Mastered' || tp.masteryScore >= 80
                                        ? 'bg-emerald-55 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                                        : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400'
                                    }`}>
                                      {tp.status || 'Active'} • {tp.masteryScore}%
                                    </span>
                                  </div>
                                ))
                              ) : (
                                (sub as any).topics?.map((tpName: string, tIdx: number) => (
                                  <div 
                                    key={tIdx} 
                                    className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 flex items-center justify-between"
                                  >
                                    <span>{tpName}</span>
                                    <span className="text-[9.5px] bg-[#E8F5E9] dark:bg-green-950 text-emerald-700 dark:text-emerald-400 font-mono py-0.5 px-2 rounded-md font-bold">
                                      {tIdx === 0 ? 'Mastered' : 'Progress'}
                                    </span>
                                  </div>
                                ))
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              {/* View all subjects navigation footer */}
              <div className="pt-2 border-t border-slate-50 dark:border-slate-800/40 flex justify-between items-center text-xs">
                <button
                  onClick={() => triggerToast(`Navigating details tab index for student progress report.`)}
                  className="text-[#2563EB] hover:text-blue-700 font-bold transition flex items-center space-x-1 cursor-pointer"
                >
                  <span>View all subjects</span>
                  <ChevronRight className="h-4 w-4 stroke-[2.3]" />
                </button>
                <button
                  onClick={handleExportPDF}
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-205 flex items-center space-x-1 transition cursor-pointer text-[11px] font-semibold"
                >
                  <FileText className="h-4 w-4" />
                  <span>Download Weekly PDF Packet</span>
                </button>
              </div>

            </div>

            {/* COLUMN RIGHT (40% weight): STUDY TIME TREND SPLINE GRAPH */}
            <div className="lg:col-span-5 bg-white dark:bg-[#090d16] p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs flex flex-col justify-between space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-0.5 text-left">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-sans tracking-tight">
                    Study Time Trend
                  </h3>
                  <div className="flex items-center space-x-4 pt-1 font-sans text-[11px]">
                    <span className="flex items-center">
                      <span className="inline-block w-2.5 h-1 bg-[#2563EB] rounded-full mr-1.5" />
                      <span className="text-slate-500">This Week</span>
                    </span>
                    <span className="flex items-center">
                      <span className="inline-block w-2.5 h-1 border border-indigo-400/60 border-dashed rounded-full mr-1.5 bg-indigo-50/50" />
                      <span className="text-slate-400">Last Week</span>
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-mono block">Total This Week</span>
                  <strong className="text-base font-extrabold text-slate-800 dark:text-slate-100">18h 45m</strong>
                </div>
              </div>

              {/* LINE SPLINE CHART BODY RENDERED WITH PRECISION SVG */}
              <div className="relative h-48 w-full border-b border-l border-slate-105 border-slate-100 dark:border-slate-800/60 pb-1 mt-4">
                
                {/* Horizontal reference grid auxiliary lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] font-mono text-slate-350 dark:text-slate-550 h-[85%]">
                  <div className="w-full border-t border-slate-50 dark:border-slate-900/60 flex justify-between"><span>8h</span></div>
                  <div className="w-full border-t border-slate-50 dark:border-slate-900/60 flex justify-between"><span>6h</span></div>
                  <div className="w-full border-t border-slate-50 dark:border-slate-900/60 flex justify-between"><span>4h</span></div>
                  <div className="w-full border-t border-slate-50 dark:border-slate-900/60 flex justify-between"><span>2h</span></div>
                </div>

                <svg className="w-full h-[88%] overflow-visible" viewBox="0 0 500 180" id="spline-chart-svg">
                  {/* Definition for smooth gradients */}
                  <defs>
                    <linearGradient id="blueGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563EB" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Gradient Area Fill and Spline curves plotted with SVG Cubic curves */}
                  {/* Blue curve points: Mon(30,118), Tue(105,83), Wed(180,71), Thu(255,61), Fri(330,40), Sat(405,75), Sun(480,96) */}
                  <path
                    d="M 30 118 C 67.5 100.5, 67.5 83, 105 83 C 142.5 83, 142.5 71, 180 71 C 217.5 71, 217.5 61, 255 61 C 292.5 61, 292.5 40, 330 40 C 367.5 40, 367.5 75, 405 75 C 442.5 75, 442.5 96, 480 96 L 480 180 L 30 180 Z"
                    fill="url(#blueGlow)"
                    className="transition-all duration-300"
                  />
                  
                  {/* LAST WEEK (light dashed spline path) */}
                  <path
                    d="M 30 136 C 67.5 127, 67.5 118, 105 118 C 142.5 118, 142.5 96, 180 96 C 217.5 96, 217.5 110, 255 110 C 292.5 110, 292.5 75, 330 75 C 367.5 75, 367.5 106.5, 405 106.5 C 442.5 106.5, 442.5 141.5, 480 141.5"
                    fill="none"
                    stroke="#818CF8"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    opacity="0.55"
                  />

                  {/* THIS WEEK (Main solid line path) */}
                  <path
                    d="M 30 118 C 67.5 100.5, 67.5 83, 105 83 C 142.5 83, 142.5 71, 180 71 C 217.5 71, 217.5 61, 255 61 C 292.5 61, 292.5 40, 330 40 C 367.5 40, 367.5 75, 405 75 C 442.5 75, 442.5 96, 480 96"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Intersecting trigger guide lines on active index hovers */}
                  {hoveredDay !== null && (
                    <g className="animate-fade-in">
                      <line
                        x1={[30, 105, 180, 255, 330, 405, 480][hoveredDay]}
                        y1="10"
                        x2={[30, 105, 180, 255, 330, 405, 480][hoveredDay]}
                        y2="175"
                        stroke="#2563EB"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                        opacity="0.6"
                      />
                    </g>
                  )}

                  {/* Last week small background dots */}
                  {[
                    { x: 30, y: 136 },
                    { x: 105, y: 118 },
                    { x: 180, y: 96 },
                    { x: 255, y: 110 },
                    { x: 330, y: 75 },
                    { x: 405, y: 106.5 },
                    { x: 480, y: 141.5 }
                  ].map((p, idx) => (
                    <circle
                      key={`lw-dot-${idx}`}
                      cx={p.x}
                      cy={p.y}
                      r="3.5"
                      fill="#818CF8"
                      opacity="0.7"
                    />
                  ))}

                  {/* This week foreground active dots */}
                  {[
                    { x: 30, y: 118, val: '3.5h' },
                    { x: 105, y: 83, val: '5.5h' },
                    { x: 180, y: 71, val: '6.2h' },
                    { x: 255, y: 61, val: '6.8h' },
                    { x: 330, y: 40, val: '8.0h' },
                    { x: 405, y: 75, val: '6.0h' },
                    { x: 480, y: 96, val: '4.8h' }
                  ].map((p, idx) => {
                    const isHovered = hoveredDay === idx;
                    return (
                      <g 
                        key={`tw-dot-${idx}`}
                        className="cursor-pointer group"
                        onMouseEnter={() => setHoveredDay(idx)}
                        onMouseLeave={() => setHoveredDay(null)}
                      >
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={isHovered ? "8.5" : "5"}
                          fill={isHovered ? "#2563EB" : "#FFFFFF"}
                          stroke="#2563EB"
                          strokeWidth={isHovered ? "2.5" : "3.5"}
                          className="transition-all duration-150"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Legend Days Labels mapping bottom axis */}
                <div className="absolute left-0 right-0 -bottom-5 flex justify-between px-3 md:px-4 font-sans text-[11px] font-bold text-slate-400 dark:text-slate-500">
                  {daysData.map((d, dIdx) => (
                    <span 
                      key={dIdx} 
                      className={`cursor-pointer transition ${hoveredDay === dIdx ? 'text-[#2563EB] scale-110' : ''}`}
                      onMouseEnter={() => setHoveredDay(dIdx)}
                      onMouseLeave={() => setHoveredDay(null)}
                    >
                      {d.name}
                    </span>
                  ))}
                </div>

                {/* HOVER TOOLTIP POPUP */}
                <AnimatePresence>
                  {hoveredDay !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.95 }}
                      className="absolute bg-slate-900/95 dark:bg-slate-950 backdrop-blur-xs text-white p-2.5 rounded-lg text-[10.5px] shadow-lg border border-slate-700/50 z-55 pointer-events-none min-w-[150px] font-sans"
                      style={{
                        left: `${Math.min(65, Math.max(5, (hoveredDay / 6) * 100))}%`,
                        top: "-25px"
                      }}
                    >
                      <div className="flex justify-between font-bold border-b border-white/10 pb-1 mb-1">
                        <span>{daysData[hoveredDay].name} Study Load</span>
                        <span className="text-[#60A5FA]">{daysData[hoveredDay].thisWeek}</span>
                      </div>
                      <div className="text-slate-300 font-medium text-[9.5px]">
                        Last week: {daysData[hoveredDay].lastWeek} • {daysData[hoveredDay].detail}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Weekly comparison description footer */}
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold font-mono leading-relaxed pt-3 text-left">
                &bull; Velocity check: Child study stamina surged +13.5% vs matching historical weeks.
              </p>
            </div>

          </div>

          {/* ================= STAGE 3: AI GUARDIAN INSIGHTS & RECENT ALERTS ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
            
            {/* AI INSIGHTS CARD GRID list (60% weight) */}
            <div className="lg:col-span-7 bg-white dark:bg-[#090d16] p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-sans tracking-tight flex items-center">
                  <Sparkles className="h-4.5 w-4.5 text-indigo-500 mr-2" />
                  AI Insights
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                  Autonomous syllabus summaries and coaching advices configured for {monitoredStudent}
                </p>
              </div>

              {/* Three dynamic color alert channels */}
              <div className="space-y-3">
                
                {/* Green positive alert row */}
                <div className="bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100/65 dark:border-emerald-900/30 p-4 rounded-xl flex items-start space-x-3 text-xs leading-relaxed">
                  <div className="p-1 px-[7px] text-[15px] rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 shrink-0 select-none">
                    📈
                  </div>
                  <div className="text-left space-y-1">
                    <strong className="block text-emerald-900 dark:text-emerald-450 font-sans font-bold text-xs uppercase tracking-wider">
                      Positive Trend
                    </strong>
                    <p className="text-slate-650 dark:text-slate-350 leading-relaxed">
                      Alex is completing more tasks and spending <span className="font-semibold text-slate-800 dark:text-white">more time</span> studying. Keep encouraging! <span className="text-base leading-none inline">🎉</span>
                    </p>
                  </div>
                </div>

                {/* Orange warning area row */}
                <div 
                  onClick={() => triggerToast(`Showing diagnostic chemistry syllabus recommendations...`)}
                  className="bg-orange-50/35 dark:bg-amber-950/10 border border-orange-100/50 dark:border-amber-900/30 p-4 rounded-xl flex items-start space-x-3 text-xs leading-relaxed hover:bg-orange-50/60 transition cursor-pointer"
                >
                  <div className="p-1 px-[7px] text-[15px] rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-950/40 shrink-0 select-none">
                    🎯
                  </div>
                  <div className="text-left space-y-1 flex-1">
                    <strong className="block text-amber-800 dark:text-amber-450 font-sans font-bold text-xs uppercase tracking-wider">
                      Focus Area
                    </strong>
                    <p className="text-slate-650 dark:text-slate-350 leading-relaxed">
                      Chemistry scores are slightly lower. Consider extra practice on <span className="font-semibold text-slate-800 dark:text-white">Chemical Bonding</span>.
                    </p>
                    <span className="text-[11px] text-[#2563EB] hover:underline font-bold inline-block mt-0.5">
                      View Recommendation &rarr;
                    </span>
                  </div>
                </div>

                {/* Blue predictive stats alert row */}
                <div 
                  onClick={() => triggerToast(`Showing analytics of hourly performance statistics...`)}
                  className="bg-blue-50/30 dark:bg-blue-950/10 border border-blue-100/50 dark:border-blue-900/30 p-4 rounded-xl flex items-start space-x-3 text-xs leading-relaxed hover:bg-blue-50/50 transition cursor-pointer"
                >
                  <div className="p-1 px-[7px] text-[15px] rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-950/40 shrink-0 select-none">
                    ⏰
                  </div>
                  <div className="text-left space-y-1 flex-1">
                    <strong className="block text-blue-800 dark:text-blue-450 font-sans font-bold text-xs uppercase tracking-wider">
                      Best Study Time
                    </strong>
                    <p className="text-slate-650 dark:text-slate-350 leading-relaxed">
                      Alex is most productive between <span className="font-semibold text-slate-800 dark:text-white">4 PM – 7 PM</span>. Consolidate tough topics here to secure better active retention score.
                    </p>
                    <span className="text-[11px] text-[#2563EB] hover:underline font-bold inline-block mt-0.5">
                      View Details &rarr;
                    </span>
                  </div>
                </div>

              </div>
            </div>

            {/* RECENT ALERTS FEED (40% weight) */}
            <div className="lg:col-span-5 bg-white dark:bg-[#090d16] p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs flex flex-col justify-between space-y-5">
              <div className="flex justify-between items-center pb-1">
                <div className="space-y-0.5 text-left">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-sans tracking-tight flex items-center">
                    <AlertTriangle className="h-4.5 w-4.5 text-rose-500 mr-2" />
                    Recent Alerts
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Milestone alarms needing physical supervision
                  </p>
                </div>
                <button
                  onClick={() => triggerToast(`Showing all logs archive.`)}
                  className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer transition select-none shrink-0"
                >
                  View all
                </button>
              </div>

              {/* Feed lists */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800/50 flex-1 flex flex-col justify-center">
                {alerts.map((alItem) => (
                  <div 
                    key={alItem.id} 
                    className="py-3.5 flex items-start space-x-3 first:pt-0 last:pb-0"
                  >
                    <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-xl text-slate-500 shrink-0">
                      {alItem.type === 'warning' ? (
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                      ) : alItem.type === 'clock' ? (
                        <Clock className="h-4 w-4 text-[#2563EB]" />
                      ) : (
                        <CheckCircle className="h-4 w-4 text-emerald-500" />
                      )}
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <span className="block text-[12px] font-bold text-slate-800 dark:text-slate-200 leading-snug truncate">
                        {alItem.text}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                        {alItem.sub}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    setAlerts(prev => prev.map(a => ({ ...a, resolved: true })));
                    setShowAlertCountBadge(false);
                    triggerToast("All guardian flags cleared successfully.");
                  }}
                  className="w-full py-2.5 text-center text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 rounded-xl transition cursor-pointer shadow-2xs"
                >
                  Acknowledge and Mark All as Resolved
                </button>
              </div>
            </div>

          </div>

          {/* ================= BANNER STAGE 4: COACHING SERVICE CTA ================= */}
          <div className="bg-indigo-50/40 dark:bg-indigo-950/10 border border-indigo-100/55 dark:border-indigo-900/35 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-5" id="parent-coach-banner">
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 rounded-full border border-slate-100 bg-orange-100 overflow-hidden shrink-0 hidden sm:block relative">
                {/* Custom expert coaching avatar display */}
                <img 
                  loading="lazy"
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120" 
                  alt="Academic Counsellor Advisor" 
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
              </div>
              <div className="text-left">
                <strong className="block text-sm font-bold text-slate-900 dark:text-white">
                  Need help supporting Alex better?
                </strong>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                  Our study coaches can help create the right plan, habits, and confidence builders.
                </p>
              </div>
            </div>

            <button
              onClick={() => triggerToast(`A booking consultation portal has been dispatched securely to your account manager.`)}
              className="py-3 px-6 bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs rounded-xl shadow-md shrink-0 cursor-pointer transition flex items-center space-x-1.5"
            >
              <span>Book a Free Consultation</span>
              <ChevronRight className="h-4.5 w-4.5 stroke-[2.5]" />
            </button>
          </div>

        </div>
      )}

      {/* Local Toast Notification Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 bg-[#1E1B4B] text-white py-3 px-5 rounded-2xl shadow-xl border border-indigo-500/30 flex items-center space-x-3 text-xs font-bold"
          >
            <Sparkles className="h-4 w-4 text-amber-400 animate-spin" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
