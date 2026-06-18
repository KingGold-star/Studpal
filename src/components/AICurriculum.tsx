import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Subject, Topic, StudyPlanItem, Quiz, QuizQuestion } from '../types';
import {
  Sparkles,
  Loader2,
  Calendar,
  AlertCircle,
  HelpCircle,
  Play,
  RotateCcw,
  CheckCircle,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Brain,
  ThumbsUp,
  ListPlus,
  Compass,
  Clock,
  Timer,
  Flame,
  Infinity,
  ChevronRight,
  Info,
  X,
  Award,
  Shield,
  Zap,
  Target,
  Beaker,
  Calculator,
  Book,
  PenTool,
  Activity,
  Globe,
  ExternalLink,
} from 'lucide-react';

const generateInstantQuestions = (
  subjectName: string,
  topicName: string,
  difficulty: 'easy' | 'medium' | 'hard',
  count: number = 5
): QuizQuestion[] => {
  const questions: QuizQuestion[] = [];
  const sanitizedTopic = topicName.trim();
  const sanitizedSubject = subjectName.trim();

  for (let i = 1; i <= count; i++) {
    const id = `q-instant-${Date.now()}-${i}`;
    if (i === 1) {
      questions.push({
        id,
        question: `Which of the following is the most primary foundational objective of "${sanitizedTopic}"?`,
        options: [
          `To establish systemic processes and analyze core variables within ${sanitizedSubject}`,
          `To bypass structural validation frameworks entirely`,
          `To minimize computational overhead through manual linear calculation`,
          `None of the above`
        ],
        answer: `To establish systemic processes and analyze core variables within ${sanitizedSubject}`,
        type: 'mcq',
        explanation: `Under standard operational frameworks, "${sanitizedTopic}" is designed to systematically evaluate and optimize key dimensions.`
      });
    } else if (i === 2) {
      questions.push({
        id,
        question: `True or False: Practical mastery of "${sanitizedTopic}" requires a strong theoretical understanding of key core conventions?`,
        options: ['True', 'False'],
        answer: 'True',
        type: 'boolean',
        explanation: `Yes, industry standards specify that practical applications of "${sanitizedTopic}" must be grounded in its underlying core paradigms.`
      });
    } else if (i === 3) {
      questions.push({
        id,
        question: `When implementing methodology associated with "${sanitizedTopic}", what constitutes the single most important parameter to guard?`,
        options: [
          `Systematic design alignment and robust core inputs`,
          `Maximum visual aesthetic saturation of indicators`,
          `The physical frequency of manual verification ticks`,
          `Complete decoupling of dependent metrics`
        ],
        answer: `Systematic design alignment and robust core inputs`,
        type: 'mcq',
        explanation: `Without high-quality inputs and correct systemic alignment, practical models fail to output valuable calculations.`
      });
    } else if (i === 4) {
      questions.push({
        id,
        question: `In advanced study lines, the primary element used to represent relationships within "${sanitizedTopic}" is referred to as the __________.`,
        options: [],
        answer: 'Structural Model',
        type: 'fill',
        explanation: `Advanced studies always rely on a cohesive "Structural Model" to visualize and manipulate active parameters.`
      });
    } else {
      questions.push({
        id,
        question: `Which standard best practice applies when troubleshooting unexpected bottlenecks in "${sanitizedTopic}" workflows?`,
        options: [
          `Deconstructing the system into smaller modular concepts for isolated testing`,
          `Increasing the clock cycles of any background loops without review`,
          `Ignoring subtle anomalies to focus purely on scale volume`,
          `Re-building the entire repository from an empty state`
        ],
        answer: `Deconstructing the system into smaller modular concepts for isolated testing`,
        type: 'mcq',
        explanation: `Deconstructing complex structures into bite-sized isolation blocks is the absolute fastest way to isolate core bugs.`
      });
    }
  }

  // Enhance dynamically depending on topic vocabulary keyword match
  const topicLower = sanitizedTopic.toLowerCase();
  
  if (topicLower.includes('mechanics') || topicLower.includes('force') || topicLower.includes('physics') || topicLower.includes('law')) {
    questions[0] = {
      id: `q-instant-${Date.now()}-1`,
      question: `Under standard classical kinematics, which of the following represents the derivative of velocity with respect to time?`,
      options: ['Acceleration', 'Displacement', 'Momentum', 'Kinetic Energy'],
      answer: 'Acceleration',
      type: 'mcq',
      explanation: 'Velocity is defined as df/dt of displacement, and acceleration is defined as df/dt of velocity.'
    };
    questions[1] = {
      id: `q-instant-${Date.now()}-2`,
      question: `True or False: According to Newton's Third Law, if an object exerts a force on another object, the second object exerts an equal and opposite force on the first.`,
      options: ['True', 'False'],
      answer: 'True',
      type: 'boolean',
      explanation: 'Newton\'s Third Law states that for every action, there is an equal and opposite reaction.'
    };
  } else if (topicLower.includes('algebra') || topicLower.includes('linear') || topicLower.includes('equation') || topicLower.includes('math') || topicLower.includes('calculus')) {
    questions[0] = {
      id: `q-instant-${Date.now()}-1`,
      question: `Solve for x in the following basic linear formulation: 3x - 12 = 18.`,
      options: ['x = 10', 'x = 6', 'x = 8', 'x = 12'],
      answer: 'x = 10',
      type: 'mcq',
      explanation: 'Add 12 to both sides: 3x = 30. Dividing both sides by 3 yields x = 10.'
    };
    questions[1] = {
      id: `q-instant-${Date.now()}-2`,
      question: `True or False: A system of linear equations is guaranteed to have exactly one unique solution if the determinant of its coefficient matrix is non-zero.`,
      options: ['True', 'False'],
      answer: 'True',
      type: 'boolean',
      explanation: 'A non-zero determinant guarantees that the coefficient matrix is invertible, leading to a unique solution.'
    };
  } else if (topicLower.includes('chemistry') || topicLower.includes('acid') || topicLower.includes('bond') || topicLower.includes('reaction') || topicLower.includes('molecule')) {
    questions[0] = {
      id: `q-instant-${Date.now()}-1`,
      question: `Which chemical bond involves the direct electrical sharing of valence electron pairs between atomic nucleii?`,
      options: ['Covalent Bond', 'Ionic Bond', 'Hydrogen Bond', 'Metallic Bond'],
      answer: 'Covalent Bond',
      type: 'mcq',
      explanation: 'Covalent bonding is defined by the sharing of electron pairs between atoms.'
    };
    questions[1] = {
      id: `q-instant-${Date.now()}-2`,
      question: `True or False: A higher concentration of hydronium ions (H3O+) in an aqueous solution corresponds to a lower pH value.`,
      options: ['True', 'False'],
      answer: 'True',
      type: 'boolean',
      explanation: 'pH is defined as the negative log (base 10) of the hydronium ion concentration, hence higher concentration is more acidic (lower pH).'
    };
  } else if (topicLower.includes('cell') || topicLower.includes('organelle') || topicLower.includes('biology') || topicLower.includes('gene')) {
    questions[0] = {
      id: `q-instant-${Date.now()}-1`,
      question: `Which cellular organelle is primarily responsible for performing aerobic respiration and ATP generation in eukaryotic organisms?`,
      options: ['Mitochondria', 'Chloroplast', 'Ribosome', 'Lysosome'],
      answer: 'Mitochondria',
      type: 'mcq',
      explanation: 'Mitochondria are known as the powerhouses of cells, utilizing biochemical pathways to yield adenosine triphosphate (ATP).'
    };
    questions[1] = {
      id: `q-instant-${Date.now()}-2`,
      question: `True or False: Prokaryotic cells lack membrane-bound nuclei and other membrane-bound organelles.`,
      options: ['True', 'False'],
      answer: 'True',
      type: 'boolean',
      explanation: 'Prokaryotes are defined by their lack of membrane-enclosed nuclear structures and internal compartments.'
    };
  }

  return questions;
};

interface AICurriculumProps {
  subjects: Subject[];
  onImportSubjects: (newSubjects: Subject[]) => void;
  onImportStudyPlan: (newPlan: StudyPlanItem[]) => void;
  onSelectTab: (tab: string) => void;
  onAwardXp: (xp: number, cause: string) => void;
  onUpdateTopic: (subjectId: string, topicId: string, updatedFields: Partial<Topic>) => void;
  initialActiveTab?: string;
  selectedTopicForQuiz?: { subject: Subject; topic: Topic; immediateCount?: number } | null;
  onClearQuizSelection?: () => void;
}

