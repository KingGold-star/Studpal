export type EducationLevel =
  | 'Primary School'
  | 'Junior Secondary School'
  | 'Senior Secondary School'
  | 'University'
  | 'Professional Certification'
  | 'Homeschool'
  | 'JSS 1'
  | 'JSS 2'
  | 'JSS 3'
  | 'SSS 1'
  | 'SSS 2'
  | 'SSS 3';

export type SubscriptionPlan = 'free' | 'premium';

export interface EmailPreferences {
  authAlerts: boolean;
  parentReports: boolean;
  subscriptionAlerts: boolean;
  referralMilestones: boolean;
  weeklyNewsletter: boolean;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  educationLevel?: EducationLevel;
  examGoal?: string;
  examTargetDate?: string;
  subscription: SubscriptionPlan;
  xp: number;
  level: number;
  streak: number;
  badges: string[];
  lastStudyDate?: string;
  setupComplete: boolean;
  schoolName?: string;
  whatsAppNumber?: string;
  fixedCommitments?: { id: string; label: string; day: string; start: string; end: string }[];
  learningStyles?: string[];
  studyEnvironment?: string[];
  upcomingDeadlines?: { id: string; description: string; subject: string; dueDate: string; time: string }[];
  examProfiles?: {
    id: string;
    examGoal: string;
    academicLevel?: EducationLevel;
    commitments?: { id: string; label: string; day: string; start: string; end: string }[];
    learningStyles?: string[];
    studyEnvironment?: string[];
    deadlines?: { id: string; description: string; subject: string; dueDate: string; time: string }[];
  }[];
  currentExamProfileId?: string;
  affiliateId?: string;
  referredBy?: string;
  referredAt?: string;
  totalReferrals?: number;
  referrals?: {
    id: string;
    name: string;
    email: string;
    status: 'Active Premium' | 'Registered' | 'Trial';
    commission: number;
    date: string;
    avatar?: string;
    plan?: string;
  }[];
  customCursorEnabled?: boolean;
  cursorTrailEnabled?: boolean;
  customCursorStyle?: 'mascot' | 'magic-stick';
  emailPreferences?: EmailPreferences;
}

export interface Referral {
  id: string;
  name: string;
  email: string;
  status: 'Active Premium' | 'Registered' | 'Trial';
  commission: number;
  date: string;
  avatar?: string;
  plan?: string;
}

export type TopicStatus =
  | 'Not Started'
  | 'Learning'
  | 'Improving'
  | 'Strong'
  | 'Mastered';

export interface Topic {
  id: string;
  subjectId: string;
  name: string;
  description: string;
  masteryScore: number; // 0-100%
  confidenceScore: number; // 1-5 (after studying)
  studyTime: number; // in minutes
  notes: string;
  revisionHistory: string[]; // dates reviewed
  quizResults: { score: number; total: number; date: string }[];
  lastStudiedDate?: string;
  nextRevisionDate?: string;
  aiRecommendations: string[];
  status: TopicStatus;
  subtopics: string[];
}

export interface Subject {
  id: string;
  name: string;
  description?: string;
  archived: boolean;
  topics: Topic[];
  weeklyHours?: string;
  examFolder?: string;
}

export interface StudyPlanItem {
  id: string;
  subjectName: string;
  topicName: string;
  duration: number; // in minutes
  taskType: 'study' | 'revision' | 'quiz' | 'practice';
  day: 'Today' | 'Tomorrow' | 'Weekly' | 'Monthly';
  completed: boolean;
  date?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[]; // MCQs or true/false, empty for short answers
  answer: string; // Correct response
  type: 'mcq' | 'boolean' | 'fill' | 'short';
  explanation?: string;
}

export interface Quiz {
  topicId: string;
  topicName: string;
  subjectName: string;
  questions: QuizQuestion[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface ActivityLog {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  xpEarned: number;
  type: 'study' | 'revision' | 'quiz' | 'badge' | 'social';
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  type: 'revision' | 'achievement' | 'alert' | 'system';
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  xpReward: number;
  requirementType: 'add_topic' | 'master_topic' | 'streak' | 'readiness';
  requirementValue: number;
}

export interface ClassGroup {
  id: string;
  name: string;
  subjectAssigned: string;
  code: string;
  studentsCount: number;
  averageMastery: number;
}

export interface StudentProgress {
  id: string;
  name: string;
  email: string;
  level: number;
  xp: number;
  averageMastery: number;
  activeDays: number;
  readinessScore: number;
}
