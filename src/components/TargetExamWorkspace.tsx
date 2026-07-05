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

  // 1b. Support for Multiple Exam Profiles
  const [examProfiles, setExamProfiles] = useState(() => {
    if (user.examProfiles && user.examProfiles.length > 0) {
      return user.examProfiles;
    }
    return [
      {
        id: 'default-exam',
        examGoal: user.examGoal || 'Engineering track',
        academicLevel: user.educationLevel || 'University',
        commitments: user.fixedCommitments || [
          { id: 'fc-1', label: 'Lectures', day: 'Mon-Fri', start: '9am', end: '12pm' },
          { id: 'fc-2', label: 'Part-Time Job', day: 'Tue/Thu', start: '2pm', end: '6pm' }
        ],
        learningStyles: user.learningStyles || ['Visual'],
        studyEnvironment: user.studyEnvironment || ['Quiet'],
        deadlines: user.upcomingDeadlines || [
          { id: 'dl-1', description: 'Calculus Midterm', subject: 'Calculus III', dueDate: 'Oct 15', time: '11:59pm' },
          { id: 'dl-2', description: 'Assignment/Exam', subject: 'Data Structures', dueDate: 'Nov 02', time: '11:59pm' }
        ]
      }
    ];
  });

  const [activeProfileId, setActiveProfileId] = useState(() => {
    return user.currentExamProfileId || (user.examProfiles && user.examProfiles[0]?.id) || 'default-exam';
  });

  const activeProfile = examProfiles.find(p => p.id === activeProfileId) || examProfiles[0] || {
    id: 'default-exam',
    examGoal: user.examGoal || 'Engineering track',
    academicLevel: user.educationLevel || 'University',
    commitments: [],
    learningStyles: ['Visual'],
    studyEnvironment: ['Quiet'],
    deadlines: []
  };

  const [academicLevel, setAcademicLevel] = useState(activeProfile.academicLevel || 'University');
  const [examGoal, setExamGoal] = useState(activeProfile.examGoal || '');
  const [commitments, setCommitments] = useState(activeProfile.commitments || []);
  const [learningStyles, setLearningStyles] = useState(activeProfile.learningStyles || ['Visual']);
  const [studyEnvironment, setStudyEnvironment] = useState(activeProfile.studyEnvironment || ['Quiet']);
  const [deadlines, setDeadlines] = useState(activeProfile.deadlines || []);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);

  const validateStep = (stepIndex: number): boolean => {
    setValidationError(null);
    if (stepIndex === 1) {
      return true;
    }
    if (stepIndex === 2) {
      for (const c of commitments) {
        if (!c.label || !c.label.trim()) {
          setValidationError("Commitment label cannot be empty.");
          return false;
        }
        if (!c.start || !c.start.trim()) {
          setValidationError(`Start time for commitment '${c.label}' cannot be empty.`);
          return false;
        }
        if (!c.end || !c.end.trim()) {
          setValidationError(`End time for commitment '${c.label}' cannot be empty.`);
          return false;
        }
      }
    }
    if (stepIndex === 3) {
      if (!examGoal || !examGoal.trim()) {
        setValidationError("Academic target / Exam goal cannot be empty. Please enter your study focus.");
        return false;
      }
    }
    if (stepIndex === 4) {
      if (learningStyles.length === 0) {
        setValidationError("At least one learning style preference must be selected.");
        return false;
      }
      if (studyEnvironment.length === 0) {
        setValidationError("At least one preferred study environment must be selected.");
        return false;
      }
    }
    if (stepIndex === 5) {
      for (const dl of deadlines) {
        if (!dl.description || !dl.description.trim()) {
          setValidationError("Deadline description cannot be empty.");
          return false;
        }
        if (!dl.dueDate || !dl.dueDate.trim()) {
          setValidationError(`Due date for deadline '${dl.description}' cannot be empty.`);
          return false;
        }
        if (!dl.time || !dl.time.trim()) {
          setValidationError(`Time for deadline '${dl.description}' cannot be empty.`);
          return false;
        }
      }
    }
    return true;
  };

  const validateForm = (): boolean => {
    if (!examGoal || !examGoal.trim()) {
      setValidationError("Academic target / Exam goal cannot be empty. Please enter your study focus.");
      return false;
    }
    for (const c of commitments) {
      if (!c.label || !c.label.trim()) {
        setValidationError("Commitment label cannot be empty.");
        return false;
      }
      if (!c.start || !c.start.trim()) {
        setValidationError(`Start time for commitment '${c.label}' cannot be empty.`);
        return false;
      }
      if (!c.end || !c.end.trim()) {
        setValidationError(`End time for commitment '${c.label}' cannot be empty.`);
        return false;
      }
    }
    if (learningStyles.length === 0) {
      setValidationError("At least one learning style preference must be selected.");
      return false;
    }
    if (studyEnvironment.length === 0) {
      setValidationError("At least one preferred study environment must be selected.");
      return false;
    }
    for (const dl of deadlines) {
      if (!dl.description || !dl.description.trim()) {
        setValidationError("Deadline description cannot be empty.");
        return false;
      }
      if (!dl.dueDate || !dl.dueDate.trim()) {
        setValidationError(`Due date for deadline '${dl.description}' cannot be empty.`);
        return false;
      }
      if (!dl.time || !dl.time.trim()) {
        setValidationError(`Time for deadline '${dl.description}' cannot be empty.`);
        return false;
      }
    }
    setValidationError(null);
    return true;
  };

  // 3. Subjects to Cover Local State
  const [formSubjects, setFormSubjects] = useState<Subject[]>([]);

  // Auto-saved confirmation flash indicator
  const [isSaving, setIsSaving] = useState(false);
  const [saveStamp, setSaveStamp] = useState<string>('All changes synced');

  // Synchronize component states when props change
  useEffect(() => {
    setStudentName(user.firstName || '');
    setEmail(user.email || '');
    if (user.examProfiles && user.examProfiles.length > 0) {
      if (JSON.stringify(user.examProfiles) !== JSON.stringify(examProfiles)) {
        setExamProfiles(user.examProfiles);
      }
      if (user.currentExamProfileId && user.currentExamProfileId !== activeProfileId) {
        setActiveProfileId(user.currentExamProfileId);
      }
    }
  }, [user]);

  // Synchronize deep local states when the active exam profile shifts
  useEffect(() => {
    const profile = examProfiles.find(p => p.id === activeProfileId) || examProfiles[0];
    if (profile) {
      setExamGoal(profile.examGoal || '');
      if (profile.academicLevel) setAcademicLevel(profile.academicLevel);
      if (profile.commitments) setCommitments(profile.commitments);
      if (profile.learningStyles) setLearningStyles(profile.learningStyles);
      if (profile.studyEnvironment) setStudyEnvironment(profile.studyEnvironment);
      if (profile.deadlines) setDeadlines(profile.deadlines);
      setValidationError(null);
    }
  }, [activeProfileId, examProfiles]);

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

  // Save changes specifically targeted to the currently active exam configuration model
  const updateActiveProfile = (updatedFields: Partial<typeof examProfiles[0]>) => {
    const nextProfiles = examProfiles.map(p => {
      if (p.id === activeProfileId) {
        return { ...p, ...updatedFields };
      }
      return p;
    });
    setExamProfiles(nextProfiles);

    const active = nextProfiles.find(p => p.id === activeProfileId) || nextProfiles[0];

    triggerAutoSave({
      examProfiles: nextProfiles,
      currentExamProfileId: activeProfileId,
      examGoal: active.examGoal,
      educationLevel: active.academicLevel as any,
      fixedCommitments: active.commitments,
      learningStyles: active.learningStyles,
      studyEnvironment: active.studyEnvironment,
      upcomingDeadlines: active.deadlines
    }, formSubjects);
  };

  // Handle updates to profile text controls
  const handleProfileChange = (field: string, val: string) => {
    if (field === 'name') {
      setStudentName(val);
      triggerAutoSave({ firstName: val }, formSubjects);
    } else if (field === 'email') {
      setEmail(val);
      triggerAutoSave({ email: val }, formSubjects);
    } else if (field === 'level') {
      setAcademicLevel(val as any);
      updateActiveProfile({ academicLevel: val as any });
    }
    setValidationError(null);
  };

  // Handler for target exam input changes
  const handleExamGoalChange = (val: string) => {
    setExamGoal(val);
    updateActiveProfile({ examGoal: val });
    setValidationError(null);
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
    updateActiveProfile({ commitments: updated });
    setValidationError(null);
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
    updateActiveProfile({ commitments: updated });
    onAwardXp(0, 'Scheduled a new weekly commitment!');
  };

  const removeLastCommitmentRow = () => {
    if (commitments.length <= 1) return;
    const updated = commitments.slice(0, -1);
    setCommitments(updated);
    updateActiveProfile({ commitments: updated });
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
    onAwardXp(0, 'Configured a new exam study syllabus core!');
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
      if (learningStyles.length <= 1) {
        // Enforce that at least one selection is required (not optional)
        return;
      }
      updated = learningStyles.filter(s => s !== style);
    } else {
      updated = [...learningStyles, style];
    }
    setLearningStyles(updated);
    updateActiveProfile({ learningStyles: updated });
    setValidationError(null);
  };

  const toggleStudyEnv = (env: string) => {
    let updated: string[];
    if (studyEnvironment.includes(env)) {
      if (studyEnvironment.length <= 1) {
        // Enforce that at least one selection is required (not optional)
        return;
      }
      updated = studyEnvironment.filter(e => e !== env);
    } else {
      updated = [...studyEnvironment, env];
    }
    setStudyEnvironment(updated);
    updateActiveProfile({ studyEnvironment: updated });
    setValidationError(null);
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
    updateActiveProfile({ deadlines: updated });
    setValidationError(null);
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
    updateActiveProfile({ deadlines: updated });
    onAwardXp(0, 'Added academic tracker milestone target deadline!');
  };

  const removeDeadlineRow = (id: string) => {
    if (deadlines.length <= 1) return;
    const updated = deadlines.filter(dl => dl.id !== id);
    setDeadlines(updated);
    updateActiveProfile({ deadlines: updated });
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

      {/* Dynamic Exam Tracks Swapper and Floating Add Button */}
      <div className="relative">
        {limitError && (
          <div className="mb-4 p-3.5 rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 text-indigo-800 dark:text-indigo-300 text-xs font-semibold font-sans flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
            <span className="flex items-center">
              <span className="mr-2 text-sm">⚠️</span>
              {limitError}
            </span>
            <button
              type="button"
              onClick={() => setLimitError(null)}
              className="ml-3 font-extrabold text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-200 px-2 cursor-pointer transition-all hover:scale-110"
            >
              ✕
            </button>
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          {/* Exam tabs swapper */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mr-1.5 font-sans">
              Active Study Tracks:
            </span>
            {examProfiles.map((p) => {
              const isCurrent = p.id === activeProfileId;
              return (
                <div key={p.id} className="relative group flex items-center">
                  <button
                    type="button"
                    onClick={() => setActiveProfileId(p.id)}
                    className={`px-4 py-2 text-xs font-bold font-sans rounded-2xl transition-all duration-150 cursor-pointer ${
                      isCurrent
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10'
                        : 'bg-slate-100 hover:bg-slate-200/80 dark:bg-[#0c1017] dark:hover:bg-slate-900 text-slate-650 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800/50'
                    }`}
                  >
                    {p.examGoal || 'Untitled Goal'}
                  </button>
                  {examProfiles.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteConfirmId(p.id);
                      }}
                      className="absolute -top-2 -right-2 h-5 w-5 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center text-xs font-black cursor-pointer shadow-md transition-all duration-150 hover:scale-110 z-10"
                      title="Remove this exam tracker"
                    >
                      ×
                    </button>
                  )}
                  {/* Sleek inline custom speech-bubble confirmation popup */}
                  {deleteConfirmId === p.id && (
                    <div className="absolute left-1/2 -translate-x-1/2 -top-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl flex flex-col items-center justify-center space-y-1.5 z-40 shadow-xl min-w-[155px] animate-in fade-in zoom-in-95 duration-150">
                      <span className="text-[10px] font-extrabold font-sans text-slate-705 dark:text-slate-300 text-center leading-tight">
                        Delete this track?
                      </span>
                      <div className="flex items-center space-x-2 w-full justify-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const remaining = examProfiles.filter(item => item.id !== p.id);
                            setExamProfiles(remaining);
                            const nextActive = remaining[0]?.id || 'default-exam';
                            setActiveProfileId(nextActive);
                            
                            const active = remaining[0] || {
                              id: 'default-exam',
                              examGoal: 'Engineering track',
                              academicLevel: 'University',
                              commitments: [],
                              learningStyles: ['Visual'],
                              studyEnvironment: ['Quiet'],
                              deadlines: []
                            };
                            
                            triggerAutoSave({
                              examProfiles: remaining,
                              currentExamProfileId: nextActive,
                              examGoal: active.examGoal,
                              educationLevel: active.academicLevel as any,
                              fixedCommitments: active.commitments,
                              learningStyles: active.learningStyles,
                              studyEnvironment: active.studyEnvironment,
                              upcomingDeadlines: active.deadlines
                            }, formSubjects);
                            
                            setDeleteConfirmId(null);
                          }}
                          className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmId(null);
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                      {/* Small arrow bubble pointer pointing down to the delete button */}
                      <div className="w-2 h-2 bg-white dark:bg-slate-900 border-r border-b border-slate-200 dark:border-slate-800 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Plus Button to create another exam track profile */}
          <button
            type="button"
            id="add-new-exam-form-floating-btn"
            onClick={() => {
              if (examProfiles.length >= 6) {
                setLimitError("Maximum of 6 active study tracks reached (1 initial + 5 additional). Please delete a track if you need to add a new one!");
                return;
              }
              setLimitError(null);

              const newId = `exam-${Date.now()}`;
              const newProfile = {
                id: newId,
                examGoal: 'New Exam Goal',
                academicLevel: 'University' as any,
                commitments: [
                  { id: `fc-1-${newId}`, label: 'Lectures', day: 'Mon-Fri', start: '9am', end: '12pm' },
                  { id: `fc-2-${newId}`, label: 'Part-Time Job', day: 'Tue/Thu', start: '2pm', end: '6pm' }
                ],
                learningStyles: ['Visual'],
                studyEnvironment: ['Quiet'],
                deadlines: [
                  { id: `dl-1-${newId}`, description: 'Preparation Target', subject: 'Custom Subject', dueDate: 'Oct 15', time: '11:59pm' }
                ]
              };

              const nextProfiles = [...examProfiles, newProfile];
              setExamProfiles(nextProfiles);
              setActiveProfileId(newId);

              // Set local states immediately
              setExamGoal(newProfile.examGoal);
              setAcademicLevel(newProfile.academicLevel);
              setCommitments(newProfile.commitments);
              setLearningStyles(newProfile.learningStyles);
              setStudyEnvironment(newProfile.studyEnvironment);
              setDeadlines(newProfile.deadlines);

              triggerAutoSave({
                examProfiles: nextProfiles,
                currentExamProfileId: newId,
                examGoal: newProfile.examGoal,
                educationLevel: newProfile.academicLevel,
                fixedCommitments: newProfile.commitments,
                learningStyles: newProfile.learningStyles,
                studyEnvironment: newProfile.studyEnvironment,
                upcomingDeadlines: newProfile.deadlines
              }, formSubjects);

              onAwardXp(0, 'Created a brand new target exam preparation track folder!');
            }}
            className="sm:self-center self-start bg-indigo-50 hover:bg-indigo-100/90 dark:bg-indigo-950/20 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 border border-indigo-100/80 dark:border-indigo-900/60 px-3.5 py-1.5 rounded-full shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer active:scale-95 flex items-center justify-center space-x-1.5 z-20 text-xs font-sans font-extrabold tracking-tight select-none shrink-0"
            title="Add another study track"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span className="text-[11px] font-sans font-extrabold tracking-tight select-none">
              Add Study Track
            </span>
          </button>
        </div>

        {/* Main Single Card Box target selector */}
        <div 
          id="personal-academic-form-master-box" 
          className="bg-white dark:bg-[#0c1017] border border-[#EBEAE4] dark:border-slate-800/90 rounded-[2rem] p-5 sm:p-8 shadow-2xl shadow-amber-950/5 space-y-6 relative overflow-hidden text-left"
        >
        <div className="absolute top-0 right-0 h-40 w-40 bg-radial from-amber-500/5 dark:from-indigo-505/10 to-transparent pointer-events-none rounded-full" />
        
        {validationError && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-800 dark:text-rose-300 text-xs font-semibold font-sans flex items-center justify-between shadow-xs animate-in fade-in slide-in-from-top-2 duration-200">
            <span className="flex items-center">
              <span className="text-base mr-2">❌</span>
              <span><strong>Form Validation Failed:</strong> {validationError} All fields are necessary and none of them is optional.</span>
            </span>
            <button
              type="button"
              onClick={() => setValidationError(null)}
              className="ml-3 font-extrabold text-rose-500 hover:text-rose-700 dark:hover:text-rose-200 px-2 cursor-pointer transition-all"
            >
              ✕
            </button>
          </div>
        )}

        {/* Dynamic Stepper Progress Header */}
        <div className="flex items-center justify-between max-w-xl mx-auto pb-4 border-b border-slate-100 dark:border-slate-800/50 mb-2" id="wizard-stepper">
          {[1, 2, 3, 4, 5].map((step) => {
            const isCompleted = step < currentStep;
            const isActive = step === currentStep;
            return (
              <div key={step} className="flex items-center flex-1 last:flex-none">
                <button
                  type="button"
                  onClick={() => {
                    // Allow navigating to previously validated steps or any step for flexible editing
                    if (step < currentStep || validateStep(currentStep)) {
                      setCurrentStep(step);
                    }
                  }}
                  className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/20'
                      : isCompleted
                      ? 'bg-cyan-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                  title={`Step ${step}`}
                >
                  {isCompleted ? <Check className="h-4 w-4 stroke-[3]" /> : step}
                </button>
                {step < 5 && (
                  <div className={`flex-1 h-0.5 mx-2 md:mx-4 rounded transition-all duration-350 ${isCompleted ? 'bg-cyan-500' : 'bg-slate-200 dark:bg-slate-800'}`} />
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-6" id="personalization-academic-input-form">
          <AnimatePresence mode="wait">
            {/* STEP 1: ACADEMIC LEVEL */}
            {currentStep === 1 && (
              <motion.section
                key="step1"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
                id="wizard-section-1"
              >
                <div className="flex items-center space-x-3.5">
                  <span className="h-7 w-7 rounded-full bg-[#111827] text-white font-extrabold flex items-center justify-center text-xs shadow-md" id="s1-badge">
                    1
                  </span>
                  <h2 className="text-sm sm:text-base font-black tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                    Academic Level
                  </h2>
                </div>

                <div className="max-w-md pt-1">
                  <div className="space-y-2">
                    <label className="flex items-center text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-sans" htmlFor="student-academic-level-select">
                      <GraduationCap className="h-4 w-4 mr-1.5 text-slate-400 shrink-0" />
                      Select Academic Level <span className="text-red-500 ml-1 text-sm font-bold">*</span>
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
              </motion.section>
            )}

            {/* STEP 2: FIXED COMMITMENTS (Weekly) */}
            {currentStep === 2 && (
              <motion.section
                key="step2"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
                id="wizard-section-2"
              >
                <div className="flex items-center space-x-3.5">
                  <span className="h-7 w-7 rounded-full bg-[#111827] text-white font-extrabold flex items-center justify-center text-xs shadow-md" id="s2-badge">
                    2
                  </span>
                  <h2 className="text-sm sm:text-base font-black tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                    Fixed Commitments (Weekly) <span className="text-red-500 ml-1 text-sm font-bold">*</span>
                  </h2>
                </div>

                <div className="space-y-3">
                  {/* Commitment Column Headers */}
                  <div className="hidden md:grid grid-cols-4 gap-4 px-2 text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                    <div>Commitment</div>
                    <div>Day</div>
                    <div>Start</div>
                    <div>End</div>
                  </div>

                  {/* Dynamic Commitments rows */}
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 scrollbar-none" id="wizard-commitments-rows-stage">
                    {commitments.map((c, i) => (
                      <div key={c.id || i} className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 items-center bg-slate-50/20 dark:bg-slate-900/10 md:bg-transparent p-3.5 md:p-0 rounded-2xl border border-slate-100 dark:border-slate-800/80 md:border-0">
                        {/* Commitment Label Field */}
                        <div className="relative col-span-2 md:col-span-1">
                          <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Commitment</label>
                          <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400 mt-5 md:mt-0">
                            {c.label.toLowerCase().includes('lectures') || c.label.toLowerCase().includes('class') ? (
                              <Layers className="h-4 w-4 shrink-0" />
                            ) : (
                              <Briefcase className="h-4 w-4 shrink-0" />
                            )}
                          </div>
                          <input
                            type="text"
                            required
                            id={`commitment-label-input-${c.id}`}
                            value={c.label}
                            onChange={(e) => handleCommitmentChange(c.id, 'label', e.target.value)}
                            placeholder="Commitment"
                            className={`w-full border bg-white dark:bg-[#07090e] pl-10 pr-3.5 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 text-sm font-medium transition-all ${
                              !c.label || !c.label.trim()
                                ? 'border-red-300 dark:border-red-900/60 focus:ring-red-500/20 focus:border-red-500'
                                : 'border-slate-200 dark:border-slate-800 focus:ring-cyan-500/20 focus:border-cyan-500'
                            }`}
                          />
                        </div>

                        {/* Day Select Field */}
                        <div className="col-span-2 md:col-span-1">
                          <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Day</label>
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
                        <div className="col-span-1">
                          <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Start</label>
                          <input
                            type="text"
                            required
                            id={`commitment-start-input-${c.id}`}
                            value={c.start}
                            onChange={(e) => handleCommitmentChange(c.id, 'start', e.target.value)}
                            placeholder="9am"
                            className={`w-full border bg-white dark:bg-[#07090e] px-4 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 text-sm font-medium transition-all ${
                              !c.start || !c.start.trim()
                                ? 'border-red-300 dark:border-red-900/60 focus:ring-red-500/20 focus:border-red-500'
                                : 'border-slate-200 dark:border-slate-800 focus:ring-cyan-500/20 focus:border-cyan-500'
                            }`}
                          />
                        </div>

                        {/* End Time Input */}
                        <div className="col-span-1">
                          <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">End</label>
                          <input
                            type="text"
                            required
                            id={`commitment-end-input-${c.id}`}
                            value={c.end}
                            onChange={(e) => handleCommitmentChange(c.id, 'end', e.target.value)}
                            placeholder="12pm"
                            className={`w-full border bg-white dark:bg-[#07090e] px-4 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 text-sm font-medium transition-all ${
                              !c.end || !c.end.trim()
                                ? 'border-red-300 dark:border-red-900/60 focus:ring-red-500/20 focus:border-red-500'
                                : 'border-slate-200 dark:border-slate-800 focus:ring-cyan-500/20 focus:border-cyan-500'
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Commitment Action Row Actions */}
                  <div className="flex items-center space-x-3 pt-1">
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
              </motion.section>
            )}

            {/* STEP 3: TARGET EXAM TO WRITE */}
            {currentStep === 3 && (
              <motion.section
                key="step3"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
                id="wizard-section-3"
              >
                <div className="flex items-center space-x-3.5">
                  <span className="h-7 w-7 rounded-full bg-[#111827] text-white font-extrabold flex items-center justify-center text-xs shadow-md" id="s3-badge">
                    3
                  </span>
                  <h2 className="text-sm sm:text-base font-black tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                    Target Exam To Write <span className="text-red-500 ml-1 text-sm font-bold">*</span>
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="flex items-center text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-sans" htmlFor="student-exam-goal-input">
                      <Target className="h-4 w-4 mr-1.5 text-slate-400 shrink-0" />
                      What exam do you plan to crush? <span className="text-red-500 ml-1 text-sm font-bold">*</span>
                      {(!examGoal || !examGoal.trim()) && (
                        <span className="text-red-500 ml-2 font-mono text-[10px] uppercase font-bold tracking-normal">(Cannot be empty)</span>
                      )}
                    </label>
                    <input
                      type="text"
                      required
                      id="student-exam-goal-input"
                      value={examGoal}
                      onChange={(e) => handleExamGoalChange(e.target.value)}
                      placeholder="e.g. SAT, WAEC, UTME, JAMB, GCE, Calculus III Final"
                      className={`w-full border bg-white dark:bg-[#07090e] px-4 py-3 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-all font-medium text-sm ${
                        !examGoal || !examGoal.trim()
                          ? 'border-red-300 dark:border-red-900/60 focus:ring-red-500/20 focus:border-red-500'
                          : 'border-slate-200 dark:border-slate-800 focus:ring-indigo-500/20 focus:border-indigo-500'
                      }`}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-sans" htmlFor="student-exam-date-input">
                      <Calendar className="h-4 w-4 mr-1.5 text-slate-400 shrink-0" />
                      Exam Target Date <span className="text-red-500 ml-1 text-sm font-bold">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      id="student-exam-date-input"
                      value={user.examTargetDate || '2026-07-20'}
                      onChange={(e) => {
                        triggerAutoSave({ examTargetDate: e.target.value }, formSubjects);
                      }}
                      className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#07090e] px-4 py-3 rounded-2xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-sm cursor-pointer"
                    />
                  </div>
                </div>
              </motion.section>
            )}

            {/* STEP 4: LEARNING STYLE PREFERENCES */}
            {currentStep === 4 && (
              <motion.section
                key="step4"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
                id="wizard-section-4"
              >
                <div className="flex items-center space-x-3.5">
                  <span className="h-7 w-7 rounded-full bg-[#111827] text-white font-extrabold flex items-center justify-center text-xs shadow-md" id="s4-badge">
                    4
                  </span>
                  <h2 className="text-sm sm:text-base font-black tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                    Learning Style Preferences <span className="text-red-500 ml-1 text-sm font-bold">*</span>
                  </h2>
                </div>

                <div className="space-y-4 pt-1">
                  {/* Checkboxes: Visual, Auditory, Kinesthetic */}
                  <div className="space-y-2">
                    <span className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                      Input Modality Preferences
                    </span>
                    <div className="flex flex-wrap gap-3">
                      {['Visual', 'Auditory', 'Kinesthetic'].map((style) => {
                        const active = learningStyles.includes(style);
                        return (
                          <label 
                            key={style}
                            htmlFor={`cb-style-${style}`}
                            className={`flex items-center space-x-2.5 px-3.5 py-2 rounded-2xl border cursor-pointer select-none transition-all duration-150 ${
                              active 
                                ? 'bg-cyan-50/50 dark:bg-cyan-950/10 border-cyan-300 dark:border-cyan-800 text-cyan-800 dark:text-cyan-400 shadow-xs' 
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
                            <span className="text-xs sm:text-sm font-semibold">{style}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Checkboxes: Quiet, Group, Background Noise */}
                  <div className="space-y-2">
                    <span className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                      Preferred Study Environment
                    </span>
                    <div className="flex flex-wrap gap-3">
                      {['Quiet', 'Group', 'Background Noise'].map((env) => {
                        const active = studyEnvironment.includes(env);
                        return (
                          <label 
                            key={env}
                            htmlFor={`cb-env-${env}`}
                            className={`flex items-center space-x-2.5 px-3.5 py-2 rounded-2xl border cursor-pointer select-none transition-all duration-150 ${
                              active 
                                ? 'bg-indigo-50/50 dark:bg-indigo-950/10 border-indigo-300 dark:border-indigo-805 text-indigo-800 dark:text-indigo-400 shadow-xs' 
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
                            <span className="text-xs sm:text-sm font-semibold">{env}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.section>
            )}

            {/* STEP 5: UPCOMING DEADLINES */}
            {currentStep === 5 && (
              <motion.section
                key="step5"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
                id="wizard-section-5"
              >
                <div className="flex items-center space-x-3.5">
                  <span className="h-7 w-7 rounded-full bg-[#111827] text-white font-extrabold flex items-center justify-center text-xs shadow-md" id="s5-badge">
                    5
                  </span>
                  <h2 className="text-sm sm:text-base font-black tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                    Upcoming Deadlines <span className="text-red-500 ml-1 text-sm font-bold">*</span>
                  </h2>
                </div>

                <div className="space-y-3">
                  <span className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono pr-2 pb-1">
                    Major Assignments / Exams
                  </span>

                  {/* Deadline Table Grid Column Headers */}
                  <div className="hidden md:grid grid-cols-12 gap-4 px-2 text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                    <div className="col-span-5">Deadline Description</div>
                    <div className="col-span-3">Subject</div>
                    <div className="col-span-2">Due Date</div>
                    <div className="col-span-2 text-right pr-6">Time</div>
                  </div>

                  {/* Dynamic Deadline entries */}
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 scrollbar-none" id="wizard-deadlines-rows-stage">
                    {deadlines.map((dl, i) => (
                      <div key={dl.id || i} className="flex flex-col md:grid md:grid-cols-12 gap-3 p-4 md:p-0 rounded-2xl border border-slate-100 dark:border-slate-800/80 md:border-0 bg-slate-50/20 dark:bg-slate-900/10 md:bg-transparent items-stretch md:items-center animate-in fade-in duration-250">
                        {/* Deadline Description */}
                        <div className="col-span-5 relative">
                          <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description</label>
                          <input
                            type="text"
                            required
                            id={`dl-desc-input-${dl.id}`}
                            value={dl.description}
                            onChange={(e) => handleDeadlineChange(dl.id, 'description', e.target.value)}
                            placeholder="e.g. Calculus Midterm"
                            className={`w-full border bg-white dark:bg-[#07090e] px-4 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 text-sm font-medium transition-all ${
                              !dl.description || !dl.description.trim()
                                ? 'border-red-300 dark:border-red-900/60 focus:ring-red-500/20 focus:border-red-500'
                                : 'border-slate-200 dark:border-slate-800 focus:ring-cyan-500/20 focus:border-cyan-500'
                            }`}
                          />
                        </div>

                        {/* Associated Subject selection input */}
                        <div className="col-span-3">
                          <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Subject</label>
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
                          <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Due Date</label>
                          <input
                            type="text"
                            required
                            id={`dl-date-input-${dl.id}`}
                            value={dl.dueDate}
                            onChange={(e) => handleDeadlineChange(dl.id, 'dueDate', e.target.value)}
                            placeholder="Oct 15"
                            className={`w-full border bg-white dark:bg-[#07090e] px-4 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 text-xs font-semibold text-center transition-all ${
                              !dl.dueDate || !dl.dueDate.trim()
                                ? 'border-red-300 dark:border-red-900/60 focus:ring-red-500/20 focus:border-red-500'
                                : 'border-slate-200 dark:border-slate-800 focus:ring-cyan-500/20 focus:border-cyan-500'
                            }`}
                          />
                        </div>

                        {/* Deadline completion timestamp */}
                        <div className="col-span-2 flex items-end md:items-center space-x-1.5 justify-between md:justify-end">
                          <div className="flex-1 md:flex-none">
                            <label className="block md:hidden text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 text-left">Time</label>
                            <input
                              type="text"
                              required
                              id={`dl-time-input-${dl.id}`}
                              value={dl.time}
                              onChange={(e) => handleDeadlineChange(dl.id, 'time', e.target.value)}
                              placeholder="11:59pm"
                              className={`w-full max-w-none md:max-w-[80px] border bg-white dark:bg-[#07090e] px-3 py-2.5 rounded-2xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 text-xs text-center font-medium transition-all ${
                                !dl.time || !dl.time.trim()
                                  ? 'border-red-300 dark:border-red-900/60 focus:ring-red-500/20 focus:border-red-500'
                                  : 'border-slate-200 dark:border-slate-800 focus:ring-cyan-500/20 focus:border-cyan-500'
                              }`}
                            />
                          </div>

                          {/* Explicit row deletion */}
                          <div className="flex flex-col items-end justify-end">
                            <label className="block md:hidden text-[10px] font-bold text-transparent uppercase tracking-wider mb-1">Delete</label>
                            <button
                              type="button"
                              id={`delete-dl-row-btn-${dl.id}`}
                              onClick={() => removeDeadlineRow(dl.id)}
                              disabled={deadlines.length <= 1}
                              className="p-2.5 md:p-2 border border-slate-100 dark:border-slate-805 bg-slate-50 hover:bg-rose-50 text-slate-450 hover:text-rose-500 dark:bg-[#0a0f1d] dark:hover:bg-rose-950/25 rounded-xl transition cursor-pointer disabled:opacity-30"
                              title="Delete Deadline"
                            >
                              <Minus className="h-4 w-4 md:h-3.5 md:w-3.5" />
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>

                  {/* Deadline Table Row actions */}
                  <div className="pt-1">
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
              </motion.section>
            )}
          </AnimatePresence>
        </form>

        {/* Dynamic Footer Navigation Info box */}
        <div className="flex items-center justify-between bg-[#FCFCF9] dark:bg-[#080b10] border border-[#E3E2DC] dark:border-slate-800/60 p-4 rounded-3xl text-xs" id="wizard-form-footer">
          <div>
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(prev => prev - 1)}
                className="flex items-center space-x-1.5 py-2 px-4 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer active:scale-95"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <div className="flex items-center space-x-2 pl-2 text-slate-500 dark:text-slate-400">
                <Sparkles className="h-4 w-4 text-indigo-500 animate-pulse shrink-0" />
                <div>
                  <strong className="font-semibold block sm:inline text-slate-700 dark:text-slate-300">Continuous Sync:</strong>
                  <span className="ml-1 text-[10.5px] text-slate-400 hidden sm:inline">Preferences sync in real-time.</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {currentStep < 5 ? (
              <button
                type="button"
                onClick={() => {
                  if (validateStep(currentStep)) {
                    setCurrentStep(prev => prev + 1);
                  }
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-5 rounded-xl transition cursor-pointer text-xs shadow-md active:scale-95"
              >
                Next Step
              </button>
            ) : (
              <button
                type="button"
                id="wizard-form-complete-btn"
                onClick={() => {
                  if (validateForm()) {
                    onSelectTab('subjects');
                  } else {
                    const element = document.getElementById('personal-academic-form-master-box');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }
                }}
                className="bg-[#111827] hover:bg-[#1E293B] dark:bg-[#E2E8F0] dark:hover:bg-white text-white dark:text-[#111827] font-bold py-2 px-5 rounded-xl transition cursor-pointer text-xs shadow-md active:scale-95"
              >
                Go to Syllabus & Subjects
              </button>
            )}
          </div>
        </div>

      </div>

    </div>

    </div>
  );
}
