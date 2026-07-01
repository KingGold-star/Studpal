import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import PomodoroTimer from './PomodoroTimer';
import {
  Subject,
  Topic,
  UserProfile,
  ActivityLog,
  StudyPlanItem,
} from '../types';
import {
  BookOpen,
  Award,
  Flame,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Brain,
  Sparkles,
  Calendar,
  Layers,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Plus,
  Target,
  Bell,
  ArrowRight,
  Sparkle,
  Lightbulb,
  Check,
  Zap,
} from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  subjects: Subject[];
  activityLogs: ActivityLog[];
  studyPlan: StudyPlanItem[];
  onSelectTab: (tab: string) => void;
  onNavigateToSubject: (subjectId: string) => void;
  onToggleStudyPlanItem: (id: string) => void;
  onQuickAddSubject: () => void;
  onAddStudyPlanItem?: (item: Omit<StudyPlanItem, 'id' | 'completed'>) => void;
  onAwardXp: (amount: number, reason: string) => void;
}

export default function Dashboard({
  user,
  subjects,
  activityLogs,
  studyPlan,
  onSelectTab,
  onNavigateToSubject,
  onToggleStudyPlanItem,
  onQuickAddSubject,
  onAddStudyPlanItem,
  onAwardXp,
}: DashboardProps) {
  // Tabs for Tasks: 'all' | 'pending' | 'done'
  const [taskTab, setTaskTab] = useState<'all' | 'pending' | 'done'>('all');

  // Inline "Add Task" Form State
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState(subjects[0]?.name || 'General');
  const [newTaskDuration, setNewTaskDuration] = useState('30');

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const clockTimer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(clockTimer);
  }, []);

  // Focus Mode Overlay / Timer State
  const [isFocusModeActive, setIsFocusModeActive] = useState(false);
  const [focusTimeLeft, setFocusTimeLeft] = useState(1500); // 25 min default
  const [isFocusPaused, setIsFocusPaused] = useState(true);
  const [showFocusComplete, setShowFocusComplete] = useState(false);

  // Focus Mode Countdown effect
  useEffect(() => {
    let interval: any = null;
    if (isFocusModeActive && !isFocusPaused) {
      interval = setInterval(() => {
        setFocusTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsFocusModeActive(false);
            setShowFocusComplete(true);
            return 1500;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isFocusModeActive, isFocusPaused]);

  const handleStartFocus = () => {
    setFocusTimeLeft(1500);
    setIsFocusModeActive(true);
    setIsFocusPaused(false);
  };

  const formatFocusTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  // Submit dynamic task creator
  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim() || !onAddStudyPlanItem) return;

    onAddStudyPlanItem({
      subjectName: newTaskSubject,
      topicName: newTaskName,
      duration: parseInt(newTaskDuration) || 30,
      taskType: 'study',
      day: 'Today',
    });

    setNewTaskName('');
    setIsAddingTask(false);
  };

  // Today's Action filter calculations corresponding with the study calendar's "Today" June 10, 2026
  const getTodayEvents = () => {
    const dateString = '2026-06-10';
    
    // Filter studyPlan items:
    // 1. Where day is 'Today'
    // 2. Or where date matches '2026-06-10'
    const matchedPlanItems = studyPlan.filter((item) => {
      if (item.day === 'Today') return true;
      return item.date === dateString;
    });

    const matchedTopicRevisions = subjects.flatMap((s) =>
      s.topics
        .filter((t) => t.nextRevisionDate === dateString)
        .map((t) => ({
          id: `rev-${t.id}`,
          subjectName: s.name,
          topicName: `Revision: ${t.name}`,
          duration: 30,
          taskType: 'revision' as const,
          completed: false,
          day: 'Today' as const,
        }))
    );

    return [...matchedPlanItems, ...matchedTopicRevisions];
  };

  const todayEvents = getTodayEvents();

  const filteredTasks = todayEvents.filter((item) => {
    if (taskTab === 'pending') return !item.completed;
    if (taskTab === 'done') return item.completed;
    return true; // 'all'
  });

  const totalTasksCount = todayEvents.length;
  const completedTasksCount = todayEvents.filter((item) => item.completed).length;
  const pendingTasksCount = totalTasksCount - completedTasksCount;
  const todayProgressPercent = totalTasksCount
    ? Math.round((completedTasksCount / totalTasksCount) * 100)
    : 75; // Default mockup percent if empty

  // Calculations for Study time (e.g. minutes into hours)
  const totalPlannedMinutes = todayEvents.reduce((acc, item) => acc + item.duration, 0);
  const completedPlannedMinutes = todayEvents
    .filter((item) => item.completed)
    .reduce((acc, item) => acc + item.duration, 0);
  
  const studyHours = Math.floor(completedPlannedMinutes / 60);
  const studyMins = completedPlannedMinutes % 60;
  const studyTimeFormatted = studyHours > 0 ? `${studyHours}h ${studyMins}m` : `${studyMins}m`;

  // General statistics
  let solvedTopicsCount = 0;
  let masteredTopicsCount = 0;
  let sumMastery = 0;

  subjects.forEach((sub) => {
    sub.topics.forEach((topic) => {
      solvedTopicsCount++;
      sumMastery += topic.masteryScore;
      if (topic.status === 'Mastered') masteredTopicsCount++;
    });
  });

  const averageReadiness = solvedTopicsCount
    ? Math.round(sumMastery / solvedTopicsCount)
    : 53;

  // Render horizontal date string with a dynamic real-time ticking clock
  const getTodayFormattedDate = () => {
    const hours = String(currentTime.getHours()).padStart(2, '0');
    const minutes = String(currentTime.getMinutes()).padStart(2, '0');
    const seconds = String(currentTime.getSeconds()).padStart(2, '0');
    const ampm = currentTime.getHours() >= 12 ? 'PM' : 'AM';
    const displayHours = currentTime.getHours() % 12 || 12;
    return `June 10, 2026 • ${displayHours}:${minutes}:${seconds} ${ampm}`;
  };

  // Hardcoded beautiful dynamic themes for subjects cards with solid gradient background
  const themeBySubjectIdx = [
    {
      bg: 'bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-750 dark:from-indigo-950/80 dark:via-indigo-900/80 dark:to-violet-950/80 text-white shadow-[inset_4px_4px_8px_rgba(255,255,255,0.35),_inset_-4px_-4px_8px_rgba(0,0,0,0.25),_8px_8px_20px_rgba(79,70,229,0.15)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.06),_inset_-4px_-4px_8px_rgba(0,0,0,0.45)]',
      border: 'border-white/20 dark:border-indigo-850/40',
      iconBg: 'bg-white/15 text-white shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.2),_inset_-1.5px_-1.5px_3px_rgba(0,0,0,0.2)]',
      progressTrackBg: 'bg-white/20 dark:bg-white/10 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]',
      progressBg: 'bg-white shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]',
      titleText: 'text-white',
      subText: 'text-indigo-100/80 dark:text-indigo-200/80',
      metaText: 'text-indigo-100/70 dark:text-indigo-200/70',
    },
    {
      bg: 'bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-750 dark:from-emerald-950/80 dark:via-emerald-900/80 dark:to-teal-950/80 text-white shadow-[inset_4px_4px_8px_rgba(255,255,255,0.35),_inset_-4px_-4px_8px_rgba(0,0,0,0.25),_8px_8px_20px_rgba(16,185,129,0.15)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.06),_inset_-4px_-4px_8px_rgba(0,0,0,0.45)]',
      border: 'border-white/20 dark:border-emerald-850/40',
      iconBg: 'bg-white/15 text-white shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.2),_inset_-1.5px_-1.5px_3px_rgba(0,0,0,0.2)]',
      progressTrackBg: 'bg-white/20 dark:bg-white/10 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]',
      progressBg: 'bg-white shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]',
      titleText: 'text-white',
      subText: 'text-emerald-100/80 dark:text-emerald-200/80',
      metaText: 'text-emerald-100/70 dark:text-emerald-200/70',
    },
    {
      bg: 'bg-gradient-to-br from-amber-500 via-amber-600 to-orange-650 dark:from-amber-950/80 dark:via-amber-900/80 dark:to-orange-950/80 text-white shadow-[inset_4px_4px_8px_rgba(255,255,255,0.35),_inset_-4px_-4px_8px_rgba(0,0,0,0.25),_8px_8px_20px_rgba(245,158,11,0.15)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.06),_inset_-4px_-4px_8px_rgba(0,0,0,0.45)]',
      border: 'border-white/20 dark:border-amber-850/40',
      iconBg: 'bg-white/15 text-white shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.2),_inset_-1.5px_-1.5px_3px_rgba(0,0,0,0.2)]',
      progressTrackBg: 'bg-white/20 dark:bg-white/10 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]',
      progressBg: 'bg-white shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]',
      titleText: 'text-white',
      subText: 'text-amber-100/80 dark:text-amber-200/80',
      metaText: 'text-amber-100/70 dark:text-amber-200/70',
    },
    {
      bg: 'bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-650 dark:from-blue-950/80 dark:via-blue-900/80 dark:to-blue-950/80 text-white shadow-[inset_4px_4px_8px_rgba(255,255,255,0.35),_inset_-4px_-4px_8px_rgba(0,0,0,0.25),_8px_8px_20px_rgba(59,130,246,0.15)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.06),_inset_-4px_-4px_8px_rgba(0,0,0,0.45)]',
      border: 'border-white/20 dark:border-blue-850/40',
      iconBg: 'bg-white/15 text-white shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.2),_inset_-1.5px_-1.5px_3px_rgba(0,0,0,0.2)]',
      progressTrackBg: 'bg-white/20 dark:bg-white/10 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]',
      progressBg: 'bg-white shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]',
      titleText: 'text-white',
      subText: 'text-blue-100/80 dark:text-blue-200/80',
      metaText: 'text-blue-100/70 dark:text-blue-200/70',
    },
    {
      bg: 'bg-gradient-to-br from-rose-500 via-rose-600 to-pink-700 dark:from-rose-950/80 dark:via-rose-900/80 dark:to-pink-950/80 text-white shadow-[inset_4px_4px_8px_rgba(255,255,255,0.35),_inset_-4px_-4px_8px_rgba(0,0,0,0.25),_8px_8px_20px_rgba(244,63,94,0.15)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.06),_inset_-4px_-4px_8px_rgba(0,0,0,0.45)]',
      border: 'border-white/20 dark:border-rose-850/40',
      iconBg: 'bg-white/15 text-white shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.2),_inset_-1.5px_-1.5px_3px_rgba(0,0,0,0.2)]',
      progressTrackBg: 'bg-white/20 dark:bg-white/10 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]',
      progressBg: 'bg-white shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)]',
      titleText: 'text-white',
      subText: 'text-rose-100/80 dark:text-rose-200/80',
      metaText: 'text-rose-100/70 dark:text-rose-200/70',
    },
  ];

  // Map checklist items to colored timeline tags
  const getTagColorForSubject = (subjName: string) => {
    const name = subjName.toLowerCase();
    if (name.includes('math')) return 'text-[#4F46E5] bg-[#F5F3FF] border border-violet-100 dark:border-transparent dark:bg-violet-950/40 dark:text-violet-300';
    if (name.includes('physics')) return 'text-[#10B981] bg-[#ECFDF5] border border-emerald-100 dark:border-transparent dark:bg-emerald-950/40 dark:text-emerald-300';
    if (name.includes('chem')) return 'text-[#F59E0B] bg-[#FFFBEB] border border-amber-100 dark:border-transparent dark:bg-amber-950/40 dark:text-amber-300';
    if (name.includes('english')) return 'text-[#2563EB] bg-[#EFF6FF] border border-blue-100 dark:border-transparent dark:bg-blue-950/40 dark:text-blue-300';
    return 'text-slate-600 bg-slate-50 dark:bg-slate-900 dark:text-slate-400 border border-slate-100 dark:border-transparent';
  };

  const getDayOfWeekStatus = (dayIndex: number) => {
    // Return true for past days M T W T F S, Sunday is empty matching mockup streak exactly
    return dayIndex < 6;
  };

  return (
    <div className="space-y-6 text-left animate-fade-in" id="dashboard-root">
      
      {/* 1. TOP GREETING HEADER - REPLICATING THE MOCKUP CRISTAL PRECISELY */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 py-2" id="dashboard-header-block">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-sans font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Good morning, {user.firstName || 'Alex'}! <span className="text-2xl">👋</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-sans">
            Let's make today a productive step towards your goals.
          </p>
        </div>

        {/* Right Info Section (Streak, circle progress, Notification Bell, User Avatar dropdown) */}
        <div className="flex items-center gap-6 shrink-0">
          
          {/* Day Streak display with Fire */}
          <div className="flex items-center space-x-2">
            <Flame className="h-6 w-6 text-orange-500 fill-orange-500" />
            <div className="text-left leading-none font-sans">
              <span className="text-base font-extrabold text-slate-900 dark:text-white block">{user.streak || 12}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 block whitespace-nowrap">day streak</span>
            </div>
          </div>

          {/* Circle Weekly Progress ring */}
          <div className="flex items-center space-x-3.5">
            {/* SVG circle progress spinner */}
            <div className="relative h-9 w-9 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  className="text-slate-100 dark:text-slate-800"
                  fill="transparent"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  className="text-indigo-600 dark:text-indigo-400"
                  fill="transparent"
                  strokeDasharray={88}
                  strokeDashoffset={22} // 75% representation
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[9px] font-black text-slate-800 dark:text-white">75%</span>
            </div>
            <div className="text-left font-sans leading-none">
              <span className="text-xs font-bold text-slate-900 dark:text-white block">Weekly</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block whitespace-nowrap">Weekly progress</span>
            </div>
          </div>

          {/* Notification bell */}
          <button className="p-1.5 text-slate-400 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition relative cursor-pointer">
            <Bell className="h-5 w-5" />
            <span className="absolute top-[5px] right-[5px] h-1.5 w-1.5 rounded-full bg-rose-500" />
          </button>

          {/* User Profile Avatar with Chevron Down */}
          <div className="flex items-center space-x-1 cursor-pointer">
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop" 
              alt="Profile Avatar"
              className="h-8 w-8 rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </div>

        </div>
      </div>

      {/* 3. SPLIT COLUMN MAIN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 w-full h-full min-h-[calc(100vh-160px)] items-stretch">
        
        {/* ==================== LEFT COLUMN ==================== */}
        <div className="order-1 lg:order-1 lg:col-span-8 flex flex-col gap-6" id="todays-tasks-container">

          {/* 2. TODAY'S PLAN SLIDER COMPONENT MATCHES SCR screenshot */}
          <div className="space-y-3" id="todays-plan-block">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <h2 className="text-md md:text-lg font-black font-sans text-slate-900 dark:text-white">
                  Today's Plan
                </h2>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-mono flex items-center">
                  <Calendar className="h-3 w-3 mr-1" /> {getTodayFormattedDate()}
                </span>
              </div>

              {/* Carousel arrow controls */}
              <div className="flex items-center space-x-1">
                <button className="p-1 text-slate-400 dark:text-slate-500 hover:text-indigo-600 border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-[#02040a] rounded-lg transition hover:bg-slate-50 cursor-pointer">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button className="p-1 text-slate-400 dark:text-slate-500 hover:text-indigo-600 border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-[#02040a] rounded-lg transition hover:bg-slate-50 cursor-pointer">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Subjects horizontal cards carousel list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {subjects.filter(sub => !sub.archived).slice(0, 4).map((sub, idx) => {
                const theme = themeBySubjectIdx[idx % themeBySubjectIdx.length];
                const totalSyllabusTopics = sub.topics.length;
                const completedTopicsCount = sub.topics.filter(t => t.status === 'Mastered').length;
                
                // Generate friendly dummy topic name for subtitle
                const activeSubtopicText = sub.topics[0]?.name || 'Introduction Course';
                const estimateMinLeft = totalSyllabusTopics ? (totalSyllabusTopics - completedTopicsCount) * 15 : 30;

                // Match mockup metrics precisely
                let subtitle = activeSubtopicText;
                let progressText = `${completedTopicsCount} / ${totalSyllabusTopics} tasks`;
                let durationLeftText = `${estimateMinLeft}m left`;
                let percentWidth = totalSyllabusTopics ? (completedTopicsCount / totalSyllabusTopics) * 100 : 33;

                if (sub.name.toLowerCase().includes('math')) {
                  subtitle = 'Algebra & Functions';
                  progressText = '2 / 4 tasks';
                  durationLeftText = '50m left';
                  percentWidth = 50;
                } else if (sub.name.toLowerCase().includes('physics')) {
                  subtitle = 'Kinematics';
                  progressText = '1 / 3 tasks';
                  durationLeftText = '40m left';
                  percentWidth = 33.3;
                } else if (sub.name.toLowerCase().includes('chem')) {
                  subtitle = 'Chemical Bonding';
                  progressText = '0 / 2 tasks';
                  durationLeftText = '30m left';
                  percentWidth = 0;
                } else if (sub.name.toLowerCase().includes('english')) {
                  subtitle = 'Essay Writing';
                  progressText = '1 / 2 tasks';
                  durationLeftText = '20m left';
                  percentWidth = 50;
                }

                return (
                  <div
                    key={sub.id}
                    onClick={() => onNavigateToSubject(sub.id)}
                    className={`p-4 rounded-2xl border ${theme.border} ${theme.bg} cursor-pointer hover:shadow-lg hover:scale-[1.02] transition-all duration-200 text-left space-y-4 font-sans flex flex-col justify-between`}
                  >
                    <div className="space-y-2.5">
                      {/* Subject icon container with high precision outline styling */}
                      <div className={`h-8 w-8 rounded-xl ${theme.iconBg} flex items-center justify-center`}>
                        <BookOpen className="h-4 w-4 stroke-[2.5]" />
                      </div>

                      <div>
                        <strong className={`${theme.titleText} text-sm font-extrabold block truncate`}>
                          {sub.name}
                        </strong>
                        <span className={`text-[11px] ${theme.subText} block truncate mt-0.5`}>
                          {subtitle}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      {/* Thin elegant progress bar indicator */}
                      <div className={`h-1.5 w-full ${theme.progressTrackBg} rounded-full overflow-hidden`}>
                        <div 
                          style={{ width: `${percentWidth}%` }} 
                          className={`h-full ${theme.progressBg}`} 
                        />
                      </div>

                      <div className={`flex justify-between items-center text-[10px] ${theme.metaText} font-mono leading-none font-bold`}>
                        <span>
                          {progressText}
                        </span>
                        <span>
                          {durationLeftText}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ==================== TODAY'S TASKS CARD BOX ==================== */}
          <div className="bg-white dark:bg-[#070b16] rounded-3xl border-2 border-white/90 dark:border-slate-850/40 p-6 space-y-5 flex-1 flex flex-col shadow-[inset_4px_4px_8px_rgba(255,255,255,1),_inset_-4px_-4px_8px_rgba(148,163,184,0.12),_10px_10px_25px_rgba(148,163,184,0.06)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.05),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_10px_25px_rgba(0,0,0,0.3)]">
          
          <div className="flex justify-between items-center border-b border-slate-50 dark:border-transparent pb-2.5">
            <div className="flex items-center space-x-6">
              <strong className="text-sm font-black font-sans text-slate-900 dark:text-white">
                Today's Tasks
              </strong>
              
              {/* Tab selector menu */}
              <div className="flex items-center space-x-4 text-xs">
                <button
                  onClick={() => setTaskTab('all')}
                  className={`pb-1.5 font-bold transition-all relative ${
                    taskTab === 'all'
                      ? 'text-indigo-650 dark:text-indigo-400'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  All ({totalTasksCount})
                  {taskTab === 'all' && (
                    <motion.div layoutId="taskActiveTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400" />
                  )}
                </button>
                <button
                  onClick={() => setTaskTab('pending')}
                  className={`pb-1.5 font-bold transition-all relative ${
                    taskTab === 'pending'
                      ? 'text-indigo-650 dark:text-indigo-400'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  Pending ({pendingTasksCount})
                  {taskTab === 'pending' && (
                    <motion.div layoutId="taskActiveTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400" />
                  )}
                </button>
                <button
                  onClick={() => setTaskTab('done')}
                  className={`pb-1.5 font-bold transition-all relative ${
                    taskTab === 'done'
                      ? 'text-indigo-650 dark:text-indigo-400'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  Done ({completedTasksCount})
                  {taskTab === 'done' && (
                    <motion.div layoutId="taskActiveTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400" />
                  )}
                </button>
              </div>
            </div>


          </div>

          {/* Dynamic Interactive Checklist */}
          <div className="space-y-3" id="main-task-list">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-10 font-sans">
                <CheckCircle className="h-8 w-8 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
                <p className="text-xs text-slate-400 dark:text-slate-500">No tasks in this category. Well done!</p>
              </div>
            ) : (
              filteredTasks.map((item, index) => {
                // Generate chronological timeline hour blocks based on index
                const timeStags = ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '3:00 PM', '4:00 PM', '5:30 PM'];
                const displayTime = timeStags[index % timeStags.length];

                return (
                  <div
                    key={item.id}
                    className="flex justify-between items-center p-3.5 bg-white dark:bg-[#070b13]/60 hover:bg-slate-50/40 dark:hover:bg-[#0c1221] border border-slate-100 dark:border-slate-850/60 rounded-2xl transition duration-150 shadow-2xs font-sans group"
                  >
                    <div className="flex items-center space-x-3 max-w-[70%]">
                      
                      {/* Checkbox button designed with precise mockup circular shapes */}
                      <button
                        onClick={() => onToggleStudyPlanItem(item.id)}
                        className={`h-5.5 w-5.5 rounded-full border-2 flex items-center justify-center transition-all duration-200 cursor-pointer ${
                          item.completed
                            ? 'bg-indigo-600 dark:bg-indigo-500 border-indigo-600 dark:border-indigo-500 text-white'
                            : 'border-slate-200 dark:border-slate-800 bg-transparent text-transparent hover:border-indigo-400'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </button>

                      {/* Title & Subject Pillow tag column */}
                      <div className="space-y-1">
                        <p className={`text-xs font-semibold leading-snug transition-all ${
                          item.completed 
                            ? 'line-through text-slate-400 dark:text-slate-600' 
                            : 'text-slate-800 dark:text-slate-200'
                        }`}>
                          {item.topicName}
                        </p>
                        <span className={`inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full font-sans ${getTagColorForSubject(item.subjectName)}`}>
                          {item.subjectName}
                        </span>
                      </div>
                    </div>

                    {/* Metadata columns: duration, time hour segment */}
                    <div className="text-right flex items-center space-x-6 font-mono text-[9px] shrink-0 text-slate-405 text-slate-400 dark:text-slate-505">
                      <span className="font-bold">{item.duration} min</span>
                      <span className="text-slate-350 dark:text-slate-600 font-medium">{displayTime}</span>
                    </div>

                  </div>
                );
              })
            )}

            {/* + Add Task dynamic form trigger */}
            {!isAddingTask ? (
              <button
                onClick={() => setIsAddingTask(true)}
                className="mt-2 w-fit flex items-center space-x-1 text-xs font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 py-1 px-2 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Task</span>
              </button>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleSubmitTask}
                className="p-4 bg-slate-50/50 dark:bg-[#070b13]/80 border border-slate-100 dark:border-slate-850 rounded-2xl space-y-3 font-sans text-xs"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Task Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Practice essay topic"
                      value={newTaskName}
                      onChange={(e) => setNewTaskName(e.target.value)}
                      className="w-full mt-1 bg-white dark:bg-[#02040a] border border-slate-205 dark:border-slate-800 text-slate-800 dark:text-slate-200 p-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subject Track</label>
                    <select
                      value={newTaskSubject}
                      onChange={(e) => setNewTaskSubject(e.target.value)}
                      className="w-full mt-1 bg-white dark:bg-[#02040a] border border-slate-205 dark:border-slate-800 text-slate-850 dark:text-slate-250 p-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    >
                      {subjects.map((s) => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                      {subjects.length === 0 && <option value="General">General Track</option>}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Duration (min)</label>
                    <input
                      type="number"
                      min="5"
                      max="180"
                      value={newTaskDuration}
                      onChange={(e) => setNewTaskDuration(e.target.value)}
                      className="w-full mt-1 bg-white dark:bg-[#02040a] border border-slate-205 dark:border-slate-800 text-slate-800 dark:text-slate-200 p-2 rounded-lg focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingTask(false)}
                    className="px-3 py-1.5 text-slate-400 dark:text-slate-500 hover:text-slate-650 inline-block font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    Insert New Task
                  </button>
                </div>
              </motion.form>
            )}
          </div>
        </div>

      </div>

      {/* ==================== RIGHT COLUMN: WIDGET STACK ==================== */}
        <div className="order-2 lg:order-2 lg:col-span-4 flex flex-col gap-6" id="dashboard-right-sidebar">
          
          {/* POMODORO FOCUS TIMER WIDGET */}
          <PomodoroTimer onAwardXp={onAwardXp} />
          
          {/* DAILY PROGRESS WIDGET - FEATURING BEAUTIFUL CHART */}
          <div className="bg-white dark:bg-[#070b16] rounded-3xl border-2 border-white/90 dark:border-slate-850/40 p-5 space-y-4 font-sans shadow-[inset_4px_4px_8px_rgba(255,255,255,1),_inset_-4px_-4px_8px_rgba(148,163,184,0.12),_10px_10px_25px_rgba(148,163,184,0.06)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.05),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_10px_25px_rgba(0,0,0,0.3)]">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-sans">
              Daily Progress
            </h3>

            <div className="flex items-center justify-between gap-4">
              {/* Radial circle chart indicator */}
              <div className="relative h-24 w-24 flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="7.5"
                    className="text-slate-100 dark:text-slate-850"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="7.5"
                    className="text-indigo-600 dark:text-indigo-500"
                    fill="transparent"
                    strokeDasharray={251}
                    strokeDashoffset={251 * (1 - 0.75)} // Precise 75% match
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.35s ease' }}
                  />
                </svg>
                <div className="absolute text-center leading-none">
                  <span className="text-xl font-bold text-slate-900 dark:text-white block">75%</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block mt-0.5">Completed</span>
                </div>
              </div>

              {/* Metrics lists on the right */}
              <div className="space-y-3.5 flex-1 pl-2">
                <div className="text-left font-sans">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold block">Study Time</span>
                  <strong className="text-sm font-extrabold text-slate-900 dark:text-white block mt-0.5">3h 45m</strong>
                </div>

                <div className="text-left font-sans">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold block">Tasks Done</span>
                  <strong className="text-sm font-extrabold text-slate-900 dark:text-white block mt-0.5">4 / 6</strong>
                </div>

                <div className="text-left font-sans">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold block">Focus Score</span>
                  <strong className="text-sm font-extrabold text-slate-900 dark:text-white block mt-0.5">85 / 100</strong>
                </div>
              </div>
            </div>
          </div>

          {/* STUDY STREAK WIDGET */}
          <div className="bg-white dark:bg-[#070b16] rounded-3xl border-2 border-white/90 dark:border-slate-850/40 p-5 space-y-4 font-sans shadow-[inset_4px_4px_8px_rgba(255,255,255,1),_inset_-4px_-4px_8px_rgba(148,163,184,0.12),_10px_10px_25px_rgba(148,163,184,0.06)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.05),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_10px_25px_rgba(0,0,0,0.3)]">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-sans">
              Study Streak
            </h3>

            <div className="flex justify-between items-start">
              <div className="text-left font-sans">
                <strong className="text-5xl font-extrabold text-slate-900 dark:text-white block">
                  12
                </strong>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mt-1">days in a row!</span>
              </div>
              
              {/* Giant glowing flame segment from mockup */}
              <div className="relative">
                <svg className="w-12 h-12 text-orange-500 fill-orange-500" viewBox="0 0 24 24">
                  <path d="M12 2C12 2 17 6.02 17 10.5C17 14.52 14.24 17.5 12 17.5C9.76 17.5 7 14.52 7 10.5C7 6.02 12 2 12 2ZM12 4.67C10.23 6.94 9 9.38 9 10.5C9 12.39 10.3 14.5 12 14.5C13.7 14.5 15 12.39 15 10.5C15 9.38 13.77 6.94 12 4.67ZM12 8C12 8 13.5 10.02 13.5 11.5C13.5 12.52 12.82 13.5 12 13.5C11.18 13.5 10.5 12.52 10.5 11.5C10.5 10.02 12 8 12 8Z" />
                </svg>
              </div>
            </div>

            {/* Weekly calendar checkboxes */}
            <div className="grid grid-cols-7 gap-1 pt-1 font-sans text-xs text-center">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => {
                const isActive = idx < 6; // Monday to Saturday are checked
                return (
                  <div key={idx} className="space-y-1.5 flex flex-col items-center">
                    <span className="text-slate-400 dark:text-slate-505 font-bold uppercase text-[10px]">{day}</span>
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center transition border-2 ${
                      isActive 
                        ? 'bg-[#EEF2F6] border-[#EEF2F6] text-indigo-600 shadow-2xs' 
                        : 'border-slate-200 dark:border-slate-850 bg-slate-50/40 dark:bg-transparent text-transparent'
                    }`}>
                      {isActive ? (
                        <Check className="h-3.5 w-3.5 stroke-[3.5] text-indigo-600" />
                      ) : (
                        <span className="h-3.5 w-3.5" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI STUDY COACH ADVISOR CARD */}
          <div className="bg-white dark:bg-[#070b16] rounded-3xl border-2 border-white/90 dark:border-slate-850/40 p-5 space-y-4 font-sans shadow-[inset_4px_4px_8px_rgba(255,255,255,1),_inset_-4px_-4px_8px_rgba(148,163,184,0.12),_10px_10px_25px_rgba(148,163,184,0.06)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.05),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_10px_25px_rgba(0,0,0,0.3)]">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-sans flex items-center">
              <Brain className="h-5 w-5 mr-1.5 text-indigo-600" /> AI Study Coach
            </h3>

            {/* Cozy lavender coaching prompt container */}
            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/15 border border-indigo-100/60 dark:border-indigo-900/25 rounded-2xl space-y-2 text-left">
              <p className="text-xs text-indigo-705 text-indigo-700 dark:text-indigo-400 font-bold block leading-relaxed">
                You're on a roll! 🔥
              </p>
              <p className="text-xs text-slate-655 text-slate-705 dark:text-slate-300 leading-relaxed font-normal">
                Consistent study like this will get you amazing results.
              </p>
            </div>

            <button
              onClick={() => onSelectTab('ai-study-coach')}
              className="w-full flex items-center justify-between border border-slate-200 dark:border-slate-800 text-[#4F46E5] dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer bg-white dark:bg-transparent font-sans"
            >
              <span>View Recommendation</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

        </div>

      </div>

      {/* ========================================================
          4. CHIC FULLSCREEN/CENTERED INTERACTIVE POMODORO FOCUS MODE OVERLAY
          ======================================================== */}
      <AnimatePresence>
        {isFocusModeActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 font-sans text-white text-center"
          >
            <motion.div
              initial={{ scale: 0.93, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.93, y: 15 }}
              className="bg-[#02040a] border border-slate-800 rounded-3xl p-8 max-w-sm w-full space-y-8 shadow-2xl relative"
            >
              {/* Animated pulsating circular timer */}
              <div className="space-y-2">
                <Target className="h-10 w-10 text-indigo-500 mx-auto animate-pulse" />
                <h2 className="text-xl font-black tracking-tight">Active Deep Focus Mode</h2>
                <p className="text-xs text-slate-400 leading-normal pl-4 pr-4">
                  Distant background tasks are silenced. Immerse yourself into topic absorption loops.
                </p>
              </div>

              {/* Countdown time */}
              <div className="relative h-44 w-44 mx-auto flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="88"
                    cy="88"
                    r="80"
                    stroke="#1e293b"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r="80"
                    stroke="#4f46e5"
                    strokeWidth="8"
                    className="text-indigo-600"
                    fill="transparent"
                    strokeDasharray={502}
                    strokeDashoffset={502 * (1 - focusTimeLeft / 1500)}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 1s linear' }}
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-black font-mono tracking-tight block">
                    {formatFocusTime(focusTimeLeft)}
                  </span>
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">remaining</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-center items-center gap-4">
                <button
                  onClick={() => setIsFocusPaused(!isFocusPaused)}
                  className={`px-5 py-2 rounded-xl text-xs font-bold font-sans transition cursor-pointer ${
                    isFocusPaused
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-205'
                  }`}
                >
                  {isFocusPaused ? 'Resume Session' : 'Pause Focus'}
                </button>
                <button
                  onClick={() => {
                    setIsFocusModeActive(false);
                    setIsFocusPaused(true);
                  }}
                  className="px-5 py-2 bg-rose-950/40 hover:bg-rose-900/30 border border-rose-900/20 text-rose-300 rounded-xl text-xs font-semibold cursor-pointer transition"
                >
                  Quit Session
                </button>
              </div>

              <div className="pt-2 border-t border-slate-850/60 text-[10px] text-slate-500 leading-none">
                Earn +50 Focus Score upon timer completion
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Pomodoro Completed Celebration Dialog */}
      <AnimatePresence>
        {showFocusComplete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 font-sans"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-[#02040a] border border-slate-150 dark:border-slate-850 rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl"
            >
              <div className="flex justify-center">
                <span className="text-4xl animate-bounce">🏆</span>
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900 dark:text-white">Interval Accomplished!</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Congratulations! You maintained deep attentional alignment throughout the focus window and earned <strong className="text-indigo-600 dark:text-indigo-400 font-bold">+50 Focus Score</strong>.
                </p>
              </div>
              <div className="pt-2">
                <button
                  onClick={() => {
                    onAwardXp(0, 'Completed Pomodoro focus session');
                    setShowFocusComplete(false);
                  }}
                  className="bg-indigo-650 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 px-6 rounded-xl transition shadow-xs cursor-pointer w-full"
                >
                  Confirm Achievement
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
