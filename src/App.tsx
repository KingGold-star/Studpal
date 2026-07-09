import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  UserProfile,
  EducationLevel,
  Subject,
  Topic,
  StudyPlanItem,
  Badge,
  NotificationItem,
  ActivityLog,
} from './types';
import { DEFAULT_BADGES } from './data/mockAcademicData';
import { subscribeToAuthChanges, logoutUser, getCurrentUser } from './services/auth';
import { getUserRole, getUserData, saveUserData, processReferralAttribution, recordReferralClick, processPaymentEvent } from './services/firestore';
import { analyticsService } from './services/analytics';

// Component Imports
import Dashboard from './components/Dashboard';
import Subjects from './components/Subjects';
import AICurriculum from './components/AICurriculum';
import AIStudyCoach from './components/AIStudyCoach';
import AICalendar from './components/AICalendar';
import Gamification from './components/Gamification';
import ParentTeacher from './components/ParentTeacher';
import Billing from './components/Billing';
import SettingsPanel from './components/SettingsPanel';
import AuthPortal from './components/AuthPortal';
import LandingPage from './components/LandingPage';
import OnboardingFlow from './components/OnboardingFlow';
import TargetExamWorkspace from './components/TargetExamWorkspace';
import AffiliateView from './components/AffiliateView';
import CustomCursor from './components/CustomCursor';
import ResetPassword from './components/ResetPassword';

import {
  LayoutDashboard,
  BookOpen,
  Sparkles,
  MessageSquare,
  Calendar,
  Trophy,
  Users2,
  CreditCard,
  Settings,
  Bell,
  Menu,
  X,
  Zap,
  GraduationCap,
  Play,
  RotateCcw,
  Sun,
  Moon,
  Compass,
  FileText,
  LogOut,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  Brain,
  ArrowRight,
  Target,
  Pencil,
  Share2,
  Search,
} from 'lucide-react';

// Seeding standard initial database
const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'sub-math',
    name: 'Mathematics',
    description: 'Preparation syllabus including Algebra, Calculus, Matrices, and Functions',
    archived: false,
    topics: [
      {
        id: 'top-math-1',
        subjectId: 'sub-math',
        name: 'Algebra & Functions',
        description: 'Quadratic expressions, functions, polynomials factorization, and systems of equations',
        masteryScore: 82,
        confidenceScore: 4,
        studyTime: 120,
        notes: 'Algebraic functions relate inputs to outputs. Roots can be solved using factoring, completing the square, or the quadratic formula.',
        revisionHistory: ['2026-06-02', '2026-06-08'],
        quizResults: [{ score: 4, total: 5, date: '2026-06-08' }],
        aiRecommendations: [
          'Excellent understanding of algebraic functions.',
          'Review composite function compositions.'
        ],
        status: 'Mastered',
        nextRevisionDate: '2026-06-15',
        subtopics: ['Quadratic Equations', 'Function Notation', 'Composite Functions'],
      },
      {
        id: 'top-math-2',
        subjectId: 'sub-math',
        name: 'Matrices & Determinants',
        description: 'Matrix multiplication, inverse matrices, and systems of linear equations using determinants',
        masteryScore: 45,
        confidenceScore: 2,
        studyTime: 45,
        notes: 'Inverse matrices exist only if the determinant is non-zero.',
        revisionHistory: ['2026-06-05'],
        quizResults: [{ score: 2, total: 5, date: '2026-06-05' }],
        aiRecommendations: [
          'Review determinant calculation for 3x3 matrices.'
        ],
        status: 'Learning',
        nextRevisionDate: '2026-06-12',
        subtopics: ['Determinants', 'Matrix Multiplications', 'Cramer\'s Rule'],
      },
      {
        id: 'top-math-3',
        subjectId: 'sub-math',
        name: 'Trigonometry & Identities',
        description: 'Sine, cosine, tangent proofs, angles sum identities, and circular functions',
        masteryScore: 20,
        confidenceScore: 1,
        studyTime: 10,
        notes: 'Angle addition rules: sin(A+B) = sin(A)cos(B) + cos(A)sin(B). Review unit circle equations.',
        revisionHistory: [],
        quizResults: [],
        aiRecommendations: [
          'Trigonometrical proofs are currently low score. Solve fundamental right-triangle problems.'
        ],
        status: 'Improving',
        nextRevisionDate: '2026-06-11',
        subtopics: ['Unit Circle', 'Trigonometric Proofs', 'Sine & Cosine Rules'],
      }
    ]
  },
  {
    id: 'sub-physics',
    name: 'Physics',
    description: 'Classical mechanics, kinematics, thermodynamics, and optics',
    archived: false,
    topics: [
      {
        id: 'top-phys-1',
        subjectId: 'sub-physics',
        name: 'Kinematics & Motion',
        description: 'Motion in one and two dimensions, velocity-time graphs, and projectile trajectories',
        masteryScore: 65,
        confidenceScore: 3,
        studyTime: 80,
        notes: 'Kinematic equations relate displacement, velocity, acceleration, and time under constant acceleration.',
        revisionHistory: ['2026-06-04'],
        quizResults: [{ score: 3, total: 5, date: '2026-06-04' }],
        aiRecommendations: [
          'Practice horizontal and vertical components of projectile motion separately.'
        ],
        status: 'Strong',
        nextRevisionDate: '2026-06-14',
        subtopics: ['Equations of Motion', 'Projectile Motion', 'Relative Velocity'],
      },
      {
        id: 'top-phys-2',
        subjectId: 'sub-physics',
        name: 'Work, Energy & Power',
        description: 'Force displacement products, kinetic and potential energy conservations',
        masteryScore: 35,
        confidenceScore: 2,
        studyTime: 40,
        notes: 'Mechanical energy conservation occurs only in conservative systems without friction losses.',
        revisionHistory: [],
        quizResults: [],
        aiRecommendations: ['Practice force vectors and angular work calculations.'],
        status: 'Learning',
        nextRevisionDate: '2026-06-15',
        subtopics: ['Work-Energy Theorem', 'Potential Energy', 'Efficiency'],
      },
      {
        id: 'top-phys-3',
        subjectId: 'sub-physics',
        name: 'Electricity & Magnetism',
        description: 'Ohm’s law, serial/parallel resistance configurations, magnetic flux calculations',
        masteryScore: 15,
        confidenceScore: 1,
        studyTime: 5,
        notes: 'V = I * R. Parallel resistors net resistance R_net = (1/R1 + 1/R2)^-1.',
        revisionHistory: [],
        quizResults: [],
        aiRecommendations: ['Practice calculating voltage distribution in serial loops first.'],
        status: 'Not Started',
        nextRevisionDate: '2026-06-12',
        subtopics: ['Ohm\'s Law', 'Kirchhoff\'s Rules', 'Resistors in loops'],
      }
    ]
  },
  {
    id: 'sub-chem',
    name: 'Chemistry',
    description: 'Atomic structure, chemical bonding, chemical equations, and organic compounds',
    archived: false,
    topics: [
      {
        id: 'top-chem-1',
        subjectId: 'sub-chem',
        name: 'Chemical Bonding (Chemi)',
        description: 'Ionic, covalent, metallic bonding, and molecular structure representations',
        masteryScore: 30,
        confidenceScore: 1,
        studyTime: 15,
        notes: 'Covalent bonding involves shared electron pairs, while ionic bonding involves electron transfer.',
        revisionHistory: [],
        quizResults: [],
        aiRecommendations: ['Start with Lewis dot diagrams to visualize outer electron shells.'],
        status: 'Learning',
        nextRevisionDate: '2026-06-11',
        subtopics: ['Ionic Bonding', 'Covalent Bonds', 'Intermolecular Forces'],
      }
    ]
  },
  {
    id: 'sub-english',
    name: 'English',
    description: 'Grammar tools, essay composition, reading comprehension, and literature analysis',
    archived: false,
    topics: [
      {
        id: 'top-eng-1',
        subjectId: 'sub-english',
        name: 'Essay Writing',
        description: 'Structure, thesis statement, transition sentences, and body paragraph development',
        masteryScore: 70,
        confidenceScore: 3,
        studyTime: 50,
        notes: 'A strong five-paragraph essay begins with a clear thesis sentence in the introductory paragraph.',
        revisionHistory: ['2026-06-01'],
        quizResults: [{ score: 4, total: 5, date: '2026-06-01' }],
        aiRecommendations: ['Enrich transition words between persuasive arguments.'],
        status: 'Strong',
        nextRevisionDate: '2026-06-13',
        subtopics: ['Thesis Statement', 'Paragraph Structure', 'Transitions'],
      }
    ]
  }
];

