import React, { useState, useEffect, useCallback } from 'react';
import { Subject, UserProfile, ActivityLog } from '../types';
import { 
  Target, 
  Check, 
  ArrowLeft, 
  Plus, 
  Minus, 
  Calendar, 
  User, 
  Mail, 
  GraduationCap, 
  CloudCheck, 
  Clock, 
  BookOpen, 
  Brain, 
  Briefcase, 
  Layers, 
  Compass, 
  Sparkles 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TargetExamWorkspaceProps {
  user: UserProfile;
  subjects: Subject[];
  onUpdateUser: (updatedFields: Partial<UserProfile>) => void;
  onUpdateSubjects?: (updatedSubjects: Subject[]) => void;
  onAwardXp: (amount: number, cause: string) => void;
  onSelectTab: (tabId: string) => void;
  activityLogs: ActivityLog[];
  onSetActivityLogs: (logs: ActivityLog[]) => void;
}

export default function TargetExamWorkspace({
  user,
  subjects,
  onUpdateUser,
  onUpdateSubjects,
  onAwardXp,
  onSelectTab,
  activityLogs,
  onSetActivityLogs,
}: TargetExamWorkspaceProps) {
  
  // 1. Core Profile Local States
  const [studentName, setStudentName] = useState(user.firstName || '');
  const [email, setEmail] = useState(user.email || '');
  const [academicLevel, setAcademicLevel] = useState(user.educationLevel || 'University');
  const [examGoal, setExamGoal] = useState(user.examGoal || '');

  // 2. Fixed Commitments Local State
  const [commitments, setCommitments] = useState(
    user.fixedCommitments || [
      { id: 'fc-1', label: 'Lectures', day: 'Mon-Fri', start: '9am', end: '12pm' },
      { id: 'fc-2', label: 'Part-Time Job', day: 'Tue/Thu', start: '2pm', end: '6pm' }
    ]
  );

  // 3. Subjects to Cover Local State
  const [formSubjects, setFormSubjects] = useState<Subject[]>([]);

  // 4. Learning Style Preferences Local State
  const [learningStyles, setLearningStyles] = useState<string[]>(user.learningStyles || ['Visual']);
  const [studyEnvironment, setStudyEnvironment] = useState<string[]>(user.studyEnvironment || ['Quiet']);

  // 5. Upcoming Deadlines Local State
  const [deadlines, setDeadlines] = useState(
    user.upcomingDeadlines || [
      { id: 'dl-1', description: 'Calculus Midterm', subject: 'Calculus III', dueDate: 'Oct 15', time: '11:59pm' },
      { id: 'dl-2', description: 'Assignment/Exam', subject: 'Data Structures', dueDate: 'Nov 02', time: '11:59pm' }
    ]
  );

  // Auto-saved confirmation flash indicator
  const [isSaving, setIsSaving] = useState(false);
  const [saveStamp, setSaveStamp] = useState<string>('All changes synced');

  // Synchronize component states when props change
  useEffect(() => {
    setStudentName(user.firstName || '');
    setEmail(user.email || '');
    if (user.educationLevel) {
      setAcademicLevel(user.educationLevel);
    }
    if (user.fixedCommitments) {
      setCommitments(user.fixedCommitments);
    }
    if (user.learningStyles) {
      setLearningStyles(user.learningStyles);
    }
    if (user.studyEnvironment) {
      setStudyEnvironment(user.studyEnvironment);
    }
    if (user.upcomingDeadlines) {
      setDeadlines(user.upcomingDeadlines);
    }
    if (user.examGoal !== undefined) {
      setExamGoal(user.examGoal || '');
    }
  }, [user]);

  // Seeding default mock subjects if global subjects array has no elements
  useEffect(() => {
    if (!subjects || subjects.length === 0) {
      const defaultFormSubs: Subject[] = [
        { id: 'sub-calc', name: 'Calculus III', archived: false, topics: [], weeklyHours: '6h' },
        { id: 'sub-ds', name: 'Data Structures', archived: false, topics: [], weeklyHours: '5h' },
        { id: 'sub-chem', name: 'Organic Chemistry', archived: false, topics: [], weeklyHours: '4h' },
        { id: 'sub-econ', name: 'Microeconomics', archived: false, topics: [], weeklyHours: '3h' }
      ];
      setFormSubjects(defaultFormSubs);
      if (onUpdateSubjects) {
        onUpdateSubjects(defaultFormSubs);
      }
    } else {
      setFormSubjects(subjects.filter(s => !s.archived));
    }
  }, [subjects, onUpdateSubjects]);

  // Unified persistent saving to LocalStorage and Firestore
  const triggerAutoSave = useCallback((
    updatedUserFields: Partial<UserProfile>,
    updatedSubjectsList: Subject[]
  ) => {
    setIsSaving(true);
    
    // Perform instant state sync up the ladder
    onUpdateUser(updatedUserFields);
    
    if (onUpdateSubjects) {
      onUpdateSubjects(updatedSubjectsList);
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    setTimeout(() => {
      setIsSaving(false);
      setSaveStamp(`Auto-saved at ${timeStr}`);
    }, 380);
  }, [onUpdateUser, onUpdateSubjects]);

  // Handle updates to profile text controls
  const handleProfileChange = (field: string, val: string) => {
    let nextUserFields: Partial<UserProfile> = {};
    if (field === 'name') {
      setStudentName(val);
      nextUserFields = { firstName: val };
    } else if (field === 'email') {
      setEmail(val);
      nextUserFields = { email: val };
    } else if (field === 'level') {
      setAcademicLevel(val as any);
      nextUserFields = { educationLevel: val as any };
    }

    // Merge in unchanged array states
    triggerAutoSave({
      ...nextUserFields,
      fixedCommitments: commitments,
      learningStyles,
      studyEnvironment,
      upcomingDeadlines: deadlines,
      examGoal: examGoal
    }, formSubjects);
  };

  // Handler for target exam input changes
  const handleExamGoalChange = (val: string) => {
    setExamGoal(val);
    triggerAutoSave({
      examGoal: val,
      fixedCommitments: commitments,
      learningStyles,
      studyEnvironment,
      upcomingDeadlines: deadlines
    }, formSubjects);
  };

  // Section 2: Fixed Commitments Handlers
  const handleCommitmentChange = (id: string, field: string, value: string) => {
    const updated = commitments.map(c => {
      if (c.id === id) {
        return { ...c, [field]: value };
      }
      return c;
    });
    setCommitments(updated);
    triggerAutoSave({ fixedCommitments: updated }, formSubjects);
  };

  const addCommitmentRow = () => {
    const newRow = {
      id: `fc-${Date.now()}`,
      label: 'New Commitment',
      day: 'Mon-Fri',
      start: '9am',
      end: '5pm'
    };
    const updated = [...commitments, newRow];
    setCommitments(updated);
    triggerAutoSave({ fixedCommitments: updated }, formSubjects);
    onAwardXp(15, 'Scheduled a new weekly commitment!');
  };

  const removeLastCommitmentRow = () => {
    if (commitments.length <= 1) return;
    const updated = commitments.slice(0, -1);
    setCommitments(updated);
    triggerAutoSave({ fixedCommitments: updated }, formSubjects);
  };

  // Section 3: Subject Handlers
  const handleSubjectChange = (id: string, field: string, value: string) => {
    const updated = formSubjects.map(sub => {
      if (sub.id === id) {
        return { ...sub, [field]: value };
      }
      return sub;
    });
    setFormSubjects(updated);
    triggerAutoSave({}, updated);
  };

  const addSubjectRow = () => {
    const newSub: Subject = {
      id: `sub-${Date.now()}`,
      name: 'New Custom Subject',
      archived: false,
      topics: [],
      weeklyHours: '4h'
    };
    const updated = [...formSubjects, newSub];
    setFormSubjects(updated);
    triggerAutoSave({}, updated);
    onAwardXp(20, 'Configured a new exam study syllabus core!');
  };

  const removeSubjectRow = (id: string) => {
    if (formSubjects.length <= 1) return;
    const updated = formSubjects.filter(sub => sub.id !== id);
    setFormSubjects(updated);
    triggerAutoSave({}, updated);
  };

  // Section 4: Learning style toggler checkboxes
  const toggleLearningStyle = (style: string) => {
    let updated: string[];
    if (learningStyles.includes(style)) {
      updated = learningStyles.filter(s => s !== style);
    } else {
      updated = [...learningStyles, style];
    }
    setLearningStyles(updated);
    triggerAutoSave({ learningStyles: updated }, formSubjects);
  };

  const toggleStudyEnv = (env: string) => {
    let updated: string[];
    if (studyEnvironment.includes(env)) {
      updated = studyEnvironment.filter(e => e !== env);
    } else {
      updated = [...studyEnvironment, env];
    }
    setStudyEnvironment(updated);
    triggerAutoSave({ studyEnvironment: updated }, formSubjects);
  };

  // Section 5: Upcoming Deadlines Handlers
  const handleDeadlineChange = (id: string, field: string, value: string) => {
    const updated = deadlines.map(dl => {
      if (dl.id === id) {
        return { ...dl, [field]: value };
      }
      return dl;
    });
    setDeadlines(updated);
    triggerAutoSave({ upcomingDeadlines: updated }, formSubjects);
  };

  const addDeadlineRow = () => {
    const newDl = {
      id: `dl-${Date.now()}`,
      description: 'Assignment/Exam',
      subject: formSubjects[0]?.name || 'Syllabus Course',
      dueDate: 'Oct 31',
      time: '11:59pm'
    };
    const updated = [...deadlines, newDl];
    setDeadlines(updated);
    triggerAutoSave({ upcomingDeadlines: updated }, formSubjects);
    onAwardXp(15, 'Added academic tracker milestone target deadline!');
  };

  const removeDeadlineRow = (id: string) => {
    if (deadlines.length <= 1) return;
    const updated = deadlines.filter(dl => dl.id !== id);
    setDeadlines(updated);
    triggerAutoSave({ upcomingDeadlines: updated }, formSubjects);
  };

  return (
    <div className="max-w-4xl mx-auto py-4 px-2 sm:px-4 font-sans text-slate-800 dark:text-slate-100 antialiased" id="personalization-workspace-stage">
      
      {/* Upper Navigation Rail */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800/60 pb-5 mb-8">
        <div className="flex items-center space-x-3 mb-3 sm:mb-0">
          <button
            id="back-to-dashboard-workspace-btn"
            onClick={() => onSelectTab('dash')}
            className="p-2 border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl transition cursor-pointer"
            title="Return to Study Dashboard"
          >
            <ArrowLeft className="h-4 w-4 text-slate-500" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
              Academic Personalization Wizard
            </h1>
            <p className="text-xs text-slate-400 mt-1">Configure your schedules, commitments, learning preferences, and deadlines.</p>
          </div>
        </div>

        {/* Live Database Sync Indicator */}
        <div className="flex items-center space-x-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-2.5 rounded-2xl shrink-0 select-none">
          <div className="relative">
            <span className={`h-2 w-2 rounded-full block ${isSaving ? 'bg-amber-400 animate-ping' : 'bg-emerald-500'}`} />
            {isSaving && <span className="absolute inset-0 h-2 w-2 rounded-full bg-amber-400 opacity-75" />}
          </div>
          <span className="font-mono text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
            {isSaving ? 'Syncing to cloud...' : saveStamp}
          </span>
        </div>
      </div>

      {/* Main Single Card Box target selector */}
      <div 
        id="personal-academic-form-master-box" 
        className="bg-[#FAF9F5] dark:bg-[#0c1017] border border-[#EBEAE4] dark:border-slate-800/90 rounded-[2.5rem] p-6 sm:p-10 shadow-2xl shadow-amber-950/5 space-y-12 relative overflow-hidden text-left"
      >
        <div className="absolute top-0 right-0 h-40 w-40 bg-radial from-amber-500/5 dark:from-indigo-505/10 to-transparent pointer-events-none rounded-full" />
        
        <form onSubmit={(e) => e.preventDefault()} className="space-y-12" id="personalization-academic-input-form">
          
          {/* SECTION 1: PERSONAL INFORMATION */}
          <section className="space-y-6" id="wizard-section-1">
            <div className="flex items-center space-x-3.5">
              <span className="h-8 w-8 rounded-full bg-[#111827] text-white font-extrabold flex items-center justify-center text-sm shadow-md" id="s1-badge">
                1
              </span>
              <h2 className="text-base sm:text-lg font-black tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                Personal Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
              {/* Name Input */}
              <div className="space-y-2">
                <label className="flex items-center text-xs font-bold text-slate-505 dark:text-slate-400 uppercase tracking-widest font-sans" htmlFor="student-name-input">
                  <User className="h-4 w-4 mr-1.5 text-slate-400 shrink-0" />
                  Student Name
                </label>
                <input
                  type="text"
                  id="student-name-input"
                  value={studentName}
                  onChange={(e) => handleProfileChange('name', e.target.value)}
                  placeholder="Full Name"
                  className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-4 py-3 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all font-medium text-sm"
                />
              </div>

              {/* Email Input */}
              <div className="space-y-2">
                <label className="flex items-center text-xs font-bold text-slate-505 dark:text-slate-400 uppercase tracking-widest font-sans" htmlFor="student-email-input">
                  <Mail className="h-4 w-4 mr-1.5 text-slate-400 shrink-0" />
                  Email Address
                </label>
                <input
                  type="email"
                  id="student-email-input"
                  value={email}
                  onChange={(e) => handleProfileChange('email', e.target.value)}
                  placeholder="email@example.com"
                  className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-4 py-3 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all font-medium text-sm"
                />
              </div>

              {/* Academic Level dropdown select */}
              <div className="space-y-2">
                <label className="flex items-center text-xs font-bold text-slate-505 dark:text-slate-400 uppercase tracking-widest font-sans" htmlFor="student-academic-level-select">
                  <GraduationCap className="h-4 w-4 mr-1.5 text-slate-400 shrink-0" />
                  Academic Level
                </label>
                <select
                  id="student-academic-level-select"
                  value={academicLevel}
                  onChange={(e) => handleProfileChange('level', e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-4 py-3 rounded-2xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all font-medium text-sm cursor-pointer"
                >
                  <option value="Senior Secondary School">High School</option>
                  <option value="University">Undergraduate</option>
                  <option value="Professional Certification">Postgrad</option>
                </select>
              </div>
            </div>
          </section>


          {/* SECTION 2: FIXED COMMITMENTS (Weekly) */}
          <section className="space-y-6" id="wizard-section-2">
            <div className="flex items-center space-x-3.5">
              <span className="h-8 w-8 rounded-full bg-[#111827] text-white font-extrabold flex items-center justify-center text-sm shadow-md" id="s2-badge">
                2
              </span>
              <h2 className="text-base sm:text-lg font-black tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                Fixed Commitments (Weekly)
              </h2>
            </div>

            <div className="space-y-3">
              {/* Commitment Column Headers */}
              <div className="grid grid-cols-4 gap-4 px-2 text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                <div>Commitment</div>
                <div>Day</div>
                <div>Start</div>
                <div>End</div>
              </div>

              {/* Dynamic Commitments rows */}
              <div className="space-y-3" id="wizard-commitments-rows-stage">
                {commitments.map((c, i) => (
                  <div key={c.id || i} className="grid grid-cols-4 gap-4 items-center">
                    {/* Commitment Label Field */}
                    <div className="relative">
                      <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400">
                        {c.label.toLowerCase().includes('lectures') || c.label.toLowerCase().includes('class') ? (
                          <Layers className="h-4 w-4 shrink-0" />
                        ) : (
                          <Briefcase className="h-4 w-4 shrink-0" />
                        )}
                      </div>
                      <input
                        type="text"
                        id={`commitment-label-input-${c.id}`}
                        value={c.label}
                        onChange={(e) => handleCommitmentChange(c.id, 'label', e.target.value)}
                        placeholder="Commitment"
                        className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] pl-10 pr-3.5 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-sm font-medium transition-all"
                      />
                    </div>

                    {/* Day Select Field */}
                    <div>
                      <select
                        id={`commitment-day-select-${c.id}`}
                        value={c.day}
                        onChange={(e) => handleCommitmentChange(c.id, 'day', e.target.value)}
                        className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-3.5 py-2.5 rounded-2xl text-slate-800 dark:text-slate-150 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-sm font-medium cursor-pointer transition-all"
                      >
                        <option value="Mon-Fri">Mon-Fri</option>
                        <option value="Tue/Thu">Tue/Thu</option>
                        <option value="Mon/Wed">Mon/Wed</option>
                        <option value="Weekends">Weekends</option>
                        <option value="Monday">Monday</option>
                        <option value="Tuesday">Tuesday</option>
                        <option value="Wednesday">Wednesday</option>
                        <option value="Thursday">Thursday</option>
                        <option value="Friday">Friday</option>
                        <option value="Saturday">Saturday</option>
                        <option value="Sunday">Sunday</option>
                        <option value="Everyday">Everyday</option>
                      </select>
                    </div>

                    {/* Start Time Input */}
                    <div>
                      <input
                        type="text"
                        id={`commitment-start-input-${c.id}`}
                        value={c.start}
                        onChange={(e) => handleCommitmentChange(c.id, 'start', e.target.value)}
                        placeholder="9am"
                        className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-4 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-sm font-medium transition-all"
                      />
                    </div>

                    {/* End Time Input */}
                    <div>
                      <input
                        type="text"
                        id={`commitment-end-input-${c.id}`}
                        value={c.end}
                        onChange={(e) => handleCommitmentChange(c.id, 'end', e.target.value)}
                        placeholder="12pm"
                        className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-4 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-sm font-medium transition-all"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Commitment Action Row Actions */}
              <div className="flex items-center space-x-3 pt-3">
                <button
                  type="button"
                  id="add-commitment-row-btn"
                  onClick={addCommitmentRow}
                  className="flex items-center justify-center h-8 w-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/35 transition cursor-pointer active:scale-95"
                  title="Add fixed commitment"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  id="remove-commitment-row-btn"
                  onClick={removeLastCommitmentRow}
                  disabled={commitments.length <= 1}
                  className="flex items-center justify-center h-8 w-8 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/25 hover:bg-rose-100 dark:hover:bg-rose-900/30 transition cursor-pointer active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Remove last commitment"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-xs text-slate-400 font-medium">Add/Remove Fixed commitment</span>
              </div>
            </div>
          </section>


          {/* SECTION 3: TARGET EXAM TO WRITE */}
          <section className="space-y-6" id="wizard-section-3">
            <div className="flex items-center space-x-3.5">
              <span className="h-8 w-8 rounded-full bg-[#111827] text-white font-extrabold flex items-center justify-center text-sm shadow-md" id="s3-badge">
                3
              </span>
              <h2 className="text-base sm:text-lg font-black tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                Target Exam To Write
              </h2>
            </div>

            <div className="space-y-3">
              <label className="flex items-center text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-sans" htmlFor="student-exam-goal-input">
                <Target className="h-4 w-4 mr-1.5 text-slate-400 shrink-0" />
                What exam do you plan to crush?
              </label>
              <input
                type="text"
                id="student-exam-goal-input"
                value={examGoal}
                onChange={(e) => handleExamGoalChange(e.target.value)}
                placeholder="e.g. SAT, WAEC, UTME, JAMB, GCE, Calculus III Final"
                className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-4 py-3.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-sm"
              />
            </div>
          </section>


          {/* SECTION 4: LEARNING STYLE PREFERENCES */}
          <section className="space-y-6" id="wizard-section-4">
            <div className="flex items-center space-x-3.5">
              <span className="h-8 w-8 rounded-full bg-[#111827] text-white font-extrabold flex items-center justify-center text-sm shadow-md" id="s4-badge">
                4
              </span>
              <h2 className="text-base sm:text-lg font-black tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                Learning Style Preferences
              </h2>
            </div>

            <div className="space-y-6 pt-1">
              {/* Checkboxes: Visual, Auditory, Kinesthetic */}
              <div className="space-y-3">
                <span className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                  Input Modality Preferences
                </span>
                
                <div className="flex flex-wrap gap-4">
                  {['Visual', 'Auditory', 'Kinesthetic'].map((style) => {
                    const active = learningStyles.includes(style);
                    return (
                      <label 
                        key={style}
                        htmlFor={`cb-style-${style}`}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-2xl border cursor-pointer select-none transition-all duration-150 ${
                          active 
                            ? 'bg-cyan-50/50 dark:bg-cyan-950/10 border-cyan-300 dark:border-cyan-800 text-cyan-800 dark:text-cyan-400' 
                            : 'bg-white dark:bg-[#07090e] border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          id={`cb-style-${style}`}
                          checked={active}
                          onChange={() => toggleLearningStyle(style)}
                          className="rounded border-slate-300 text-cyan-500 focus:ring-cyan-500/20 h-4 w-4 cursor-pointer focus:ring-offset-0"
                        />
                        <span className="text-sm font-semibold">{style}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Checkboxes: Quiet, Group, Background Noise */}
              <div className="space-y-3">
                <span className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                  Preferred Study Environment
                </span>

                <div className="flex flex-wrap gap-4">
                  {['Quiet', 'Group', 'Background Noise'].map((env) => {
                    const active = studyEnvironment.includes(env);
                    return (
                      <label 
                        key={env}
                        htmlFor={`cb-env-${env}`}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-2xl border cursor-pointer select-none transition-all duration-150 ${
                          active 
                            ? 'bg-indigo-50/50 dark:bg-indigo-950/10 border-indigo-300 dark:border-indigo-805 text-indigo-800 dark:text-indigo-400' 
                            : 'bg-white dark:bg-[#07090e] border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          id={`cb-env-${env}`}
                          checked={active}
                          onChange={() => toggleStudyEnv(env)}
                          className="rounded border-slate-300 text-indigo-500 focus:ring-indigo-500/20 h-4 w-4 cursor-pointer focus:ring-offset-0"
                        />
                        <span className="text-sm font-semibold">{env}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>


          {/* SECTION 5: UPCOMING DEADLINES */}
          <section className="space-y-6" id="wizard-section-5">
            <div className="flex items-center space-x-3.5">
              <span className="h-8 w-8 rounded-full bg-[#111827] text-white font-extrabold flex items-center justify-center text-sm shadow-md" id="s5-badge">
                5
              </span>
              <h2 className="text-base sm:text-lg font-black tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                Upcoming Deadlines
              </h2>
            </div>

            <div className="space-y-3">
              <span className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono pr-2 pb-1">
                Major Assignments / Exams
              </span>

              {/* Deadline Table Grid Column Headers */}
              <div className="grid grid-cols-12 gap-4 px-2 text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                <div className="col-span-5">Deadline Description</div>
                <div className="col-span-3">Subject</div>
                <div className="col-span-2">Due Date</div>
                <div className="col-span-2 text-right pr-6">Time</div>
              </div>

              {/* Dynamic Deadline entries */}
              <div className="space-y-3" id="wizard-deadlines-rows-stage">
                {deadlines.map((dl, i) => (
                  <div key={dl.id || i} className="grid grid-cols-12 gap-3 items-center">
                    
                    {/* Deadline Description */}
                    <div className="col-span-5 relative">
                      <input
                        type="text"
                        id={`dl-desc-input-${dl.id}`}
                        value={dl.description}
                        onChange={(e) => handleDeadlineChange(dl.id, 'description', e.target.value)}
                        placeholder="e.g. Calculus Midterm"
                        className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-4 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-sm font-medium transition-all"
                      />
                    </div>

                    {/* Associated Subject selection input */}
                    <div className="col-span-3">
                      <select
                        id={`dl-subject-select-${dl.id}`}
                        value={dl.subject}
                        onChange={(e) => handleDeadlineChange(dl.id, 'subject', e.target.value)}
                        className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-3 py-2.5 rounded-2xl text-slate-850 dark:text-slate-150 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-sm font-medium cursor-pointer transition-all"
                      >
                        {formSubjects.map((sub) => (
                          <option key={sub.id} value={sub.name}>
                            {sub.name}
                          </option>
                        ))}
                        <option value="General">General</option>
                      </select>
                    </div>

                    {/* Deadline date picker/text */}
                    <div className="col-span-2">
                      <input
                        type="text"
                        id={`dl-date-input-${dl.id}`}
                        value={dl.dueDate}
                        onChange={(e) => handleDeadlineChange(dl.id, 'dueDate', e.target.value)}
                        placeholder="Oct 15"
                        className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-4 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-xs font-semibold text-center transition-all"
                      />
                    </div>

                    {/* Deadline completion timestamp */}
                    <div className="col-span-2 flex items-center space-x-1.5 justify-end">
                      <input
                        type="text"
                        id={`dl-time-input-${dl.id}`}
                        value={dl.time}
                        onChange={(e) => handleDeadlineChange(dl.id, 'time', e.target.value)}
                        placeholder="11:59pm"
                        className="w-full max-w-[80px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-3 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-xs text-center font-medium transition-all"
                      />

                      {/* Explicit row deletion */}
                      <button
                        type="button"
                        id={`delete-dl-row-btn-${dl.id}`}
                        onClick={() => removeDeadlineRow(dl.id)}
                        disabled={deadlines.length <= 1}
                        className="p-2 border border-slate-100 dark:border-slate-805 bg-slate-50 hover:bg-rose-50 text-slate-450 hover:text-rose-500 dark:bg-[#0a0f1d] dark:hover:bg-rose-950/25 rounded-xl transition cursor-pointer disabled:opacity-30"
                        title="Delete Deadline"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                  </div>
                ))}
              </div>

              {/* Deadline Table Row actions */}
              <div className="pt-3">
                <button
                  type="button"
                  id="add-custom-deadline-row-btn"
                  onClick={addDeadlineRow}
                  className="inline-flex items-center space-x-2 py-2 px-4 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-900 active:scale-95 transition cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-slate-400" />
                  <span>Add Custom Deadline</span>
                </button>
              </div>

            </div>
          </section>

        </form>

        {/* Footer info box card */}
        <div className="flex flex-col sm:flex-row items-center justify-between bg-[#FCFCF9] dark:bg-[#080b10] border border-[#E3E2DC] dark:border-slate-800/60 p-5 rounded-[1.8rem] text-xs space-y-3 sm:space-y-0 text-left" id="wizard-form-footer">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Sparkles className="h-4.5 w-4.5 animate-pulse" />
            </div>
            <div>
              <strong className="font-bold text-slate-900 dark:text-white block">Automatic Continuous Cloud Sync</strong>
              <span className="text-slate-405 dark:text-slate-400">Your preferences, styles, and schedules sync automatically while you write.</span>
            </div>
          </div>
          <button
            type="button"
            id="wizard-form-complete-btn"
            onClick={() => onSelectTab('subjects')}
            className="w-full sm:w-auto bg-[#111827] hover:bg-[#1E293B] dark:bg-[#E2E8F0] dark:hover:bg-white text-white dark:text-[#111827] font-bold py-2.5 px-6 rounded-xl transition cursor-pointer text-center text-sm shadow-md"
          >
            Go to Syllabus & Subjects
          </button>
        </div>

      </div>

    </div>
  );
}