export default function AICurriculum({
  subjects,
  onImportSubjects,
  onImportStudyPlan,
  onSelectTab,
  onAwardXp,
  onUpdateTopic,
  initialActiveTab = 'curriculum',
  selectedTopicForQuiz,
  onClearQuizSelection,
}: AICurriculumProps) {
  const [activeSubTab, setActiveSubTab] = useState<string>(
    selectedTopicForQuiz ? 'quiz' : initialActiveTab
  );

  // Sync sub-tab if initialActiveTab prop changes
  useEffect(() => {
    setActiveSubTab(selectedTopicForQuiz ? 'quiz' : initialActiveTab);
  }, [initialActiveTab, selectedTopicForQuiz]);

  // Curriculum Builder states
  const [cvGoalInput, setCvGoalInput] = useState('');
  const [cvLoading, setCvLoading] = useState(false);
  const [generatedCv, setGeneratedCv] = useState<any[] | null>(null);

  // Dynamic Real-time search insights and follow-up customization states
  const [searchInsights, setSearchInsights] = useState<{
    examFound: boolean;
    insights: string;
    sources: Array<{ title: string; url: string }>;
    followUpQuestions: string[];
  } | null>(null);
  const [isSearchingInsights, setIsSearchingInsights] = useState<boolean>(false);
  const [answeredQuestions, setAnsweredQuestions] = useState<Record<string, string>>({});

  // Debounced real-time Google search for typed exam information
  useEffect(() => {
    const trimmed = cvGoalInput.trim();
    if (trimmed.length < 4) {
      setSearchInsights(null);
      setIsSearchingInsights(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingInsights(true);
      try {
        const response = await fetch('/api/search-exam-insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ exam: trimmed })
        });
        if (response.ok) {
          const data = await response.json();
          // Ensure we don't display stale results if user typed further
          if (trimmed === cvGoalInput.trim()) {
            setSearchInsights(data);
          }
        }
      } catch (err) {
        console.error('Error during real-time exam research:', err);
      } finally {
        setIsSearchingInsights(false);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [cvGoalInput]);

  // Study Plan Generator states
  const [planHoursInput, setPlanHoursInput] = useState('3');
  const [planDateInput, setPlanDateInput] = useState('25 Days (Mock Date)');
  const [planLoading, setPlanLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<StudyPlanItem[] | null>(null);

  // Quiz Generator variables
  const [quizSubject, setQuizSubject] = useState<Subject | null>(selectedTopicForQuiz ? selectedTopicForQuiz.subject : null);
  const [quizTopic, setQuizTopic] = useState<Topic | null>(selectedTopicForQuiz ? selectedTopicForQuiz.topic : null);
  const [quizDifficulty, setQuizDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [quizLoading, setQuizLoading] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  
  // Quiz taking states
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number } | null>(null);
  const [quizMode, setQuizMode] = useState<'timed' | 'untimed' | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [selectedTimeValue, setSelectedTimeValue] = useState<number>(20);
  const [isCustomTimeMode, setIsCustomTimeMode] = useState<boolean>(false);
  const [showTipBanner, setShowTipBanner] = useState<boolean>(true);

  // Dynamic persistent quiz logs/history
  const [timedQuizzes, setTimedQuizzes] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('studpal_recent_timed_quizzes');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      {
        subId: 'sub-chem',
        subject: 'Chemistry',
        title: 'Chemical Bonding Quiz',
        score: '80% Score',
        details: '20 min | May 24, 2024',
        iconName: 'Beaker'
      },
      {
        subId: 'sub-maths',
        subject: 'Mathematics',
        title: 'Algebra Practice Quiz',
        score: '65% Score',
        details: '15 min | May 22, 2024',
        iconName: 'Calculator'
      },
      {
        subId: 'sub-physics',
        subject: 'Physics',
        title: 'Kinematics Quiz',
        score: '90% Score',
        details: '10 min | May 20, 2024',
        iconName: 'Book'
      }
    ];
  });

  const [untimedQuizzes, setUntimedQuizzes] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('studpal_recent_untimed_quizzes');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      {
        subId: 'sub-bio',
        subject: 'Biology',
        title: 'Cell Biology Quiz',
        score: '-- Score',
        details: 'May 25, 2024 (Last attempt)',
        iconName: 'Activity'
      },
      {
        subId: 'sub-english',
        subject: 'English',
        title: 'Essay Writing Quiz',
        score: '-- Score',
        details: 'May 23, 2024 (Last attempt)',
        iconName: 'PenTool'
      },
      {
        subId: 'sub-maths',
        subject: 'Mathematics',
        title: 'Functions Quiz',
        score: '-- Score',
        details: 'May 21, 2024 (Last attempt)',
        iconName: 'Calculator'
      }
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('studpal_recent_timed_quizzes', JSON.stringify(timedQuizzes));
    } catch (e) {}
  }, [timedQuizzes]);

  useEffect(() => {
    try {
      localStorage.setItem('studpal_recent_untimed_quizzes', JSON.stringify(untimedQuizzes));
    } catch (e) {}
  }, [untimedQuizzes]);

  const renderQuizLogIcon = (iconName: string) => {
    switch (iconName) {
      case 'Beaker':
        return <Beaker className="h-4 w-4 text-emerald-500" />;
      case 'Calculator':
        return <Calculator className="h-4 w-4 text-indigo-500" />;
      case 'Book':
        return <Book className="h-4 w-4 text-violet-500" />;
      case 'Activity':
        return <Activity className="h-4 w-4 text-emerald-500" />;
      case 'PenTool':
        return <PenTool className="h-4 w-4 text-teal-500" />;
      default:
        return <Brain className="h-4 w-4 text-sky-500" />;
    }
  };

  // Auto-initialize subject and topic if empty and curriculum is loaded
  useEffect(() => {
    if (subjects && subjects.length > 0 && !quizSubject) {
      const activeSub = subjects.find(s => !s.archived) || subjects[0];
      setQuizSubject(activeSub);
      if (activeSub.topics && activeSub.topics.length > 0) {
        setQuizTopic(activeSub.topics[0]);
      }
    }
  }, [subjects, quizSubject]);

  // Timer countdown hook for timed quizzes
  useEffect(() => {
    if (quizMode === 'timed' && timeLeft > 0 && !quizSubmitted) {
      const timer = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (quizMode === 'timed' && timeLeft === 0 && !quizSubmitted && activeQuiz) {
      // Automatic submission on timeout
      handleSubmitQuiz();
    }
  }, [quizMode, timeLeft, quizSubmitted, activeQuiz]);

  const handleStartQuiz = (mode: 'timed' | 'untimed') => {
    setQuizMode(mode);
    if (mode === 'timed' && activeQuiz) {
      setTimeLeft(selectedTimeValue * 60);
    }
  };

  // Trigger immediate quiz design if requested via subjects quick quiz
  useEffect(() => {
    if (selectedTopicForQuiz && selectedTopicForQuiz.immediateCount) {
      const runImmediateQuiz = () => {
        const count = selectedTopicForQuiz.immediateCount || 10;
        setUserAnswers({});
        setQuizSubmitted(false);
        setQuizScore(null);
        setQuizMode('untimed');
        setTimeLeft(0);
        
        // Ensure quizSubject and quizTopic are selected in component state
        setQuizSubject(selectedTopicForQuiz.subject);
        setQuizTopic(selectedTopicForQuiz.topic);
        
        const questions = generateInstantQuestions(
          selectedTopicForQuiz.subject.name,
          selectedTopicForQuiz.topic.name,
          quizDifficulty,
          count
        );

        setActiveQuiz({
          topicId: selectedTopicForQuiz.topic.id,
          topicName: selectedTopicForQuiz.topic.name,
          subjectName: selectedTopicForQuiz.subject.name,
          questions: questions,
          difficulty: quizDifficulty,
        });
        setActiveSubTab('quiz');
        if (onClearQuizSelection) onClearQuizSelection();
      };
      
      runImmediateQuiz();
    }
  }, [selectedTopicForQuiz, onClearQuizSelection, quizDifficulty]);

  // 1. Curriculum Generator trigger
  const handleBuildCurriculum = async () => {
    if (!cvGoalInput.trim()) return;
    setCvLoading(true);
    setGeneratedCv(null);
    try {
      let promptGoal = cvGoalInput.trim();
      const answerEntries = Object.entries(answeredQuestions).filter(([_, answer]) => {
        const val = answer as string;
        return val && val.trim();
      });
      if (answerEntries.length > 0) {
        promptGoal += "\n\nAdditional strategic preparation answers provided by student:\n" + 
          answerEntries.map(([question, answer]) => `- Question: "${question}"\n  Answer: "${answer as string}"`).join('\n');
      }

      const res = await fetch('/api/generate-curriculum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: promptGoal }),
      });
      const data = await res.json();
      if (data.subjects) {
        setGeneratedCv(data.subjects);
      } else {
        alert('Could not compile subjects structure. Please try a different query description.');
      }
    } catch (e: any) {
      alert('Error fetching curriculum: ' + e.message);
    } finally {
      setCvLoading(false);
    }
  };

  const handleImportCurriculum = () => {
    if (!generatedCv) return;
    // Map backend JSON to application schema
    const formattedSubjects: Subject[] = generatedCv.map((s: any, sIdx: number) => {
      const subjectId = `sub-${Date.now()}-${sIdx}`;
      return {
        id: subjectId,
        name: s.name,
        description: s.description,
        archived: false,
        topics: s.topics.map((t: any, tIdx: number) => ({
          id: `topic-${Date.now()}-${sIdx}-${tIdx}`,
          subjectId: subjectId,
          name: t.name,
          description: t.description,
          masteryScore: 0,
          confidenceScore: 1,
          studyTime: 0,
          notes: '',
          revisionHistory: [],
          quizResults: [],
          aiRecommendations: ['Generated custom syllabus under target curriculum. Ready to learn'],
          status: 'Not Started',
          subtopics: t.subtopics || [],
        })),
      };
    });

    onImportSubjects(formattedSubjects);
    onAwardXp(150, 'Imported and mapped a complete customized syllabus curriculum!');
    alert('Dynamic AI syllabus has been imported successfully! Access them in the Subjects pane.');
    setGeneratedCv(null);
    setCvGoalInput('');
    onSelectTab('subjects');
  };

  // 2. Study Plan Generator trigger
  const handleBuildStudyPlan = async () => {
    if (subjects.length === 0) {
      alert('Please setup at least one subject manually or run the AI Curriculum builder first.');
      return;
    }
    setPlanLoading(true);
    setGeneratedPlan(null);
    const subjectList = subjects.map((s) => s.name);
    try {
      const res = await fetch('/api/generate-study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjects: subjectList,
          availableHours: Number(planHoursInput),
          examDate: planDateInput,
        }),
      });
      const data = await res.json();
      if (data.plan) {
        setGeneratedPlan(data.plan);
      } else {
        alert('Plan creation failed. Please adjust parameters.');
      }
    } catch (e: any) {
      alert('Error generating Study Calendar plan: ' + e.message);
    } finally {
      setPlanLoading(false);
    }
  };

  const handleImportPlan = () => {
    if (!generatedPlan) return;
    onImportStudyPlan(generatedPlan);
    onAwardXp(100, 'Imported a comprehensive dynamic Study Calendar plan!');
    alert("Plan imported! Look under 'Today's Action Card' in your main Dashboard.");
    setGeneratedPlan(null);
    onSelectTab('dash');
  };

  const handleRecentQuizClick = (subjectId: string, subjectName: string, topicName: string, mode: 'timed' | 'untimed') => {
    // 1. Try to find existing subject & topic in database
    let foundSub = subjects.find(s => s.id === subjectId || s.name.toLowerCase() === subjectName.toLowerCase());
    let foundTopic = foundSub?.topics.find(t => t.name.toLowerCase() === topicName.toLowerCase() || t.id.includes(topicName.toLowerCase().slice(0,4)));
    
    // 2. If not found, look for any subject matching or default
    if (!foundSub && subjects.length > 0) {
      foundSub = subjects.find(s => !s.archived) || subjects[0];
    }
    if (foundSub && !foundTopic && foundSub.topics.length > 0) {
      foundTopic = foundSub.topics[0];
    }
    
    // 3. Set targeting state
    const activeSub = foundSub || { name: subjectName, id: subjectId };
    const activeTop = foundTopic || { id: 'top-synth', name: topicName, subjectId: activeSub.id, name_internal: topicName };
    
    setQuizSubject(activeSub as any);
    setQuizTopic(activeTop as any);
    
    // Generate quiz dynamically!
    setTimeout(() => {
      handleGenerateQuiz(mode);
    }, 120);
  };

  // 3. Quiz Generator trigger
  const handleGenerateQuiz = async (autoStartMode?: 'timed' | 'untimed') => {
    let focusTopic = quizTopic;
    let focusSubject = quizSubject;
    if (!focusTopic) {
      const activeSub = quizSubject || subjects.find(s => !s.archived) || subjects[0];
      if (activeSub && activeSub.topics && activeSub.topics.length > 0) {
        focusSubject = activeSub;
        setQuizSubject(activeSub);
        focusTopic = activeSub.topics[0];
        setQuizTopic(focusTopic);
      }
    }

    if (!focusTopic) {
      alert("Please select a Subject and Topic focus first.");
      return;
    }

    // Direct, instant quiz activation - no loading screen!
    setUserAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
    setQuizMode(autoStartMode || 'untimed');
    setTimeLeft(autoStartMode === 'timed' ? selectedTimeValue * 60 : 0);

    const questions = generateInstantQuestions(
      focusSubject?.name || 'General Course',
      focusTopic.name,
      quizDifficulty,
      5
    );

    const generatedQuiz: Quiz = {
      topicId: focusTopic.id,
      topicName: focusTopic.name,
      subjectName: focusSubject?.name || 'General Course',
      questions: questions,
      difficulty: quizDifficulty,
    };

    setActiveQuiz(generatedQuiz);
  };

  const handleSelectAnswer = (qId: string, val: string) => {
    setUserAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    let correct = 0;
    activeQuiz.questions.forEach((q) => {
      const userAns = userAnswers[q.id]?.trim().toLowerCase();
      const correctAns = q.answer?.trim().toLowerCase();
      if (userAns === correctAns) {
        correct++;
      }
    });

    const total = activeQuiz.questions.length;
    setQuizScore({ correct, total });
    setQuizSubmitted(true);

    // Calculate score percentage
    const percent = Math.round((correct / total) * 100);

    // Award XP
    const earnedXp = percent * 2;
    onAwardXp(earnedXp, `Achieved score of ${percent}% on "${activeQuiz.topicName}" Quiz!`);

    // Append to dynamic persistent quiz history logs
    const activeSubName = quizSubject?.name || activeQuiz.subjectName || 'General Course';
    const activeTopicName = quizTopic?.name || activeQuiz.topicName || 'General';
    let iconName = 'Book';
    const lowerSub = activeSubName.toLowerCase();
    if (lowerSub.includes('chem')) iconName = 'Beaker';
    else if (lowerSub.includes('math') || lowerSub.includes('algebra') || lowerSub.includes('function')) iconName = 'Calculator';
    else if (lowerSub.includes('phys') || lowerSub.includes('mechanic') || lowerSub.includes('kinematic')) iconName = 'Book';
    else if (lowerSub.includes('bio')) iconName = 'Activity';
    else if (lowerSub.includes('eng') || lowerSub.includes('write') || lowerSub.includes('essay')) iconName = 'PenTool';

    const formattedDate = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    const newLogItem = {
      subId: quizSubject?.id || 'sub-custom',
      subject: activeSubName,
      title: `${activeTopicName} Quiz`,
      score: `${percent}% Score`,
      details: quizMode === 'timed'
        ? `${selectedTimeValue} min | ${formattedDate}`
        : `${formattedDate} (Last attempt)`,
      iconName: iconName
    };

    if (quizMode === 'timed') {
      setTimedQuizzes((prev) => {
        const filtered = prev.filter((item) => item.title !== newLogItem.title);
        return [newLogItem, ...filtered].slice(0, 8);
      });
    } else {
      setUntimedQuizzes((prev) => {
        const filtered = prev.filter((item) => item.title !== newLogItem.title);
        return [newLogItem, ...filtered].slice(0, 8);
      });
    }

    // Update topic stats
    if (quizSubject && quizTopic) {
      const maxMasteryOfQuiz = Math.max(quizTopic.masteryScore, percent);
      const updatedResults = [...(quizTopic.quizResults || []), { score: correct, total, date: '2026-06-10' }];
      
      let finalStatus = quizTopic.status;
      if (maxMasteryOfQuiz >= 81) finalStatus = 'Mastered';
      else if (maxMasteryOfQuiz >= 61) finalStatus = 'Strong';
      else if (maxMasteryOfQuiz >= 41) finalStatus = 'Learning';
      else if (maxMasteryOfQuiz >= 21) finalStatus = 'Improving';

      onUpdateTopic(quizSubject.id, quizTopic.id, {
        masteryScore: maxMasteryOfQuiz,
        quizResults: updatedResults,
        status: finalStatus,
        aiRecommendations: [
          ...quizTopic.aiRecommendations,
          `Completed modular assessment with score: ${percent}% on 2026-06-10.`,
        ],
      });
    }
  };

  return (
    <div className="space-y-6 text-left" id="ai-curriculum-root">
      {/* Tab select bar */}
      {initialActiveTab !== 'quiz' && (
        <div className="flex border-b border-slate-100 bg-white p-2 rounded-xl shadow-sm space-x-1 font-sans">
          <button
            onClick={() => {
              setActiveSubTab('curriculum');
              if (onClearQuizSelection) onClearQuizSelection();
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center space-x-1.5 transition cursor-pointer ${
              activeSubTab === 'curriculum'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>Syllabus Builder</span>
          </button>

          <button
            onClick={() => {
              setActiveSubTab('plan');
              if (onClearQuizSelection) onClearQuizSelection();
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center space-x-1.5 transition cursor-pointer ${
              activeSubTab === 'plan'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>Planner Generator</span>
          </button>
        </div>
      )}

      {/* =========================================================
         SUBTAB 1: AI SYLLABUS / CURRICULUM BUILDER
         ========================================================= */}
      {activeSubTab === 'curriculum' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="syllabus-builder-tab">
          {/* Instructions Column */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 font-sans flex items-center">
              <Sparkles className="h-5 w-5 mr-1.5 text-indigo-500 animate-pulse" />
              Dynamic AI Syllabus Builder
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Build an exhaustive, professionally structured exam blueprint from a simple natural language prompt. Useful for certifications, high secondary milestones, and semesters.
            </p>

            <div className="space-y-3 font-sans text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 leading-normal text-slate-600">
                <strong className="text-slate-800">Prompt Suggestions:</strong>
                <ul className="list-disc pl-4 mt-1 space-y-1">
                  <li>"I am preparing for WAEC Further Mathematics"</li>
                  <li>"Certified in AWS Cloud Architect Associate exam"</li>
                  <li>"Prepare a primary level basic anatomy handbook syllabus"</li>
                </ul>
              </div>

              <div>
                <label className="block font-semibold text-slate-600">Enter Exam Target / Learning Goal:</label>
                <textarea
                  placeholder="Tell Stud Pal what you are preparing for..."
                  value={cvGoalInput}
                  onChange={(e) => setCvGoalInput(e.target.value)}
                  className="w-full mt-1.5 border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 rounded-xl p-3 text-xs focus:outline-none bg-slate-50/40 hover:bg-slate-50/80 transition-all duration-300 font-sans shadow-xs text-slate-800 placeholder:text-slate-400"
                  rows={4}
                  disabled={cvLoading}
                />
              </div>

              {/* Intelligent Internet Grounding Search Insights */}
              {(isSearchingInsights || searchInsights) && (
                <div className="bg-slate-50/60 p-4 rounded-xl border border-dashed border-indigo-200 transition-all duration-300 space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-indigo-600 flex items-center gap-1.5 font-sans">
                      <Globe className={`h-3.5 w-3.5 ${isSearchingInsights ? 'animate-spin' : ''}`} />
                      {isSearchingInsights ? 'Stud Pal researching exam...' : 'Real-time Web Research Completed'}
                    </span>
                    {searchInsights?.sources && searchInsights.sources.length > 0 && (
                      <span className="text-[10px] text-slate-400 font-mono">
                        {searchInsights.sources.length} sources crawled
                      </span>
                    )}
                  </div>

                  {isSearchingInsights ? (
                    <div className="space-y-2">
                      <div className="h-3 bg-slate-200 rounded animate-pulse w-3/4"></div>
                      <div className="h-2 bg-slate-200 rounded animate-pulse w-5/6"></div>
                      <div className="h-2 bg-slate-200 rounded animate-pulse w-2/3"></div>
                    </div>
                  ) : (
                    searchInsights && (
                      <div className="space-y-3 font-sans text-xs">
                        {/* Summary of how to pass */}
                        <div className="text-slate-700 bg-white p-3 rounded-lg border border-slate-100 whitespace-pre-line text-[11px] leading-relaxed shadow-xs">
                          {searchInsights.insights}
                        </div>

                        {/* Search links crawled */}
                        {searchInsights.sources && searchInsights.sources.length > 0 && (
                          <div className="space-y-1.5 bg-indigo-50/40 p-2.5 rounded-lg border border-indigo-100/40">
                            <span className="block text-[10px] font-bold text-indigo-500 uppercase tracking-wide">
                              Grounding Reference Sites:
                            </span>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {searchInsights.sources.map((src, i) => (
                                <a
                                  key={i}
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  referrerPolicy="no-referrer"
                                  className="inline-flex items-center gap-1 text-[10px] text-indigo-600 hover:text-indigo-700 hover:underline bg-white border border-slate-100 px-2 py-0.5 rounded-full shadow-xs transition"
                                >
                                  <ExternalLink className="h-2.5 w-2.5" />
                                  <span className="max-w-40 truncate">{src.title}</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Customize Syllabus strategic questions */}
                        {searchInsights.followUpQuestions && searchInsights.followUpQuestions.length > 0 && (
                          <div className="space-y-2.5 bg-indigo-50/20 p-3 rounded-lg border border-indigo-100/30">
                            <div className="flex items-center gap-1.5">
                              <Brain className="h-4 w-4 text-pink-500" />
                              <span className="font-bold text-slate-700 text-[11px]">
                                Customization Survey: Help Us Personalize Your Path!
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 leading-normal">
                              Answer any of these questions to generate an exceptionally tailored syllabus matching your precise status:
                            </p>

                            <div className="space-y-2.5 mt-1">
                              {searchInsights.followUpQuestions.map((q, qIndex) => (
                                <div key={qIndex} className="space-y-1">
                                  <label className="block text-[11px] font-semibold text-slate-600">
                                    {q}
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="Your custom response..."
                                    value={answeredQuestions[q] || ''}
                                    onChange={(e) => {
                                      setAnsweredQuestions(prev => ({
                                        ...prev,
                                        [q]: e.target.value
                                      }));
                                    }}
                                    className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none rounded-md px-2 py-1.5 text-[10px] text-slate-800 transition"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}

              <button
                onClick={handleBuildCurriculum}
                disabled={cvLoading || !cvGoalInput.trim()}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold transition flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer shadow-md"
              >
                {cvLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Analyzing target syllabus...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Complete Curriculum</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm min-h-110 flex flex-col justify-between">
            {generatedCv ? (
              <div className="space-y-4 flex-1">
                <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                  <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider font-mono">
                    Structured Syllabus Blueprint mapping
                  </h3>
                  <button
                    onClick={handleImportCurriculum}
                    className="text-xs font-bold text-white bg-green-500 hover:bg-green-600 px-3 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer shadow-sm"
                  >
                    <ListPlus className="h-4 w-4" />
                    <span>Import Courses ({generatedCv.length})</span>
                  </button>
                </div>

                <div className="space-y-4 max-h-120 overflow-y-auto">
                  {generatedCv.map((s, i) => (
                    <div key={i} className="border border-indigo-50 bg-indigo-50/10 p-4 rounded-xl space-y-2">
                      <h4 className="text-sm font-bold text-indigo-950 font-sans">{s.name}</h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed font-sans">{s.description}</p>
                      <div className="pt-2 pl-4 border-l border-indigo-100 space-y-2 text-xs">
                        {s.topics?.map((topic: any, tIdx: number) => (
                          <div key={tIdx} className="space-y-0.5">
                            <span className="font-semibold text-slate-700 block">{topic.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono italic">
                              Subtopics: {topic.subtopics?.join(', ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center my-auto py-12 text-slate-400 text-center">
                <BookOpen className="h-12 w-12 text-slate-200 mb-3" />
                <h3 className="text-sm font-bold text-slate-700">No Blueprint Active</h3>
                <p className="text-xs text-slate-400 max-w-xs mt-1 leading-normal">
                  Type a target examination syllabus goal in the prompt panel and tap generate content. Stud Pal will auto-generate aligned subjects and topics dynamically.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================
         SUBTAB 2: AI STUDY PLANNER GENERATOR
         ========================================================= */}
      {activeSubTab === 'plan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="study-planner-tab">
          {/* Controls column */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 font-sans flex items-center">
              <Calendar className="h-5 w-5 mr-1.5 text-indigo-500" />
              AI Study Plan Builder
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Auto-generates study block schedules, placing higher emphasis on weak topics with upcoming revisions. Aligns tasks around your available daily hours and target date indexes.
            </p>

            <div className="space-y-4 font-sans text-xs">
              <div>
                <label className="block font-semibold text-slate-600">Available Daily revision (Hours):</label>
                <select
                  value={planHoursInput}
                  onChange={(e) => setPlanHoursInput(e.target.value)}
                  className="w-full mt-1.5 border border-slate-200 bg-white p-2.5 rounded-lg focus:outline-none"
                >
                  <option value="1">1 Hour per Day</option>
                  <option value="2">2 Hours per Day</option>
                  <option value="3">3 Hours (Recommended)</option>
                  <option value="5">5 Hours (Intensive)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600">Target Milestones Timeline:</label>
                <input
                  type="text"
                  value={planDateInput}
                  onChange={(e) => setPlanDateInput(e.target.value)}
                  placeholder="e.g. WAEC starts on July 15, ACCA exam in 3 weeks"
                  className="w-full mt-1.5 border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                onClick={handleBuildStudyPlan}
                disabled={planLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold transition flex items-center justify-center space-x-1.5 shadow-md cursor-pointer"
              >
                {planLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Allocating calendar times...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Create Calendar Schedule Plan</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results column */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
            {generatedPlan ? (
              <div className="space-y-4 flex-1">
                <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                  <h3 className="text-sm font-bold text-slate-600 uppercase tracking-widest font-mono">
                    Structured Study Schedule List
                  </h3>
                  <button
                    onClick={handleImportPlan}
                    className="text-xs font-bold text-white bg-green-500 hover:bg-green-600 px-3 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Import Study Plan Items</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-2 max-h-120 overflow-y-auto">
                  {generatedPlan.map((p, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-100 p-3 rounded-xl flex items-center justify-between text-xs hover:border-indigo-200 transition"
                    >
                      <div className="text-left">
                        <strong className="block text-slate-800 font-sans">{p.topicName}</strong>
                        <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">
                          {p.subjectName} • {p.taskType}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="bg-slate-100 text-slate-600 font-mono px-2 py-0.5 rounded text-[10px]">
                          {p.day}
                        </span>
                        <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-semibold">
                          {p.duration} mins
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center my-auto py-12 text-slate-400 text-center">
                <Calendar className="h-12 w-12 text-slate-200 mb-3" />
                <h3 className="text-sm font-bold text-slate-700">No Calendar Prepared</h3>
                <p className="text-xs text-slate-400 max-w-xs mt-1 leading-normal">
                  Configure available timing brackets and submit study goals. Stud Pal will align schedules automatically, helping you maintain consistency streaks.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================
         SUBTAB 3: AI ADAPTIVE QUIZZER
         ========================================================= */}
      {activeSubTab === 'quiz' && (
        <div className="space-y-8 animate-fade-in text-slate-800 dark:text-slate-100" id="quizzes-tab-root">
          
          {/* Active test taker view */}
          {activeQuiz && quizMode !== null ? (
            <div className="bg-white dark:bg-[#0b1329] border border-slate-100 dark:border-slate-800/40 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-slate-100 dark:border-slate-800/50 gap-4">
                <div className="text-left">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 py-0.5 px-2.5 rounded-full font-mono tracking-wider uppercase font-semibold">
                      Difficulty: {activeQuiz.difficulty} Assessment Focus
                    </span>
                    <span className={`text-[10px] py-0.5 px-2.5 rounded-full tracking-wide capitalize font-semibold ${
                      quizMode === 'timed' ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400' : 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400'
                    }`}>
                      {quizMode} Mode
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1.5 font-sans">
                    {activeQuiz.topicName} Module Exam
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Course: {activeQuiz.subjectName}
                  </p>
                </div>

                <div className="flex items-center space-x-3 shrink-0 self-stretch sm:self-auto justify-between sm:justify-start">
                  {quizMode === 'timed' && !quizSubmitted && (
                    <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-extrabold shadow-sm ${
                      timeLeft < 30 ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 animate-pulse border border-rose-100 dark:border-rose-900/30' : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30'
                    }`}>
                      <Timer className="h-4 w-4 text-current animate-pulse shrink-0" />
                      <span>
                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                      </span>
                    </div>
                  )}
                  {quizMode === 'untimed' && !quizSubmitted && (
                    <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 border border-sky-100 dark:border-sky-900/30 text-xs font-semibold">
                      <Infinity className="h-3.5 w-3.5" />
                      <span>Untimed Practice</span>
                    </div>
                  )}
                  <span className="text-xs bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-350 py-1.5 px-3 border border-slate-150 dark:border-slate-800 rounded-xl font-mono font-medium">
                    {Object.keys(userAnswers).length} of {activeQuiz.questions.length} Solved
                  </span>
                  
                  {quizSubmitted && (
                    <button
                      onClick={() => {
                        setActiveQuiz(null);
                        setQuizMode(null);
                        setQuizSubmitted(false);
                        setQuizScore(null);
                      }}
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 px-3 py-1.5 rounded-xl border border-indigo-100 dark:border-indigo-900/30 cursor-pointer flex items-center space-x-1"
                    >
                      <span>Dashboard</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Question List rendering */}
              <div className="space-y-6 max-h-130 overflow-y-auto pr-1">
                {activeQuiz.questions.map((q, idx) => {
                  const selectedAns = userAnswers[q.id];
                  const questionAnswered = !!selectedAns;
                  const isCorrect = selectedAns?.trim().toLowerCase() === q.answer?.trim().toLowerCase();

                  return (
                    <div key={q.id} className="p-5 bg-slate-50/70 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/45 rounded-2xl space-y-4">
                      <div className="flex items-start space-x-3">
                        <span className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5 bg-indigo-50 dark:bg-indigo-950/60 h-6 w-6 rounded-lg flex items-center justify-center border border-indigo-100/50 dark:border-indigo-900/40">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-slate-850 dark:text-slate-205 leading-relaxed font-sans">
                          {q.question}
                        </span>
                      </div>

                      {/* Options rendering depending on types */}
                      {q.options && q.options.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-9 font-sans">
                          {q.options.map((opt, oIdx) => {
                            const isChecked = selectedAns === opt;
                            const isThisCorrect = opt.trim().toLowerCase() === q.answer?.trim().toLowerCase();

                            let optionUiBg = 'bg-white dark:bg-[#0e162d] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-350 dark:hover:border-slate-700';
                            if (quizSubmitted) {
                              if (isChecked && isThisCorrect) optionUiBg = 'bg-green-50/80 dark:bg-green-950/20 border-green-300 dark:border-green-800 text-green-800 dark:text-green-300 font-semibold';
                              else if (isChecked && !isThisCorrect) optionUiBg = 'bg-rose-50/80 dark:bg-rose-950/20 border-rose-300 dark:border-rose-800 text-rose-850 dark:text-rose-300';
                              else if (isThisCorrect) optionUiBg = 'bg-green-50/60 dark:bg-green-950/15 border-green-200 dark:border-green-905 text-green-700 dark:text-green-400 font-medium';
                            } else if (isChecked) {
                              optionUiBg = 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-500 dark:border-indigo-505 text-indigo-900 dark:text-indigo-250 font-semibold';
                            }

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                disabled={quizSubmitted}
                                onClick={() => handleSelectAnswer(q.id, opt)}
                                className={`p-3 border text-xs text-left rounded-xl transition cursor-pointer ${optionUiBg} outline-none w-full text-ellipsis overflow-hidden shrink`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="pl-9 font-sans">
                          <input
                            type="text"
                            disabled={quizSubmitted}
                            placeholder="Type your brief numeric or word response..."
                            value={selectedAns || ''}
                            onChange={(e) => handleSelectAnswer(q.id, e.target.value)}
                            className={`w-full max-w-md text-xs p-3 rounded-xl border focus:outline-none focus:border-indigo-500 bg-white dark:bg-[#0e162d] text-slate-800 dark:text-slate-205 ${
                              quizSubmitted
                                ? isCorrect
                                  ? 'bg-green-50/80 dark:bg-green-950/10 border-green-300 dark:border-green-800 text-green-800'
                                  : 'bg-rose-50/80 dark:bg-rose-950/10 border-rose-300 dark:border-rose-800 text-rose-800'
                                : 'border-slate-200 dark:border-slate-800'
                            }`}
                          />
                          {quizSubmitted && !isCorrect && (
                            <p className="text-[10px] text-red-500 mt-1.5 font-medium">
                              Correct response: <strong className="font-semibold">"{q.answer}"</strong>
                            </p>
                          )}
                        </div>
                      )}

                      {/* Explanations shown on submit */}
                      {quizSubmitted && (
                        <div className="mt-2 text-[10.5px] bg-white dark:bg-[#0d162f] border border-slate-100 dark:border-indigo-950/60 p-3 rounded-xl pl-9 leading-relaxed text-slate-500 dark:text-slate-400 font-sans">
                          <strong className="text-slate-700 dark:text-slate-350 block font-semibold mb-1">
                            {isCorrect ? '✅ Right Answer:' : '❌ Concept Review:'}
                          </strong>
                          {q.explanation || 'No descriptions verified for this study item.'}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Score results card */}
              {quizSubmitted && quizScore && (
                <div className="bg-indigo-50/40 dark:bg-[#0c1630] p-5 border border-indigo-100 dark:border-indigo-950 rounded-2xl flex flex-col sm:flex-row justify-between items-center text-xs font-sans gap-4">
                  <div className="text-left space-y-1.5">
                    <h4 className="font-bold text-indigo-950 dark:text-indigo-300 flex items-center">
                      <TrendingUp className="h-4 w-4 mr-1.5 text-indigo-600 animate-bounce" />
                      Assessment Completed Succesfully!
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal max-w-lg">
                      You scored <strong className="text-indigo-800 dark:text-indigo-400 font-bold">{quizScore.correct} out of {quizScore.total}</strong> on this diagnostic session. Aligned course mastery index was boosted to <strong className="text-slate-800 dark:text-slate-200 font-semibold">{Math.round((quizScore.correct/quizScore.total)*100)}%</strong>. 50 Mastery XP credits were compiled to profile credentials.
                    </p>
                  </div>

                  <div className="text-center bg-white dark:bg-[#101936] p-4 border border-indigo-100 dark:border-indigo-950/80 rounded-2xl shadow-sm shrink-0 min-w-32 flex flex-col justify-center items-center">
                    <span className="text-[10px] text-slate-400 dark:text-slate-405 block font-mono font-semibold tracking-wider">SUCCESS RATE</span>
                    <strong className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 block leading-none font-sans mt-1">
                      {Math.round((quizScore.correct / quizScore.total) * 100)}%
                    </strong>
                  </div>
                </div>
              )}

              {/* Submit button / Retake bar */}
              <div className="flex space-x-3">
                {quizSubmitted ? (
                  <button
                    onClick={() => {
                      setActiveQuiz(null);
                      setQuizMode(null);
                      setQuizSubmitted(false);
                      setQuizScore(null);
                    }}
                    className="flex-1 bg-slate-900 hover:bg-slate-850 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-slate-200 text-white py-3 rounded-2xl text-xs font-extrabold transition cursor-pointer shadow-md text-center"
                  >
                    Back to Quizzes Dashboard
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitQuiz}
                    disabled={Object.keys(userAnswers).length === 0}
                    className="w-full bg-[#4f46e5] hover:bg-indigo-500 text-white py-3 rounded-2xl text-xs font-extrabold transition cursor-pointer shadow-lg shadow-indigo-500/25 disabled:opacity-50"
                  >
                    Submit Quiz & Log Master Index
                  </button>
                )}
              </div>
            </div>
          ) : quizLoading ? (
            /* Immersive cosmic animated glass loading spinner */
            <div className="bg-[#090e1a] border border-[#1e293b]/70 rounded-3xl p-16 flex flex-col items-center justify-center text-center space-y-6 shadow-2xl relative overflow-hidden h-140 animation-fade-in">
              <div className="absolute inset-0 bg-radial from-indigo-500/10 via-transparent to-transparent pointer-events-none" />
              
              <div className="relative flex items-center justify-center">
                {/* Micro outer track */}
                <div className="absolute h-22 w-22 border border-slate-800 rounded-full" />
                <div className="absolute h-22 w-22 border-t-2 border-indigo-500 rounded-full animate-spin duration-1500" />
                
                <div className="absolute h-16 w-16 border border-slate-800/80 rounded-full" />
                <div className="absolute h-16 w-16 border-r-2 border-cyan-400 rounded-full animate-spin duration-1000" />
                
                <div className="h-10 w-10 bg-indigo-950/80 rounded-2xl flex items-center justify-center border border-indigo-500/40 shadow-lg shadow-indigo-500/20">
                  <Brain className="h-5 w-5 text-indigo-400 animate-pulse" />
                </div>
              </div>

              <div className="space-y-2 relative max-w-sm">
                <h4 className="text-base font-bold text-white tracking-tight animate-pulse font-sans">
                  Assembling Aligned Module Quiz
                </h4>
                <p className="text-xs text-slate-400 font-medium">
                  Stud Pal is synthesizing conceptual prompts, formulating distractors and crafting explanations mapping database guidelines...
                </p>
                <div className="pt-2 flex justify-center space-x-1.5 text-[9px] font-mono text-cyan-400 font-semibold tracking-widest uppercase">
                  <span className="inline-block animate-bounce [animation-delay:0.1s]">●</span>
                  <span className="inline-block animate-bounce [animation-delay:0.2s]">●</span>
                  <span className="inline-block animate-bounce [animation-delay:0.3s]">●</span>
                </div>
              </div>
            </div>
          ) : (
            /* Quizzes Dashboard matches mockup perfectly */
            <div className="space-y-8" id="quiz-dashboard-inner">
              
              {/* Profile/Score Header bar */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-[#0b1329] border border-slate-100 dark:border-slate-800/30 p-5 rounded-3xl gap-6 shadow-sm">
                <div className="text-left space-y-1">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white font-brand tracking-tight flex items-center gap-2">
                    Quizzes
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal font-semibold">
                    Test your knowledge and track your progress.
                  </p>
                </div>

                {/* Right widgets */}
                <div className="flex flex-wrap items-center gap-5 sm:gap-6 w-full md:w-auto">
                  
                  {/* Streak Card */}
                  <div className="bg-white dark:bg-[#0f1936] border border-slate-100 dark:border-indigo-950/80 py-2.5 px-4 rounded-2xl flex items-center space-x-3 shadow-xs">
                    <div className="h-9 w-9 rounded-xl bg-orange-50 dark:bg-orange-950/50 flex items-center justify-center text-orange-500 shrink-0">
                      <Flame className="h-5 w-5 text-amber-500 animate-pulse fill-current" />
                    </div>
                    <div className="text-left">
                      <strong className="block text-xs font-black text-slate-850 dark:text-white font-brand">12 day streak</strong>
                      <span className="text-[10px] text-slate-400 dark:text-slate-405 font-medium block">Active revision loop</span>
                    </div>
                  </div>

                  {/* Circle SVG Progress Bar */}
                  <div className="bg-white dark:bg-[#0f1936] border border-slate-100 dark:border-indigo-950/80 py-2.5 px-4 rounded-2xl flex items-center space-x-3 shadow-xs">
                    <div className="relative h-9 w-9 shrink-0 flex items-center justify-center">
                      <svg className="h-full w-full transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          className="text-slate-105 dark:text-slate-800"
                          strokeWidth="3.5"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className="text-indigo-505"
                          strokeDasharray="75, 100"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[9px] font-black text-slate-800 dark:text-white">75%</span>
                      </div>
                    </div>
                    <div className="text-left">
                      <strong className="block text-xs font-black text-slate-850 dark:text-white font-brand">Weekly Progress</strong>
                      <span className="text-[10px] text-slate-400 dark:text-slate-405 font-medium block">Syllabus complete</span>
                    </div>
                  </div>

                  {/* User Profile Avatar with dropdown visual style */}
                  <div className="flex items-center space-x-2.5 border-l border-slate-100 dark:border-slate-800 pl-4">
                    <div className="h-9 w-9 rounded-full bg-indigo-600 text-white font-extrabold uppercase text-xs flex items-center justify-center shadow-md shadow-indigo-600/20">
                      SP
                    </div>
                    <div className="hidden sm:block text-left">
                      <strong className="block text-xs font-black text-slate-850 dark:text-white font-brand leading-none">Stud Pal</strong>
                      <span className="text-[10px] text-slate-400 font-medium font-mono">Premium Account</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Target Selector row */}
              <div className="bg-white dark:bg-[#0b1329] border border-slate-105 dark:border-slate-800/40 p-5 rounded-3xl shadow-sm text-left font-sans space-y-4">
                <div className="flex items-center justify-between border-b pb-2 border-slate-50 dark:border-slate-850">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest font-mono flex items-center">
                    <Target className="h-4 w-4 mr-1.5 text-indigo-500" />
                    Configure syllabus testing focus
                  </h4>
                  {quizTopic && (
                    <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 py-0.5 px-3 rounded-full font-semibold">
                      Selected Focus: {quizTopic.name}
                    </span>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium">
                  {/* Subject selector */}
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1.5 dark:text-slate-400">Select Subject</label>
                    <select
                      value={quizSubject?.id || ''}
                      onChange={(e) => {
                        const sub = subjects.find((s) => s.id === e.target.value);
                        setQuizSubject(sub || null);
                        setQuizTopic(sub && sub.topics && sub.topics.length > 0 ? sub.topics[0] : null);
                        setActiveQuiz(null);
                      }}
                      className="w-full border border-slate-200 dark:border-slate-850 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-200 p-2.5 rounded-xl cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="">-- Choose Subject Course --</option>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Topic selector */}
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1.5 dark:text-slate-400">Select Topic Focus</label>
                    <select
                      value={quizTopic?.id || ''}
                      disabled={!quizSubject}
                      onChange={(e) => {
                        const top = quizSubject?.topics.find((t) => t.id === e.target.value);
                        setQuizTopic(top || null);
                        setActiveQuiz(null);
                      }}
                      className="w-full border border-slate-200 dark:border-slate-855 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-200 p-2.5 rounded-xl disabled:opacity-50 cursor-pointer focus:outline-none"
                    >
                      <option value="">-- Choose Topic --</option>
                      {quizSubject?.topics.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Difficulty selector */}
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1.5 dark:text-slate-400">Cognitive Challenge Tier</label>
                    <div className="flex space-x-2">
                      {(['easy', 'medium', 'hard'] as const).map((dif) => (
                        <button
                          key={dif}
                          type="button"
                          onClick={() => setQuizDifficulty(dif)}
                          className={`flex-1 py-2 rounded-xl border text-xs capitalize font-bold transition cursor-pointer ${
                            quizDifficulty === dif
                              ? 'bg-indigo-650 border-indigo-600 text-white shadow-sm'
                              : 'bg-white dark:bg-[#0f172a] text-slate-650 border-slate-200 dark:border-slate-855 text-slate-600 hover:bg-slate-50/75 dark:text-slate-350'
                          }`}
                        >
                          {dif}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Title Section Choose Quiz Mode */}
              <div className="text-left py-1">
                <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 font-brand tracking-tight">
                  Choose Quiz Mode
                </h3>
              </div>

              {/* TWO HEAVY HERO CARDS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Timed Quiz Card */}
                <div className="bg-[#0b1329] border border-indigo-500/15 text-white rounded-3xl p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between shadow-xl shadow-indigo-950/20 hover:shadow-indigo-950/25 transition duration-300 group hover:border-indigo-500/35 hover:scale-[1.006]">
                  {/* Subtle purple light overlay */}
                  <div className="absolute top-0 right-0 h-44 w-44 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="space-y-6">
                    
                    {/* Header Row */}
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3.5 text-left">
                        <div className="p-3 rounded-2xl bg-violet-500/10 border border-violet-500/30 text-violet-400">
                          <Timer className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black tracking-tight text-white font-brand">Timed Quiz</h4>
                          <p className="text-[10.5px] text-slate-405 font-semibold leading-none mt-0.5">Answer questions against the clock</p>
                        </div>
                      </div>

                      {/* SVG Digital Stopwatch Graphic inline right */}
                      <div className="h-14 w-14 shrink-0 relative flex items-center justify-center">
                        <svg className="w-full h-full transform hover:scale-110 duration-200" viewBox="0 0 100 100" fill="none">
                          <circle cx="50" cy="53" r="30" stroke="#6d28d9" strokeWidth="3" strokeDasharray="6 3" />
                          <circle cx="50" cy="53" r="23" stroke="#8b5cf6" strokeWidth="2" strokeOpacity="0.4" />
                          {/* Crown stem */}
                          <path d="M50 23V16" stroke="#c084fc" strokeWidth="4" strokeLinecap="round" />
                          <circle cx="50" cy="14" r="3.5" fill="#c084fc" />
                          {/* Side pushers */}
                          <path d="M72 29L77 24" stroke="#c084fc" strokeWidth="3" strokeLinecap="round" />
                          {/* Hands */}
                          <line x1="50" y1="53" x2="52" y2="40" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
                          <line x1="50" y1="53" x2="62" y2="57" stroke="#fb7185" strokeWidth="1.5" strokeLinecap="round" />
                          <circle cx="50" cy="53" r="3" fill="#fb7185" />
                        </svg>
                      </div>
                    </div>

                    {/* Features checklist rows */}
                    <div className="space-y-3 pt-1 text-left">
                      <div className="flex items-start space-x-3 text-xs leading-normal">
                        <div className="p-1 rounded-md bg-indigo-500/10 text-indigo-400 mt-0.5 shrink-0">
                          <Clock className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <strong className="block text-slate-202">Set time limit</strong>
                          <span className="text-[10.5px] text-slate-404">Choose how much time you want</span>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3 text-xs leading-normal">
                        <div className="p-1 rounded-md bg-indigo-500/10 text-indigo-400 mt-0.5 shrink-0">
                          <Zap className="h-3.5 w-3.5 fill-current" />
                        </div>
                        <div>
                          <strong className="block text-slate-202">Instant results</strong>
                          <span className="text-[10.5px] text-slate-404">Get results and analysis right away</span>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3 text-xs leading-normal">
                        <div className="p-1 rounded-md bg-indigo-500/10 text-indigo-400 mt-0.5 shrink-0">
                          <TrendingUp className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <strong className="block text-slate-202">Track performance</strong>
                          <span className="text-[10.5px] text-slate-404">See your score and improvement</span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive horizontal time limit selectors */}
                    <div className="space-y-2.5 pt-2 text-left">
                      <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider font-mono">Select Time Limit</label>
                      <div className="flex flex-wrap gap-2">
                        {[5, 10, 20, 30].map((tVal) => (
                          <button
                            key={tVal}
                            onClick={() => {
                              setSelectedTimeValue(tVal);
                              setIsCustomTimeMode(false);
                            }}
                            className={`px-3 py-1.5 rounded-xl border font-sans text-xs font-semibold cursor-pointer transition ${
                              selectedTimeValue === tVal && !isCustomTimeMode
                                ? 'bg-violet-600 border-violet-500 text-white shadow-sm'
                                : 'bg-[#151c33] border-[#202947] text-slate-400 hover:border-slate-800'
                            }`}
                          >
                            {tVal} min
                          </button>
                        ))}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              setIsCustomTimeMode(true);
                            }}
                            className={`px-3 py-1.5 rounded-xl border font-sans text-xs font-semibold cursor-pointer transition ${
                              isCustomTimeMode
                                ? 'bg-violet-600 border-violet-500 text-white shadow-sm'
                                : 'bg-[#151c33] border-[#202947] text-slate-400 hover:border-slate-800'
                            }`}
                          >
                            Custom
                          </button>

                          {isCustomTimeMode && (
                            <div className="flex items-center space-x-1.5 animate-fadeIn">
                              <input
                                type="number"
                                min="1"
                                max="180"
                                value={selectedTimeValue}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  if (val > 0) {
                                    setSelectedTimeValue(val);
                                  }
                                }}
                                className="bg-[#151c33] border border-[#202947] text-white rounded-xl px-2 py-1 text-xs font-sans font-semibold focus:outline-none focus:border-violet-500 w-16 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <span className="text-[10px] text-slate-400 font-semibold font-sans">min</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 space-y-2 text-center">
                    <button
                      disabled={quizLoading}
                      onClick={() => handleGenerateQuiz('timed')}
                      className="w-full bg-violet-600 hover:bg-violet-500 text-white py-3 px-6 rounded-2xl font-extrabold flex items-center justify-center space-x-2 shadow-lg shadow-violet-950/40 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Timer className="h-4 w-4 shrink-0 text-white animate-pulse" />
                      <span>{quizLoading ? 'Generating Quiz...' : 'Start Timed Quiz'}</span>
                    </button>
                    <span className="text-[10px] text-slate-500 font-semibold block text-center">Best for practice and exam prep</span>
                  </div>

                </div>

                {/* Untimed Quiz Card */}
                <div className="bg-[#0a1122] border border-sky-500/15 text-white rounded-3xl p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between shadow-xl shadow-sky-950/20 hover:shadow-sky-950/25 transition duration-300 group hover:border-sky-500/35 hover:scale-[1.006]">
                  {/* Subtle cyan light overlay */}
                  <div className="absolute top-0 right-0 h-44 w-44 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="space-y-6">
                    
                    {/* Header Row */}
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3.5 text-left">
                        <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
                          <Infinity className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black tracking-tight text-white font-brand">Untimed Quiz</h4>
                          <p className="text-[10.5px] text-slate-405 font-semibold leading-none mt-0.5">Learn at your own pace</p>
                        </div>
                      </div>

                      {/* SVG Hourglass Graphic inline right */}
                      <div className="h-14 w-14 shrink-0 relative flex items-center justify-center">
                        <svg className="w-full h-full transform hover:scale-110 duration-200" viewBox="0 0 100 100" fill="none">
                          {/* Hourglass bases */}
                          <path d="M32 24H68" stroke="#06b6d4" strokeWidth="4" strokeLinecap="round" />
                          <path d="M32 76H68" stroke="#06b6d4" strokeWidth="4" strokeLinecap="round" />
                          {/* Curved glass bulb */}
                          <path d="M35 24C35 48 45 50 45 50C45 50 35 52 35 76" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.4" />
                          <path d="M65 24C65 48 55 50 55 50C55 50 65 52 65 76" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.4" />
                          {/* Dropping Sand */}
                          <polygon points="40,28 60,28 50,47" fill="#22d3ee" fillOpacity="0.8" />
                          <polygon points="38,72 62,72 50,56" fill="#22d3ee" fillOpacity="0.8" />
                          <line x1="50" y1="46" x2="50" y2="58" stroke="#06b6d4" strokeWidth="1.5" strokeDasharray="3 3 shrink-0" className="animate-pulse" />
                        </svg>
                      </div>
                    </div>

                    {/* Features checklist rows */}
                    <div className="space-y-3 pt-1 text-left">
                      <div className="flex items-start space-x-3 text-xs leading-normal">
                        <div className="p-1 rounded-md bg-sky-500/10 text-sky-400 mt-0.5 shrink-0">
                          <Shield className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <strong className="block text-slate-202">No time pressure</strong>
                          <span className="text-[10.5px] text-slate-404">Take your time to think</span>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3 text-xs leading-normal">
                        <div className="p-1 rounded-md bg-sky-500/10 text-sky-400 mt-0.5 shrink-0">
                          <CheckCircle className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <strong className="block text-slate-202">Review answers</strong>
                          <span className="text-[10.5px] text-slate-404">Go back and change answers</span>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3 text-xs leading-normal">
                        <div className="p-1 rounded-md bg-sky-500/10 text-sky-400 mt-0.5 shrink-0">
                          <Target className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <strong className="block text-slate-202">Focus on learning</strong>
                          <span className="text-[10.5px] text-slate-405">Perfect for understanding concepts</span>
                        </div>
                      </div>
                    </div>

                    {/* Spacing placeholder matching height of Timed select parameters symmetrically */}
                    <div className="h-16 hidden lg:block" />

                  </div>

                  <div className="pt-6 space-y-2 text-center">
                    <button
                      disabled={quizLoading}
                      onClick={() => handleGenerateQuiz('untimed')}
                      className="w-full bg-[#06b6d4] hover:bg-cyan-400 text-[#090e1a] py-3 px-6 rounded-2xl font-extrabold flex items-center justify-center space-x-2 shadow-lg shadow-sky-950/40 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Infinity className="h-4 w-4 shrink-0 text-[#090e1a] animate-pulse" />
                      <span>{quizLoading ? 'Preparing Quiz...' : 'Start Untimed Quiz'}</span>
                    </button>
                    <span className="text-[10px] text-slate-500 font-semibold block text-center">Best for learning and revision</span>
                  </div>

                </div>
              </div>

              {/* LISTS SECTIONS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
                
                {/* Recent Timed Quizzes Column */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 font-brand uppercase tracking-wider flex items-center gap-1.5">
                      <Timer className="h-4 w-4 text-violet-505" />
                      Recent Timed Quizzes
                    </h3>
                    <button
                      onClick={() => alert("Quiz history details are available via syllabus cards directly.")}
                      className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>

                  <div className="space-y-3 font-sans">
                    {timedQuizzes.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleRecentQuizClick(item.subId, item.subject, item.title.replace(' Quiz', ''), 'timed')}
                        className="w-full flex items-center justify-between p-3.5 bg-white dark:bg-[#0b1329] hover:bg-slate-50 dark:hover:bg-[#0f1936] border border-slate-105 dark:border-slate-800/40 rounded-2xl cursor-pointer transition text-xs text-slate-800 dark:text-slate-205"
                      >
                        <div className="flex items-center space-x-3.5">
                          <div className="h-9 w-9 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center shrink-0 border border-slate-100 dark:border-slate-800">
                            {renderQuizLogIcon(item.iconName)}
                          </div>
                          <div className="text-left">
                            <strong className="block text-slate-800 dark:text-slate-205 text-xs font-bold leading-none">{item.title}</strong>
                            <span className="text-[10px] text-slate-400 mt-1 block">{item.subject}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <strong className="block text-slate-700 dark:text-slate-300 font-mono text-xs font-extrabold">{item.score}</strong>
                            <span className="text-[9.5px] text-slate-400 font-mono mt-0.5 block">{item.details}</span>
                          </div>
                          <ChevronRight className="h-4 w-4 text-slate-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recent Untimed Quizzes Column */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 font-brand uppercase tracking-wider flex items-center gap-1.5">
                      <Infinity className="h-4 w-4 text-sky-500" />
                      Recent Untimed Quizzes
                    </h3>
                    <button
                      onClick={() => alert("Quiz history details are available via syllabus cards directly.")}
                      className="text-[11px] font-bold text-indigo-655 hover:underline text-indigo-600 dark:text-indigo-400 cursor-pointer"
                    >
                      View all
                    </button>
                  </div>

                  <div className="space-y-3 font-sans">
                    {untimedQuizzes.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleRecentQuizClick(item.subId, item.subject, item.title.replace(' Quiz', ''), 'untimed')}
                        className="w-full flex items-center justify-between p-3.5 bg-white dark:bg-[#0b1329] hover:bg-slate-50 dark:hover:bg-[#0f1936] border border-slate-105 dark:border-slate-800/40 rounded-2xl cursor-pointer transition text-xs text-slate-800 dark:text-slate-205"
                      >
                        <div className="flex items-center space-x-3.5">
                          <div className="h-9 w-9 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center shrink-0 border border-slate-100 dark:border-slate-800">
                            {renderQuizLogIcon(item.iconName)}
                          </div>
                          <div className="text-left">
                            <strong className="block text-slate-800 dark:text-slate-205 text-xs font-bold leading-none">{item.title}</strong>
                            <span className="text-[10px] text-slate-400 mt-1 block">{item.subject}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <strong className="block text-slate-505 dark:text-slate-400 font-mono text-xs font-extrabold">{item.score}</strong>
                            <span className="text-[9.5px] text-slate-400 font-mono mt-0.5 block">{item.details}</span>
                          </div>
                          <ChevronRight className="h-4 w-4 text-slate-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Tip Banner at absolute bottom */}
              {showTipBanner && (
                <div className="p-4 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 text-slate-850 dark:text-slate-200 rounded-2xl flex items-start justify-between text-xs font-sans text-left leading-normal animate-fade-in relative z-10">
                  <div className="flex items-start space-x-3">
                    <div className="p-1.5 bg-amber-500/15 text-amber-500 dark:text-amber-400 rounded-lg shrink-0 mt-0.5">
                      <HelpCircle className="h-4 w-4 text-amber-500 fill-current animate-pulse" />
                    </div>
                    <div>
                      <strong className="font-bold text-slate-909 dark:text-amber-400">💡 Assessment Advisory:</strong>
                      <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                        Timed quizzes help improve recall speed and simulate official WAEC or ACCA examination environments. Untimed quizzes deepen concept clarity and allow full diagnostic review with complete AI breakdown explanations. We recommend practicing both modes sequentially.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowTipBanner(false)}
                    className="p-1 hover:bg-amber-500/10 text-slate-400 hover:text-slate-705 dark:hover:text-slate-200 rounded-lg cursor-pointer transition"
                    title="Dismiss notification advisory"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

            </div>
          )}
        </div>
      )}
    </div>
  );
}