const INITIAL_STUDY_PLAN: StudyPlanItem[] = [
  { id: 'plan-1', subjectName: 'Mathematics', topicName: 'Solve 10 algebra practice questions', duration: 25, taskType: 'study', day: 'Today', completed: false },
  { id: 'plan-2', subjectName: 'Physics', topicName: 'Watch kinematics lecture', duration: 40, taskType: 'study', day: 'Today', completed: false },
  { id: 'plan-3', subjectName: 'Chemistry', topicName: 'Take notes on chemical bonding', duration: 30, taskType: 'study', day: 'Today', completed: false },
  { id: 'plan-4', subjectName: 'English', topicName: 'Practice essay: Education topic', duration: 20, taskType: 'study', day: 'Today', completed: false },
  { id: 'plan-5', subjectName: 'Mathematics', topicName: 'Review flashcards (Math formulas)', duration: 15, taskType: 'study', day: 'Today', completed: true },
  { id: 'plan-6', subjectName: 'Physics', topicName: 'Solve past year question paper', duration: 45, taskType: 'study', day: 'Today', completed: true }
];

export default function App() {
  const shouldReduceMotion = useReducedMotion();

  const [userUid, setUserUid] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Authorization States
  const [authRole, setAuthRole] = useState<'student' | 'parent' | 'school' | null>(() => {
    return localStorage.getItem('tm_auth_role') as any || null;
  });

  const [showAuthGate, setShowAuthGate] = useState(false);
  const [suggestedGateRole, setSuggestedGateRole] = useState<'student' | 'parent' | 'school'>('student');

  const handleLogActiveIn = async (role: 'student' | 'parent' | 'school', details?: any) => {
    setAuthRole(role);
    localStorage.setItem('tm_auth_role', role);
    if (role === 'parent') {
      setActiveTab('parent-teacher');
    } else {
      setActiveTab('dash');
    }

    const uid = details?.uid || 'demo-user-uid';
    setUserUid(uid);

    let updatedUser = { ...user };
    let initialSubjectsList = [...subjects];
    let initialPlanList = [...studyPlan];
    let initialLogsList = [...activityLogs];
    let initialNotifsList = [...notifications];

    if (role === 'student') {
      const isReg = details?.isRegistering === true;
      const displayName = details?.studentName || details?.email || user.firstName;
      updatedUser = {
        firstName: displayName,
        lastName: '',
        email: details?.email || user.email,
        educationLevel: user.educationLevel || 'Senior Secondary School',
        examGoal: user.examGoal || 'Engineering track',
        examTargetDate: user.examTargetDate || 'July 15, 2026',
        xp: isReg ? 100 : user.xp,
        level: isReg ? 1 : user.level,
        streak: isReg ? 0 : user.streak,
        subscription: 'free' as const,
        badges: isReg ? ['b-init'] : user.badges,
        setupComplete: !isReg,
      };
      
      if (isReg) {
        initialSubjectsList = INITIAL_SUBJECTS;
        initialPlanList = INITIAL_STUDY_PLAN;
        setIsOnboardingOpen(true);
      }
    } else if (role === 'parent') {
      const displayName = details?.studentName || details?.email || 'Parent';
      updatedUser = {
        firstName: displayName,
        lastName: '',
        email: details?.email || 'parent@example.com',
        subscription: 'free' as const,
        xp: 0,
        level: 1,
        streak: 0,
        badges: [],
        setupComplete: true,
      };
    }

    setUser(updatedUser);
    setSubjects(initialSubjectsList);
    setStudyPlan(initialPlanList);
    setActivityLogs(initialLogsList);
    setNotifications(initialNotifsList);

    await saveToDisk(updatedUser, initialSubjectsList, initialPlanList, initialLogsList, initialNotifsList);
  };

  const handleLogActiveOut = async () => {
    try {
      await logoutUser();
    } catch (e) {
      console.warn("Signout error", e);
    }
    setAuthRole(null);
    localStorage.removeItem('tm_auth_role');
    localStorage.removeItem('tm_user_v1');
    localStorage.removeItem('tm_subjects_v1');
    localStorage.removeItem('tm_studyplan_v1');
    localStorage.removeItem('tm_logs_v1');
    localStorage.removeItem('tm_notifications_v1');
  };

  // Global States
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const role = localStorage.getItem('tm_auth_role');
      return role === 'parent' ? 'admin' : 'dash';
    } catch {
      return 'dash';
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [learningExpanded, setLearningExpanded] = useState(true);
  const [managementExpanded, setManagementExpanded] = useState(true);
  const [affiliateExpanded, setAffiliateExpanded] = useState(true);
  
  // Dark Mode State & Persistent Persistence
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tm_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('tm_dark_mode', String(darkMode));
    } catch (e) {
      console.warn("Storage restricted", e);
    }
    
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const logoSrc = darkMode 
    ? "https://lh3.googleusercontent.com/d/1bQkA45w5T9j5aD6jTNLflw4JN33mhyWW" 
    : "https://lh3.googleusercontent.com/d/1HRM2D0U-DNnCPgEdtklDNnp6fVXDb86C";
  const logoMixBlend = darkMode ? "" : "mix-blend-multiply";
  
  // Modals and Alerts
  const [isResetRoute, setIsResetRoute] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return window.location.pathname === '/reset-password' || params.get('mode') === 'resetPassword' || !!params.get('oobCode');
    } catch {
      return false;
    }
  });
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [xpToaster, setXpToaster] = useState<{ active: boolean; xp: number; cause: string } | null>(null);

  // Core Database persistent entities
  const [user, setUser] = useState<UserProfile>({
    firstName: 'Alex',
    lastName: 'Miller',
    email: 'alex.miller@studpal.edu',
    educationLevel: 'Senior Secondary School',
    examGoal: 'Engineering track',
    examTargetDate: 'July 15, 2026',
    xp: 2250,
    level: 3,
    streak: 12,
    subscription: 'free',
    badges: ['b-init', 'b-streak'],
    setupComplete: true,
  });

  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [studyPlan, setStudyPlan] = useState<StudyPlanItem[]>(INITIAL_STUDY_PLAN);
  
  // Custom states for Target Exam aside-bar widget
  const [isEditingExamGoal, setIsEditingExamGoal] = useState(false);
  const [tempExamGoal, setTempExamGoal] = useState('');
  const [tempExamDate, setTempExamDate] = useState('');

  // Sync temporary targets with persistent user profile structure
  useEffect(() => {
    if (user) {
      setTempExamGoal(user.examGoal || '');
      setTempExamDate(user.examTargetDate || '');
    }
  }, [user]);
  
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([
    { id: 'log-1', title: 'Earned Consistency Medal', description: 'Maintained study streak loops across 4 days', xpEarned: 250, type: 'badge', timestamp: '2026-06-10 14:32' },
    { id: 'log-2', title: 'Finished Matrices Quiz', description: 'Achieved 45% level on Diagnostic Syllabus', xpEarned: 50, type: 'quiz', timestamp: '2026-06-10 10:15' },
    { id: 'log-3', title: 'Drafted Cellular Notes', description: 'Updated cell division notes on Biology Syllabus', xpEarned: 40, type: 'study', timestamp: '2026-06-09 17:01' }
  ]);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: 'n-1', title: 'Overdue Repetition Alert', description: 'Calculus derivative limits re-study window is currently active.', read: false, timestamp: '2026-06-10', type: 'revision' },
    { id: 'n-2', title: 'Premium Upgrade Option', description: 'Unlock unlimited customized syllabus builder pipelines today.', read: false, timestamp: '2026-06-09', type: 'system' }
  ]);

  // Context transmission state for dynamic jumping
  const [selectedTopicForQuiz, setSelectedTopicForQuiz] = useState<{ subject: Subject; topic: Topic; immediateCount?: number } | null>(null);
  const [activeConceptContext, setActiveConceptContext] = useState<{ subject: Subject; topic: Topic } | null>(null);

  // Tab change loading skeleton simulator
  const [tabLoading, setTabLoading] = useState(false);
  useEffect(() => {
    setTabLoading(true);
    const timer = setTimeout(() => {
      setTabLoading(false);
    }, 480);
    return () => clearTimeout(timer);
  }, [activeTab]);

  // Read and store affiliate ID from the referral URL on startup
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref');
      if (ref) {
        const cleanedRef = ref.trim();
        localStorage.setItem('studpal_referral_affiliate_id', cleanedRef);
        console.log('[Referral] Successfully read and stored affiliate ID from URL:', cleanedRef);
        
        // Also record click to Firestore ledger to trace conversions
        recordReferralClick(cleanedRef).catch(clickErr => {
          console.error('[Referral] Error recording referral click:', clickErr);
        });
      }
    } catch (err) {
      console.error('[Referral] Error parsing or storing affiliate ID from URL:', err);
    }
  }, []);

  // Synchronize User Context & Properties with Firebase Analytics
  useEffect(() => {
    if (user && user.firstName) {
      analyticsService.setUserContext(user, authRole);
    }
  }, [user, authRole]);

  // Track Page Views / Module Navigation
  useEffect(() => {
    if (activeTab) {
      analyticsService.logPageView(activeTab, `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Module`);
    }
  }, [activeTab]);

  // Listen to Firebase Auth state on mount for real-time hydration
  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (firebaseUser) => {
      if (firebaseUser) {
        setUserUid(firebaseUser.uid);
        let currentRole = localStorage.getItem('tm_auth_role') as any;

        if (!currentRole && firebaseUser.email) {
          try {
            const registeredRole = await getUserRole(firebaseUser.email);
            if (registeredRole) {
              currentRole = registeredRole;
              localStorage.setItem('tm_auth_role', currentRole);
            }
          } catch (e) {
            console.warn('Error verifying registered email role lookup in sandbox:', e);
          }
        }

        if (!currentRole) {
          // No role selected yet - keep student/parent role null so they are prompted with role selection page
          setAuthRole(null);
          setShowAuthGate(true);
          setIsSyncing(false);
          return;
        }

        setAuthRole(currentRole);

        try {
          setIsSyncing(true);
          const userData = await getUserData(firebaseUser.uid);

          const resolvedEmail = firebaseUser.email || 'learner@studpal.edu';
          const resolvedName = firebaseUser.displayName || resolvedEmail;

          if (userData) {
            let mergedProfile = userData.profile || {};
            // Force the profile to use the authenticated associated email or Google display name
            mergedProfile = {
              ...mergedProfile,
              firstName: resolvedName,
              lastName: '',
              email: resolvedEmail,
            };

            const userPrefix = resolvedName ? resolvedName.toUpperCase().replace(/\s+/g, '') : 'ALEX';
            const referralCode = `${userPrefix}2026`;
            if (!mergedProfile.affiliateId) {
              mergedProfile.affiliateId = referralCode;
            }

            setUser(mergedProfile);
            
            if (userData.subjects) {
              setSubjects(userData.subjects);
            }
            if (userData.studyPlan) {
              setStudyPlan(userData.studyPlan);
            }
            if (userData.activityLogs) {
              setActivityLogs(userData.activityLogs);
            }
            if (userData.notifications) {
              setNotifications(userData.notifications);
            }
            localStorage.setItem('tm_user_v1', JSON.stringify(mergedProfile));
            localStorage.setItem('tm_subjects_v1', JSON.stringify(userData.subjects || []));
            localStorage.setItem('tm_studyplan_v1', JSON.stringify(userData.studyPlan || []));
            localStorage.setItem('tm_logs_v1', JSON.stringify(userData.activityLogs || []));
            localStorage.setItem('tm_notifications_v1', JSON.stringify(userData.notifications || []));

            // Keep database sync in line with updated display parameters safely
            try {
              await saveUserData(firebaseUser.uid, { 
                profile: mergedProfile,
                affiliateId: mergedProfile.affiliateId
              });
            } catch (setDocErr) {
              console.warn('Could not write back profile updates (offline mode):', setDocErr);
            }
          } else {
            console.log('[Referral] Brand new user registration detected for UID:', firebaseUser.uid);
            const userPrefix = resolvedName ? resolvedName.toUpperCase().replace(/\s+/g, '') : 'ALEX';
            const referralCode = `${userPrefix}2026`;

            // Seed defaults on Firestore for first-time login
            const seedUser: UserProfile = {
              firstName: resolvedName,
              lastName: '',
              email: resolvedEmail,
              educationLevel: 'Senior Secondary School',
              examGoal: 'Engineering track',
              examTargetDate: 'July 15, 2026',
              xp: 2250,
              level: 3,
              streak: 12,
              subscription: 'free',
              badges: ['b-init', 'b-streak'],
              setupComplete: true,
              affiliateId: referralCode,
            };
            try {
              await saveUserData(firebaseUser.uid, {
                profile: seedUser,
                affiliateId: referralCode,
                totalReferrals: 0,
                subjects: INITIAL_SUBJECTS,
                studyPlan: INITIAL_STUDY_PLAN,
                activityLogs: [
                  { id: 'log-1', title: 'Earned Consistency Medal', description: 'Maintained study streak loops across 4 days', xpEarned: 250, type: 'badge', timestamp: '2026-06-10 14:32' }
                ],
                notifications: [
                  { id: 'n-1', title: 'Welcome to Cloud Sync!', description: 'Your academic workspace is now securely persistent in Google Firestore.', read: false, timestamp: new Date().toISOString().slice(0, 10), type: 'system' }
                ]
              }, false);

              // Run referral attribution check
              console.log('[Referral] Seeding complete. Triggering referral attribution process...');
              await processReferralAttribution(firebaseUser.uid, resolvedEmail, resolvedName);
              
              // Queue a welcome email!
              fetch('/api/email/queue-welcome', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: resolvedEmail, name: resolvedName })
              }).catch(err => console.error('[Welcome Email Trigger Error]:', err));
              
              // Hydrate user with the updated document from transaction
              const updatedUserData = await getUserData(firebaseUser.uid);
              if (updatedUserData && updatedUserData.profile) {
                setUser(updatedUserData.profile);
                localStorage.setItem('tm_user_v1', JSON.stringify(updatedUserData.profile));
              } else {
                setUser(seedUser);
              }
            } catch (setDocErr) {
              console.warn('Failed to seed user document (offline):', setDocErr);
              setUser(seedUser);
            }
          }
        } catch (error) {
          console.error('Error hydrating states from Firestore, performing local fallback hydration:', error);
          try {
            const localUser = localStorage.getItem('tm_user_v1');
            const localSubjects = localStorage.getItem('tm_subjects_v1');
            const localPlan = localStorage.getItem('tm_studyplan_v1');
            const localLogs = localStorage.getItem('tm_logs_v1');
            const localNotifs = localStorage.getItem('tm_notifications_v1');

            if (localUser) {
              setUser(JSON.parse(localUser));
            }
            if (localSubjects) {
              setSubjects(JSON.parse(localSubjects));
            }
            if (localPlan) {
              setStudyPlan(JSON.parse(localPlan));
            }
            if (localLogs) {
              setActivityLogs(JSON.parse(localLogs));
            }
            if (localNotifs) {
              setNotifications(JSON.parse(localNotifs));
            }
          } catch (localHydrateError) {
            console.error('Failed to parse fallback cache:', localHydrateError);
          }
        } finally {
          setIsSyncing(false);
        }
      } else {
        setUserUid(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Safe Persistence Commits - Writes to localStorage for immediacy, and cloud Firestore for longevity
  const saveToDisk = async (
    updatedUser: UserProfile,
    updatedSubjects: Subject[],
    updatedPlan: StudyPlanItem[],
    updatedLogs: ActivityLog[],
    updatedNotif: NotificationItem[]
  ) => {
    localStorage.setItem('tm_user_v1', JSON.stringify(updatedUser));
    localStorage.setItem('tm_subjects_v1', JSON.stringify(updatedSubjects));
    localStorage.setItem('tm_studyplan_v1', JSON.stringify(updatedPlan));
    localStorage.setItem('tm_logs_v1', JSON.stringify(updatedLogs));
    localStorage.setItem('tm_notifications_v1', JSON.stringify(updatedNotif));

    const currentUser = getCurrentUser();
    if (currentUser) {
      try {
        await saveUserData(currentUser.uid, {
          profile: updatedUser,
          subjects: updatedSubjects,
          studyPlan: updatedPlan,
          activityLogs: updatedLogs,
          notifications: updatedNotif
        });
      } catch (err) {
        console.warn('Firestore write failure:', err);
      }
    }
  };

  // Helper trigger to award XP (Completely Disabled / Removed)
  const awardXp = (amount: number, reason: string, customUserBase?: UserProfile) => {
    setUser((prev) => {
      const base = customUserBase || prev;
      
      // Logging recent activity without awarding XP
      const logItem: ActivityLog = {
        id: `log-${Date.now()}`,
        title: reason,
        description: `Logged study activity: ${reason}`,
        xpEarned: 0,
        type: amount > 100 ? 'badge' : amount > 50 ? 'quiz' : 'study',
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      };

      const updatedLogs = [logItem, ...activityLogs];
      setActivityLogs(updatedLogs);

      // Save to disk without adding XP points
      saveToDisk(base, subjects, studyPlan, updatedLogs, notifications);
      return base;
    });
  };

  // Triggering new manual subject addition
  const handleAddSubject = (name: string, description: string, examFolder?: string) => {
    // Premium limit capacity validation
    if (user.subscription === 'free' && subjects.length >= 5) {
      alert('You have reached the Free Limit Capacity of 5 subjects. Please upgrade to premium for unlimited courses!');
      return;
    }
    const newSub: Subject = {
      id: `sub-${Date.now()}`,
      name,
      description,
      archived: false,
      topics: [],
      examFolder: examFolder || user.examGoal || '',
    };
    const updated = [...subjects, newSub];
    setSubjects(updated);
    saveToDisk(user, updated, studyPlan, activityLogs, notifications);
  };

  const handleEditSubject = (id: string, name: string, description: string) => {
    const updated = subjects.map((sub) => (sub.id === id ? { ...sub, name, description } : sub));
    setSubjects(updated);
    saveToDisk(user, updated, studyPlan, activityLogs, notifications);
  };

  const handleArchiveSubject = (id: string) => {
    const updated = subjects.map((sub) => (sub.id === id ? { ...sub, archived: !sub.archived } : sub));
    setSubjects(updated);
    saveToDisk(user, updated, studyPlan, activityLogs, notifications);
  };

  const handleDeleteSubject = (id: string) => {
    const updated = subjects.filter((sub) => sub.id !== id);
    setSubjects(updated);
    saveToDisk(user, updated, studyPlan, activityLogs, notifications);
  };

  const handleReorderSubjects = (reordered: Subject[]) => {
    setSubjects(reordered);
    saveToDisk(user, reordered, studyPlan, activityLogs, notifications);
  };

  const handleUpdateTopic = (subjectId: string, topicId: string, updatedFields: Partial<Topic>) => {
    const updated = subjects.map((sub) => {
      if (sub.id === subjectId) {
        return {
          ...sub,
          topics: sub.topics.map((top) => (top.id === topicId ? { ...top, ...updatedFields } : top)),
        };
      }
      return sub;
    });
    setSubjects(updated);
    saveToDisk(user, updated, studyPlan, activityLogs, notifications);
  };

  // Import dynamic syllabus subjects list generated from prompt builder
  const handleImportSyllabusList = (newSubs: Subject[]) => {
    const updated = [...subjects, ...newSubs];
    setSubjects(updated);
    saveToDisk(user, updated, studyPlan, activityLogs, notifications);
  };

  // Import dynamic StudyPlan items generated from planner calendar
  const handleSetStudyPlan = (newPlan: StudyPlanItem[]) => {
    setStudyPlan(newPlan);
    saveToDisk(user, subjects, newPlan, activityLogs, notifications);
  };

  const handleImportStudyPlan = (newPlan: StudyPlanItem[]) => {
    const updated = [...studyPlan, ...newPlan];
    setStudyPlan(updated);
    saveToDisk(user, subjects, updated, activityLogs, notifications);
  };

  // Add individual study plan item
  const handleAddStudyPlanItem = (item: Omit<StudyPlanItem, 'id' | 'completed'>) => {
    const fresh: StudyPlanItem = {
      ...item,
      id: `plan-${Date.now()}`,
      completed: false,
    };
    const updated = [...studyPlan, fresh];
    setStudyPlan(updated);
    saveToDisk(user, subjects, updated, activityLogs, notifications);
    analyticsService.logEvent('event_scheduled', {
      topicName: item.topicName,
      subjectName: item.subjectName,
      due_date: item.date || item.day
    });
  };

  // Complete study tasks from todo checklist
  const handleToggleStudyItem = (id: string) => {
    const updated = studyPlan.map((item) => {
      if (item.id === id) {
        const nextState = !item.completed;
        if (nextState) {
          // Award XP on checklist achievement
          setTimeout(() => awardXp(40, `Finished checklist item: "${item.topicName}"`), 100);
          analyticsService.logEvent('event_completed', {
            topicName: item.topicName,
            subjectName: item.subjectName,
            due_date: item.date || item.day
          });
        }
        return { ...item, completed: nextState };
      }
      return item;
    });
    setStudyPlan(updated);
    saveToDisk(user, subjects, updated, activityLogs, notifications);
  };

  // Upgrades free subscript state to premium
  const handleUpgradePremium = () => {
    const updatedUser = { ...user, subscription: 'premium' as const };
    setUser(updatedUser);
    
    // Log XP and badge award
    const badgeItem = 'b-elite';
    const updatedBadges = user.badges.includes(badgeItem) ? user.badges : [...user.badges, badgeItem];
    updatedUser.badges = updatedBadges;

    const notifItem: NotificationItem = {
      id: `notif-premium-${Date.now()}`,
      title: 'Premium Activated Successfully',
      description: 'Unlimited customized syllabus generation has been unlocked.',
      read: false,
      timestamp: '2026-06-10',
      type: 'achievement',
    };
    const updatedNotif = [notifItem, ...notifications];
    setNotifications(updatedNotif);

    saveToDisk(updatedUser, subjects, studyPlan, activityLogs, updatedNotif);
    awardXp(500, 'Unlocked Complete AI Premium Master Access Badge!');

    // Trigger branded email confirmation via Resend
    fetch('/api/email/queue-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: user.email || 'learner@studpal.edu',
        name: user.firstName || 'Learner',
        plan: 'StudPal Pro Academic Premium',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString()
      })
    }).catch(err => console.error('[Subscription Email Trigger Error]:', err));

    // Handle premium payment attribution and earning alerts
    if (userUid) {
      processPaymentEvent(userUid).catch(err => {
        console.error('[Referral Payment Event Trigger Error]:', err);
      });
    }
  };

  // Downgrades subscription state to free (Cancellation)
  const handleDowngradeFree = () => {
    const updatedUser = { ...user, subscription: 'free' as const };
    setUser(updatedUser);
    saveToDisk(updatedUser, subjects, studyPlan, activityLogs, notifications);
    analyticsService.logEvent('subscription_cancelled', { plan: 'premium' });
  };

  // Receive admin announcements and append to alerts panel
  const handleAddAdminNotification = (title: string, desc: string) => {
    const item: NotificationItem = {
      id: `notif-admin-${Date.now()}`,
      title,
      description: desc,
      read: false,
      timestamp: '2026-06-10',
      type: 'system',
    };
    const updatedNotif = [item, ...notifications];
    setNotifications(updatedNotif);
    saveToDisk(user, subjects, studyPlan, activityLogs, updatedNotif);
  };

  const handleMarkNotificationsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    saveToDisk(user, subjects, studyPlan, activityLogs, updated);
  };

  // Complete Onboarding settings
  const handleCompleteOnboarding = (name: string, level: string, goal: string) => {
    const updatedUser: UserProfile = {
      ...user,
      firstName: name.trim() || 'Learner',
      educationLevel: level as EducationLevel,
      examGoal: goal.trim() || 'Prepare for upcoming examinations',
    };
    setUser(updatedUser);
    setIsOnboardingOpen(false);
    saveToDisk(updatedUser, subjects, studyPlan, activityLogs, notifications);
    awardXp(100, 'Completed Personal Academic Profiles Onboarding!', updatedUser);
  };

  // Navigation sidebar configuration - filtered based on role so parent and student only see what is necessary to them
  const menuItems = authRole === 'parent' ? [
    { id: 'parent-dash', label: 'Dashboard', icon: LayoutDashboard, category: 'General', roles: ['parent'] },
    { id: 'parent-children', label: 'My Children', icon: Users2, category: 'General', roles: ['parent'] },
    { id: 'parent-reports', label: 'Progress Reports', icon: FileText, category: 'General', roles: ['parent'] },
    { id: 'parent-plan', label: 'Study Plan', icon: BookOpen, category: 'General', roles: ['parent'] },
    { id: 'parent-messages', label: 'Messages', icon: MessageSquare, badge: 2, category: 'General', roles: ['parent'] },
    { id: 'parent-notifications', label: 'Notifications', icon: Bell, category: 'General', roles: ['parent'] },
    { id: 'admin', label: 'Settings', icon: Settings, category: 'General', roles: ['parent'] },
  ] : [
    { id: 'dash', label: 'Dashboard', icon: LayoutDashboard, category: 'Learning Tools', roles: ['student', 'school'] },
    { id: 'ai-tools', label: 'My Plan', icon: Compass, category: 'Learning Tools', roles: ['student', 'school'] },
    { id: 'subjects', label: 'Subjects', icon: BookOpen, category: 'Learning Tools', roles: ['student', 'school'] },
    { id: 'quiz', label: 'AI Quiz Builder', icon: HelpCircle, category: 'Learning Tools', roles: ['student', 'school'] },
    { id: 'chat-coach', label: 'AI Study Coach', icon: MessageSquare, category: 'Learning Tools', roles: ['student', 'school'] },
    { id: 'calendar', label: 'Study Calendar', icon: Calendar, category: 'Management', roles: ['student', 'school'] },
    { id: 'gamify', label: 'Achievements', icon: Trophy, category: 'Management', roles: ['student', 'school'] },
    { id: 'parent-teacher', label: 'Parents & Teachers', icon: Users2, category: 'Management', roles: ['parent', 'school'] },
    { id: 'affiliate', label: 'Refer & Earn', icon: Share2, category: 'Affiliate', roles: ['student', 'school', 'parent'] },
  ].filter((item) => item.roles.includes(authRole || 'student'));

  if (isResetRoute) {
    return (
      <ResetPassword
        darkMode={darkMode}
        onGoToLogin={() => {
          try {
            window.history.replaceState({}, document.title, window.location.origin);
          } catch (e) {
            console.warn('Could not clear URL reset query params:', e);
          }
          setIsResetRoute(false);
          setShowAuthGate(true);
        }}
      />
    );
  }

  if (!authRole) {
    if (!showAuthGate) {
      return (
        <LandingPage
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          onJoinGateway={(suggestedRole) => {
            setShowAuthGate(true);
            if (suggestedRole) {
              setSuggestedGateRole(suggestedRole);
            } else {
              setSuggestedGateRole('student');
            }
          }}
        />
      );
    }
    return (
      <AuthPortal
        onLogin={handleLogActiveIn}
        defaultRole={suggestedGateRole}
        onBackToLanding={() => setShowAuthGate(false)}
        darkMode={darkMode}
        defaultRegistering={false}
      />
    );
  }

  if (authRole === 'student' && isOnboardingOpen) {
    return (
      <OnboardingFlow
        studentName={user.firstName}
        darkMode={darkMode}
        onComplete={(data) => {
          const updatedUser: UserProfile = {
            ...user,
            firstName: user.firstName || 'Student',
            educationLevel: data.educationLevel,
            schoolName: data.schoolName,
            whatsAppNumber: data.whatsAppNumber,
            examGoal: data.examGoal,
            setupComplete: true,
          };
          setUser(updatedUser);
          setIsOnboardingOpen(false);
          saveToDisk(updatedUser, subjects, studyPlan, activityLogs, notifications);
          awardXp(150, 'Completed StudPal Academic Personalization Wizard!', updatedUser);
        }}
        onCancel={() => {
          setAuthRole(null);
          setShowAuthGate(false);
          setIsOnboardingOpen(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F2F5F9] dark:bg-[#030712] transition-colors duration-300" id="master-framework-layout">
      
      {/* MOBILE HEADER OVERLAY */}
      <header className="md:hidden flex justify-between items-center bg-white dark:bg-[#070b16] p-4 m-2 rounded-2xl border-2 border-white/90 dark:border-slate-800/40 shrink-0 font-sans shadow-[inset_3px_3px_6px_rgba(255,255,255,1),_inset_-3px_-3px_6px_rgba(148,163,184,0.1),_0_4px_12px_rgba(0,0,0,0.04)] dark:shadow-[inset_3px_3px_6px_rgba(255,255,255,0.05),_inset_-3px_-3px_6px_rgba(0,0,0,0.45),_0_4px_12px_rgba(0,0,0,0.3)]">
        <div className="flex items-center space-x-3">
          <div className={`h-8 w-16 flex items-center justify-center relative overflow-hidden bg-transparent rounded-lg shrink-0 ${logoMixBlend}`}>
            <img 
              loading="lazy" 
              src={logoSrc} 
              alt="Stud Pal Logo"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-905 dark:text-white font-brand">
            Stud Pal
          </span>
        </div>

        <div className="flex items-center space-x-1.5">
          {/* Light/Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-colors"
            title="Toggle Light/Dark Theme"
            id="mobile-theme-toggle"
          >
            {darkMode ? <Sun className="h-4 w-4 text-emerald-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
          </button>

          {/* Notifications flag */}
          <button
            onClick={() => setIsAlertOpen(true)}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl relative cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 bg-rose-500 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>      {/* MOBILE MENU BACKDROP */}
      {mobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-xs z-35 transition-opacity" 
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* DESKTOP SIDEBAR PANEL */}
      <aside className={`md:flex flex-col justify-between ${isSidebarCollapsed ? 'md:w-20 md:p-4' : 'md:w-64 md:p-6'} bg-white dark:bg-[#070b16] p-6 shrink-0 z-40 fixed inset-y-0 left-0 h-full md:sticky md:top-4 md:h-[calc(100vh-2rem)] md:my-4 md:ml-4 md:mr-2 md:rounded-3xl border-y-0 border-l-0 md:border-2 border-white/90 dark:border-slate-800/40 overflow-y-auto scrollbar-none transition-all duration-300 shadow-[inset_4px_4px_8px_rgba(255,255,255,1),_inset_-4px_-4px_8px_rgba(148,163,184,0.12),_10px_10px_25px_rgba(148,163,184,0.06)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.05),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_10px_25px_rgba(0,0,0,0.35)] ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`} id="desktop-navigation-aside">
        
        <div className="flex flex-col space-y-7">
          {/* Logo brand & Theme Toggle - matching the clean header spacing with NO border */}
          <div className={`flex ${isSidebarCollapsed ? 'flex-col items-center space-y-3' : 'items-center justify-between'}`}>
            <div className="flex items-center space-x-3">
              <div className={`h-9 w-18 flex items-center justify-center relative overflow-hidden bg-transparent rounded-lg shrink-0 ${logoMixBlend}`} title="Stud Pal">
                <img 
                  loading="lazy" 
                  src={logoSrc} 
                  alt="Stud Pal Logo"
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  referrerPolicy="no-referrer"
                />
              </div>
              {!isSidebarCollapsed && (
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white font-brand">
                  Stud Pal
                </span>
              )}
            </div>
            
            {/* Desktop Theme Toggle Switcher */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-900/50 rounded-xl cursor-pointer transition-colors shadow-[inset_2px_2px_4px_rgba(255,255,255,1),_inset_-2px_-2px_4px_rgba(148,163,184,0.08)] dark:shadow-[inset_2px_2px_4px_rgba(255,255,255,0.05),_inset_-2px_-2px_4px_rgba(0,0,0,0.35)] border border-slate-100/30 dark:border-slate-800/20"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              id="desktop-theme-toggle"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-650" />}
            </motion.button>
          </div>

          {/* User profile briefing block (very compact and simple) */}
          {isSidebarCollapsed ? (
            <div 
              className="bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 h-9 w-9 rounded-xl flex items-center justify-center font-bold text-xs border border-indigo-100/50 dark:border-transparent mx-auto select-none shadow-[inset_2px_2px_4px_rgba(255,255,255,1),_inset_-2px_-2px_4px_rgba(79,70,229,0.08)]"
              title={authRole === 'parent' ? "Guardian View" : `${user.firstName} ${user.lastName}`}
            >
              {authRole === 'parent' ? 'G' : (user.firstName ? user.firstName[0].toUpperCase() : 'S')}
            </div>
          ) : (
            <div className="bg-slate-50/50 dark:bg-slate-900/30 p-2.5 rounded-xl flex items-center justify-between text-left text-[11px] border border-slate-100/40 dark:border-slate-800/20 shadow-[inset_2px_2px_4px_rgba(255,255,255,1),_inset_-2px_-2px_4px_rgba(148,163,184,0.06)]">
              <div className="truncate pr-1">
                <strong className="text-slate-700 dark:text-slate-300 block font-bold truncate">
                  {authRole === 'parent' ? "Guardian View" : `${user.firstName} ${user.lastName}`}
                </strong>
              </div>
              <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-450 font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider scale-90 origin-right shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.8),_inset_-1.5px_-1.5px_3px_rgba(79,70,229,0.1)] border border-indigo-100/45 dark:border-indigo-900/10">
                {authRole === 'parent' ? 'PARENT' : user.subscription}
              </span>
            </div>
          )}

          {/* Navigation deck */}
          {(() => {
            if (authRole === 'parent') {
              return (
                <nav className="space-y-1.5 text-left font-sans text-[13px]">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                      <motion.button
                        key={item.id}
                        whileHover={shouldReduceMotion ? {} : { x: isSidebarCollapsed ? 0 : 2 }}
                        whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
                        title={item.label}
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between ${isSidebarCollapsed ? 'justify-center p-2.5' : 'py-2.5 px-4'} rounded-2xl font-bold tracking-tight transition duration-150 cursor-pointer border ${
                          isActive
                            ? 'bg-[#EEF2FF] text-[#4f46e5] dark:bg-indigo-950/30 dark:text-indigo-400 border-indigo-100/40 dark:border-indigo-900/30 shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,1),_inset_-1.5px_-1.5px_3px_rgba(79,70,229,0.06)] border-l-4 border-l-[#4f46e5]'
                            : 'text-slate-600 dark:text-slate-400 border-transparent hover:bg-slate-50 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100'
                        }`}
                      >
                        <div className="flex items-center space-x-3.5 truncate">
                          <div className="relative">
                            <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-[#4f46e5] dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} />
                          </div>
                          {!isSidebarCollapsed && (
                            <span className="text-[13px] font-bold tracking-tight">{item.label}</span>
                          )}
                        </div>
                        
                        {!isSidebarCollapsed && item.badge && (
                          <span className="bg-[#4f46e5] text-white text-[10px] font-extrabold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                            {item.badge}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </nav>
              );
            }

            const categories = [
              {
                name: 'Learning Tools',
                isOpen: learningExpanded,
                toggle: () => setLearningExpanded(!learningExpanded),
                items: menuItems.filter((i) => i.category === 'Learning Tools'),
              },
              {
                name: 'Management',
                isOpen: managementExpanded,
                toggle: () => setManagementExpanded(!managementExpanded),
                items: menuItems.filter((i) => i.category === 'Management'),
              },
              {
                name: 'Affiliate',
                isOpen: affiliateExpanded,
                toggle: () => setAffiliateExpanded(!affiliateExpanded),
                items: menuItems.filter((i) => i.category === 'Affiliate'),
              }
            ];

            return (
              <nav className="space-y-4 text-left font-sans text-[13px]">
                {categories.map((cat) => {
                  if (cat.items.length === 0) return null;

                  return (
                    <div key={cat.name} className="space-y-1">
                      {/* Category Header */}
                      {!isSidebarCollapsed && (
                        <button
                          onClick={cat.toggle}
                          className="w-full flex items-center justify-between px-3 py-1.5 text-[9.5px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-650 dark:hover:text-slate-300 transition-colors duration-150 cursor-pointer select-none"
                        >
                          <span>{cat.name}</span>
                          {cat.isOpen ? (
                            <ChevronDown className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                          )}
                        </button>
                      )}

                      {/* Category Items list */}
                      <AnimatePresence initial={false}>
                        {(cat.isOpen || isSidebarCollapsed) && (
                          <motion.div
                            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                            transition={{ duration: 0.15, ease: 'easeInOut' }}
                            className="space-y-1 overflow-hidden"
                          >
                            {cat.items.map((item) => {
                              const Icon = item.icon;
                              const isActive = activeTab === item.id;

                              return (
                                <motion.button
                                  key={item.id}
                                  whileHover={shouldReduceMotion ? {} : { x: isSidebarCollapsed ? 0 : 2 }}
                                  whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
                                  title={item.label}
                                  onClick={() => {
                                    setActiveTab(item.id);
                                    setMobileMenuOpen(false);
                                    if (item.id === 'ai-tools') {
                                      setSelectedTopicForQuiz(null);
                                    }
                                  }}
                                  className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center p-2' : 'space-x-3 py-2 px-3.5'} rounded-xl font-semibold transition-all duration-150 cursor-pointer border ${
                                    isActive
                                      ? 'bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-100/40 dark:border-indigo-900/30 shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,1),_inset_-2.5px_-2.5px_5px_rgba(79,70,229,0.12)] dark:shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,0.06),_inset_-2.5px_-2.5px_5px_rgba(0,0,0,0.45)]'
                                      : 'text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-50/80 dark:hover:bg-slate-900/30 hover:text-slate-800 dark:hover:text-slate-200 hover:shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,1),_inset_-2.5px_-2.5px_5px_rgba(148,163,184,0.08)] dark:hover:shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,0.05),_inset_-2.5px_-2.5px_5px_rgba(0,0,0,0.35)] hover:border-slate-100/50 dark:hover:border-slate-800/40'
                                  }`}
                                >
                                  <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-indigo-650 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} />
                                  {!isSidebarCollapsed && <span>{item.label}</span>}
                                </motion.button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>
            );
          })()}
        </div>

        {/* Dynamic SaaS Upgrade Promo Card, Active Trivia, and Custom Footer Links */}
        <div className="flex flex-col space-y-4 font-sans">

          {/* Custom Target Exam Widget styled precisely as a button */}
          <div id="target-exam-tracker-sidebar-widget" className="w-full">
            <motion.button
              whileHover={shouldReduceMotion ? {} : { x: isSidebarCollapsed ? 0 : 2 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
              title="Target Exam"
              onClick={() => {
                setActiveTab('target-exam');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center p-2' : 'justify-between py-2 px-3.5'} rounded-xl font-semibold transition-all duration-150 cursor-pointer text-left border ${
                activeTab === 'target-exam'
                  ? 'bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold border-indigo-100 dark:border-indigo-900/40 shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,1),_inset_-2.5px_-2.5px_5px_rgba(79,70,229,0.12)] dark:shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,0.06),_inset_-2.5px_-2.5px_5px_rgba(0,0,0,0.45)]'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-50/80 dark:hover:bg-slate-900/30 hover:text-slate-800 dark:hover:text-slate-200 hover:shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,1),_inset_-2.5px_-2.5px_5px_rgba(148,163,184,0.08)] dark:hover:shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,0.05),_inset_-2.5px_-2.5px_5px_rgba(0,0,0,0.35)] hover:border-slate-100/50 dark:hover:border-slate-800/40'
              }`}
            >
              <div className={`flex items-center ${isSidebarCollapsed ? '' : 'space-x-3'} truncate`}>
                <Target className={`h-4.5 w-4.5 shrink-0 ${activeTab === 'target-exam' ? 'text-indigo-650 dark:text-indigo-400 animate-pulse' : 'text-slate-400 dark:text-slate-500'}`} />
                {!isSidebarCollapsed && <span className="truncate">Target Exam</span>}
              </div>
              
              {!isSidebarCollapsed && user.examTargetDate && (
                <div className="text-[10px] font-mono shrink-0 font-bold text-indigo-500 dark:text-indigo-400 bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded-md shadow-[inset_1px_1px_2px_rgba(0,0,0,0.05)]">
                  {(() => {
                    const target = new Date(user.examTargetDate);
                    const today = new Date('2026-06-18');
                    const diffTime = target.getTime() - today.getTime();
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    return diffDays > 0 ? `${diffDays}d` : diffDays === 0 ? 'Today!' : 'Done';
                  })()}
                </div>
              )}
            </motion.button>
          </div>

          {/* Go Premium Promo Box - identical design as reference image */}
          {!isSidebarCollapsed && user.subscription === 'free' && (
            <div className="bg-[#EEF2FF] dark:bg-indigo-950/20 p-4 rounded-2xl border-2 border-white/60 dark:border-indigo-900/30 text-left space-y-2 shadow-[inset_3px_3px_6px_rgba(255,255,255,1),_inset_-3px_-3px_6px_rgba(79,70,229,0.08),_4px_8px_16px_rgba(79,70,229,0.04)]">
              <span className="block text-xs font-bold text-indigo-600 dark:text-indigo-400">
                Go Premium
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                Unlock unlimited plans, AI insights and more.
              </p>
              <button
                onClick={() => setActiveTab('billing')}
                className="w-full text-center py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition duration-150 shadow-sm shadow-indigo-600/10 cursor-pointer clay-btn-indigo border-0"
              >
                Upgrade
              </button>
            </div>
          )}

          {/* Clean Settings and Log Out Action Links - matching the footer design of the image */}
          <div className="space-y-1 font-sans text-[13px] border-t border-slate-100/50 dark:border-slate-800/50 pt-3">
            
            {/* Settings button */}
            <button
              onClick={() => {
                setActiveTab('admin');
                setMobileMenuOpen(false);
              }}
              title="Settings"
              className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center p-2' : 'space-x-3 py-2 px-3'} rounded-xl font-semibold transition-all duration-150 cursor-pointer border ${
                activeTab === 'admin'
                  ? 'bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-100/40 dark:border-indigo-900/30 shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,1),_inset_-2.5px_-2.5px_5px_rgba(79,70,229,0.12)]'
                  : 'text-slate-505 dark:text-slate-400 border-transparent hover:bg-slate-50/80 dark:hover:bg-slate-900/30 hover:text-slate-800 dark:hover:text-slate-200 hover:shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,1),_inset_-2.5px_-2.5px_5px_rgba(148,163,184,0.08)] hover:border-slate-100/50'
              }`}
            >
              <Settings className="h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
              {!isSidebarCollapsed && <span>Settings</span>}
            </button>

            {/* Log out action */}
            <button
              onClick={handleLogActiveOut}
              title="Log out"
              className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center p-2' : 'space-x-3 py-2 px-3'} rounded-xl font-semibold text-slate-500 dark:text-slate-400 border border-transparent hover:bg-rose-50/80 dark:hover:bg-rose-950/15 hover:text-rose-650 dark:hover:text-rose-400 transition-all duration-150 cursor-pointer hover:shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,1),_inset_-2.5px_-2.5px_5px_rgba(239,68,68,0.05)] hover:border-rose-100/50`}
            >
              <LogOut className="h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
              {!isSidebarCollapsed && <span>Log out</span>}
            </button>
          </div>

          {/* Collapse Toggle Button */}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between'} py-2 px-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-all duration-150 border border-transparent hover:border-slate-100/40 hover:shadow-[inset_2px_2px_4px_rgba(255,255,255,1),_inset_-2px_-2px_4px_rgba(148,163,184,0.05)]`}
            title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <div className="flex items-center space-x-3">
              {isSidebarCollapsed ? (
                <ChevronRight className="h-4.5 w-4.5" />
              ) : (
                <>
                  <ChevronLeft className="h-4.5 w-4.5" />
                  <span className="text-[11px] font-bold">Collapse Sidebar</span>
                </>
              )}
            </div>
          </button>
        </div>
      </aside>

      {/* PRIMARY VIEWER WINDOW STAGE */}
      <main
        className={`flex-1 text-slate-700 bg-slate-50/50 dark:bg-[#06080E] ${
          activeTab === 'chat-coach'
            ? 'p-0 overflow-hidden h-[calc(100vh-88px)] md:h-screen flex flex-col'
            : 'p-4 md:p-8 overflow-y-auto min-h-[calc(100vh-88px)] md:min-h-screen'
        }`}
        id="primary-main-scroll-panel"
      >
        
        {/* Parent Header Top-bar */}
        {authRole === 'parent' && activeTab !== 'chat-coach' && (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 pb-5 border-b border-slate-100 dark:border-slate-800/60 gap-4">
            <div className="text-left">
              <h1 className="text-[26px] font-black text-slate-900 dark:text-white tracking-tight leading-none">
                {activeTab === 'admin' ? 'Settings' : activeTab === 'parent-children' ? 'My Children' : activeTab === 'parent-dash' ? 'Parent Dashboard' : activeTab === 'parent-reports' ? 'Progress Reports' : activeTab === 'parent-plan' ? 'Study Plan' : activeTab === 'parent-messages' ? 'Messages' : 'Notifications'}
              </h1>
              <p className="text-xs text-slate-400 mt-1.5 font-bold tracking-wide">
                {activeTab === 'admin' ? 'Configure your personal preferences and linked accounts' : 'Monitor student performance and academic milestones'}
              </p>
            </div>
            <div className="flex items-center space-x-3.5 w-full sm:w-auto justify-end">
              <div className="relative hidden sm:block">
                <input
                  type="text"
                  placeholder="Search settings, reports..."
                  className="w-56 p-2.5 pl-9 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B0F19] text-xs font-bold text-slate-705 outline-none focus:border-indigo-500 transition shadow-[inset_1px_1px_2px_rgba(0,0,0,0.02)] dark:text-white"
                />
                <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
              <button className="h-10 w-10 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0B0F19] text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition shadow-xs cursor-pointer">
                <HelpCircle className="h-4.5 w-4.5" />
              </button>
              <div className="flex items-center space-x-2.5 pl-3 border-l border-slate-200/80 dark:border-slate-850">
                <img
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=256"
                  alt="Parent Avatar"
                  className="w-10 h-10 rounded-full object-cover border-2 border-indigo-100 dark:border-indigo-900 shadow-sm"
                />
                <div className="text-left hidden md:block">
                  <h4 className="text-xs font-black text-slate-900 dark:text-white">Mrs. Adeyemi Bolanle</h4>
                  <p className="text-[10px] text-slate-400 font-bold tracking-wider mt-0.5 uppercase">Guardian</p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Banner notifying guardian supervision or active subscription upgrade suggestions */}
        {activeTab !== 'chat-coach' && (authRole === 'parent' ? (
          <div className="mb-6 bg-slate-900 dark:bg-[#02040a] text-white border border-slate-900 dark:border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-center text-xs animate-fade-in shadow-md">
            <span className="mb-2 sm:mb-0 text-left">
              💡 <strong>Authorized Guardian Mode:</strong> You are actively monitoring live grades, active syllabus items, study durations, and streak status for <strong>{user.firstName} {user.lastName}</strong>.
            </span>
            <span className="bg-indigo-600 text-white font-mono text-[9px] uppercase font-bold py-1 px-3 rounded-lg tracking-widest shrink-0 animate-pulse">
              Parent Live Monitor
            </span>
          </div>
        ) : user.subscription === 'free' && (
          <div className="mb-6 bg-slate-900 text-white border border-slate-900 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-center text-xs animate-fade-in">
            <span className="mb-2 sm:mb-0 text-left">
              🎉 <strong>Premium Feature Unlocked Option:</strong> Upgrade your student credentials to map unlimited subjects, trigger advanced AI builders, and unlock deep study plans index.
            </span>
            <button
              onClick={() => setActiveTab('billing')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white py-1.5 px-4 rounded-lg font-bold font-sans cursor-pointer shrink-0 transition"
            >
              Upgrade for $14.99/mo
            </button>
          </div>
        ))}

        <div className={activeTab === 'chat-coach' ? 'w-full h-full flex flex-col' : 'w-full max-w-none h-full'}>
          <AnimatePresence mode="wait">
            {tabLoading ? (
              <motion.div
                key="loading-skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="h-full"
              >
                <div className="space-y-8 text-left select-none">
                  {/* Large Banner Card Skeleton */}
                  <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 to-indigo-950 border border-slate-800 p-6 md:p-8 rounded-2xl h-44 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="w-24 h-5 animate-shimmer-dark rounded-full" />
                      <div className="w-1/2 h-8 animate-shimmer-dark rounded-lg" />
                      <div className="w-2/3 h-4 animate-shimmer-dark rounded-md" />
                    </div>
                    <div className="flex space-x-3 mt-4">
                      <div className="w-32 h-9 bg-indigo-900/30 rounded-xl" />
                      <div className="w-24 h-9 bg-slate-800/50 rounded-xl" />
                    </div>
                  </div>

                  {/* Metric Grid Skeleton */}
                  <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="bg-white border border-slate-100 p-5 rounded-2xl h-32 flex flex-col justify-between shadow-sm">
                        <div className="flex justify-between items-center">
                          <div className="w-16 h-3 animate-shimmer rounded-full" />
                          <div className="w-6 h-6 animate-shimmer rounded-lg" />
                        </div>
                        <div className="space-y-2">
                          <div className="w-8 h-6 animate-shimmer rounded-md" />
                          <div className="w-16 h-3 animate-shimmer rounded-full" />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Primary Layout Columns Skeleton */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                      <div className="bg-white border border-slate-100 p-6 rounded-2xl h-80 flex flex-col justify-between shadow-sm">
                        <div className="w-1/3 h-5 animate-shimmer rounded-md" />
                        <div className="flex-1 mt-4 animate-shimmer rounded-xl" />
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div className="bg-white border border-slate-100 p-6 rounded-2xl h-84 flex flex-col justify-between shadow-sm">
                        <div className="w-1/2 h-5 animate-shimmer rounded-md" />
                        <div className="space-y-4 mt-6 flex-1">
                          {[...Array(3)].map((_, i) => (
                            <div key={i} className="flex space-x-3 items-center">
                              <div className="w-7 h-7 rounded-lg animate-shimmer" />
                              <div className="flex-1 space-y-1.5">
                                <div className="w-3/4 h-3 animate-shimmer rounded" />
                                <div className="w-1/2 h-2.5 animate-shimmer rounded" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -15 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="h-full"
              >
                {activeTab === 'dash' && (
                  <Dashboard
                    user={user}
                    subjects={subjects}
                    activityLogs={activityLogs}
                    studyPlan={studyPlan}
                    onSelectTab={setActiveTab}
                    onNavigateToSubject={(subId) => {
                      setActiveTab('subjects');
                    }}
                    onToggleStudyPlanItem={handleToggleStudyItem}
                    onQuickAddSubject={() => setActiveTab('subjects')}
                    onAddStudyPlanItem={handleAddStudyPlanItem}
                    onAwardXp={awardXp}
                  />
                )}

                {activeTab === 'subjects' && (
                  <Subjects
                    subjects={subjects}
                    onAddSubject={handleAddSubject}
                    onEditSubject={handleEditSubject}
                    onDeleteSubject={handleDeleteSubject}
                    onArchiveSubject={handleArchiveSubject}
                    onUpdateTopic={handleUpdateTopic}
                    onSelectTopicForQuiz={(sub, top, count) => {
                      setSelectedTopicForQuiz({ subject: sub, topic: top, immediateCount: count });
                      setActiveTab('quiz');
                    }}
                    onSelectTopicForChat={(sub, top) => {
                      setActiveConceptContext({ subject: sub, topic: top });
                      setActiveTab('chat-coach');
                    }}
                    onReorderSubjects={handleReorderSubjects}
                    examGoal={user.examGoal}
                    examProfiles={user.examProfiles}
                  />
                )}

                {(activeTab === 'ai-tools' || activeTab === 'quiz') && (
                  <AICurriculum
                    subjects={subjects}
                    onImportSubjects={handleImportSyllabusList}
                    onImportStudyPlan={handleImportStudyPlan}
                    onSelectTab={setActiveTab}
                    onAwardXp={awardXp}
                    onUpdateTopic={handleUpdateTopic}
                    initialActiveTab={activeTab === 'quiz' ? 'quiz' : (selectedTopicForQuiz ? 'quiz' : 'curriculum')}
                    selectedTopicForQuiz={selectedTopicForQuiz}
                    onClearQuizSelection={() => setSelectedTopicForQuiz(null)}
                    studyPlan={studyPlan}
                    onToggleStudyPlanItem={handleToggleStudyItem}
                    onSetStudyPlan={handleSetStudyPlan}
                    user={user}
                    onUpdateUser={(updatedFields) => {
                      setUser((prev) => {
                        const updated = { ...prev, ...updatedFields };
                        saveToDisk(updated, subjects, studyPlan, activityLogs, notifications);
                        return updated;
                      });
                    }}
                  />
                )}

                {activeTab === 'chat-coach' && (
                  <AIStudyCoach
                    user={user}
                    subjects={subjects}
                    activeConceptContext={activeConceptContext}
                    onClearContext={() => setActiveConceptContext(null)}
                  />
                )}

                {activeTab === 'calendar' && (
                  <AICalendar
                    subjects={subjects}
                    studyPlan={studyPlan}
                    onAddStudyPlanItem={handleAddStudyPlanItem}
                  />
                )}

                {activeTab === 'gamify' && (
                  <Gamification
                    user={user}
                    activityLogs={activityLogs}
                  />
                )}

                {(activeTab === 'parent-teacher' || activeTab === 'parent-dash' || activeTab === 'parent-reports' || activeTab === 'parent-plan' || activeTab === 'parent-messages') && (
                  <ParentTeacher
                    subjects={subjects}
                  />
                )}

                {activeTab === 'billing' && (
                  <Billing
                    user={user}
                    onUpgradePremium={handleUpgradePremium}
                    onDowngradeFree={handleDowngradeFree}
                  />
                )}

                {activeTab === 'target-exam' && (
                  <TargetExamWorkspace
                    user={user}
                    subjects={subjects}
                    onUpdateUser={(updatedFields) => {
                      setUser((prev) => {
                        const updated = { ...prev, ...updatedFields };
                        saveToDisk(updated, subjects, studyPlan, activityLogs, notifications);
                        return updated;
                      });
                    }}
                    onUpdateSubjects={(updatedSubjects) => {
                      setSubjects(updatedSubjects);
                      saveToDisk(user, updatedSubjects, studyPlan, activityLogs, notifications);
                    }}
                    onAwardXp={(amount, cause) => {
                      awardXp(amount, cause, user);
                    }}
                    onSelectTab={setActiveTab}
                    activityLogs={activityLogs}
                    onSetActivityLogs={(updatedLogs) => {
                      setActivityLogs(updatedLogs);
                      saveToDisk(user, subjects, studyPlan, updatedLogs, notifications);
                    }}
                  />
                )}

                {activeTab === 'affiliate' && (
                  <AffiliateView
                    user={user}
                    onUpdateUser={(updatedFields) => {
                      setUser((prev) => {
                        const updated = { ...prev, ...updatedFields };
                        saveToDisk(updated, subjects, studyPlan, activityLogs, notifications);
                        return updated;
                      });
                    }}
                    onAwardXp={(amount, cause) => {
                      awardXp(amount, cause, user);
                    }}
                  />
                )}

                {(activeTab === 'admin' || activeTab === 'parent-children' || activeTab === 'parent-notifications') && (
                  <SettingsPanel
                    user={user}
                    authRole={authRole}
                    onUpdateUser={(updatedFields) => {
                      setUser((prev) => {
                        const updated = { ...prev, ...updatedFields };
                        saveToDisk(updated, subjects, studyPlan, activityLogs, notifications);
                        return updated;
                      });
                    }}
                    darkMode={darkMode}
                    onToggleDarkMode={setDarkMode}
                    onLogOut={handleLogActiveOut}
                    onAwardXp={awardXp}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* ALERT DRAWER OVERLAY */}
      {isAlertOpen && (
        <div className="fixed inset-0 bg-slate-900/40 z-50 flex justify-end" id="alerts-drawer-stage">
          <div className="bg-white w-full max-w-sm h-full shadow-2xl p-6 flex flex-col justify-between font-sans text-xs">
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center">
                  <Bell className="h-4.5 w-4.5 mr-1 text-indigo-600 animate-swing" />
                  Syllabus Notifications
                </h2>
                <button
                  onClick={() => {
                    handleMarkNotificationsRead();
                    setIsAlertOpen(false);
                  }}
                  className="p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 max-h-140 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3.5 rounded-xl border text-left ${
                      n.read ? 'bg-slate-50/50 border-slate-100 opacity-60' : 'bg-indigo-50/30 border-indigo-100'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <strong className="font-bold text-slate-800 block text-xs">{n.title}</strong>
                      {!n.read && (
                        <span className="bg-indigo-600 text-white font-bold font-mono text-[7px] py-0.5 px-1 rounded uppercase tracking-wider">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-normal">{n.description}</p>
                    <span className="text-[9.5px] text-slate-400 font-mono block mt-2">{n.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                handleMarkNotificationsRead();
                setIsAlertOpen(false);
              }}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl cursor-pointer"
            >
              Clear & Close
            </button>
          </div>
        </div>
      )}

      {/* Reusable global StudPal custom cursor mascot */}
      <CustomCursor
        enabled={user.customCursorEnabled !== false}
        trailEnabled={user.cursorTrailEnabled !== false}
        cursorStyle={user.customCursorStyle || 'mascot'}
      />

    </div>
  );
}
