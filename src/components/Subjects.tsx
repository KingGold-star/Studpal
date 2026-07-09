import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Subject, Topic, TopicStatus } from '../types';
import { analyticsService } from '../services/analytics';
import {
  BookOpen,
  Award,
  Clock,
  Plus,
  Trash2,
  Archive,
  ChevronRight,
  Sparkles,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FileText,
  ThumbsUp,
  AlertCircle,
  Play,
  RotateCcw,
  BookMarked,
  Save,
  MessageSquare,
  BookmarkPlus,
  CheckCircle,
  GripVertical,
  Zap,
  Folder,
  FolderOpen,
  Pencil
} from 'lucide-react';

const getDetailedDescription = (topicName: string, fallbackDesc: string) => {
  const nameLower = topicName.toLowerCase();
  if (nameLower.includes('essay') || nameLower.includes('writing')) {
    return 'This topic focuses on the key components of essay writing, including creating a strong thesis statement, using effective transition sentences, and developing well-structured body paragraphs to support ideas clearly and logically.';
  }
  if (nameLower.includes('algebra') || nameLower.includes('functions')) {
    return 'This topic focuses on the key components of algebra and algebraic functions, including solving quadratic expressions, analyzing coordinate graphs, factoring polynomials, and understanding systems of equations to model real-world relationships.';
  }
  if (nameLower.includes('matrices') || nameLower.includes('determinants')) {
    return 'This topic focuses on the core mathematical properties of matrices and determinants, including matrix multiplication, inverse matrices, solving systems of linear equations, and performing row-reduction calculations.';
  }
  if (nameLower.includes('trigonometry') || nameLower.includes('identities')) {
    return 'This topic focuses on the fundamentals of trigonometry, covering right-triangle definitions, key trigonometric identities, sine and cosine laws, coordinate proofs, and the unit circle relations.';
  }
  return fallbackDesc || `This topic focuses on the key concepts of ${topicName.toLowerCase()}, including mastering its core terminology, practical applications, and developing a structured analytical framework to address problems logically and effectively.`;
};

const calculateStudentEfficiency = (topic: Topic) => {
  // Base efficiency heavily correlates with mastery
  let base = topic.masteryScore;
  
  // Boost/penalize based on confidence level (scale of 1 to 5, center around 3)
  const confidenceBonus = ((topic.confidenceScore || 3) - 3) * 6; // up to +/- 12%
  base += confidenceBonus;
  
  // Adjusted by active study duration efficiency (quality over simple quantity)
  if (topic.studyTime > 0) {
    const ratio = topic.masteryScore / topic.studyTime;
    if (ratio > 1.8) {
      base += 6; // highly efficient acquisition
    } else if (ratio < 0.25) {
      base -= 8; // high efforts, slow consolidation
    }
  }

  // Boost for active revision history
  if (topic.revisionHistory && topic.revisionHistory.length > 0) {
    base += Math.min(8, topic.revisionHistory.length * 2);
  }
  
  // Ensure boundaries (min 15%, max 100%)
  return Math.max(15, Math.min(100, Math.round(base)));
};

const calculatePassingProbability = (topic: Topic) => {
  // Heavy weight on mastery score
  let score = topic.masteryScore * 0.82;
  
  // Extra weight based on syllabus status
  if (topic.status === 'Mastered') {
    score += 15;
  } else if (topic.status === 'Strong') {
    score += 10;
  } else if (topic.status === 'Learning') {
    score += 4;
  } else if (topic.status === 'Not Started') {
    score = Math.min(score, 20);
  }

  // Bonus for high active study confidence score
  score += ((topic.confidenceScore || 3) - 1) * 2.5; // up to +10%

  // Ensure logical limits
  return Math.max(8, Math.min(99, Math.round(score)));
};

interface SubjectsProps {
  subjects: Subject[];
  onAddSubject: (name: string, description: string, examFolder?: string) => void;
  onEditSubject: (id: string, name: string, description: string) => void;
  onDeleteSubject: (id: string) => void;
  onArchiveSubject: (id: string) => void;
  onUpdateTopic: (subjectId: string, topicId: string, updatedFields: Partial<Topic>) => void;
  onSelectTopicForQuiz: (subject: Subject, topic: Topic, immediateCount?: number) => void;
  onSelectTopicForChat: (subject: Subject, topic: Topic) => void;
  onReorderSubjects: (reordered: Subject[]) => void;
  examGoal?: string;
  examProfiles?: { id: string; examGoal: string }[];
}

export default function Subjects({
  subjects,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
  onArchiveSubject,
  onUpdateTopic,
  onSelectTopicForQuiz,
  onSelectTopicForChat,
  onReorderSubjects,
  examGoal,
  examProfiles,
}: SubjectsProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectDesc, setNewSubjectDesc] = useState('');
  const [isEditingSubject, setIsEditingSubject] = useState<string | null>(null);

  // New Subject parameters
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  // Custom Topic creation states to replace browser prompts
  const [isAddingTopic, setIsAddingTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicDesc, setNewTopicDesc] = useState('');

  // State-based Toast notification to replace browser alerts
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Topic session states
  const [studyTimeLogged, setStudyTimeLogged] = useState('30');
  const [confidenceLogged, setConfidenceLogged] = useState<'1' | '2' | '3' | '4' | '5'>('3');
  const [notesDraft, setNotesDraft] = useState('');
  const [newSubtopicInput, setNewSubtopicInput] = useState('');

  // Drag and drop states for subjects reordering
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragEnabledId, setDragEnabledId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', index.toString());
    }
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const reordered = [...subjects];
    const draggedItem = reordered[draggedIndex];
    reordered.splice(draggedIndex, 1);
    reordered.splice(index, 0, draggedItem);
    setDraggedIndex(index);
    onReorderSubjects(reordered);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);
  const activeTopic = activeSubject?.topics.find((t) => t.id === selectedTopicId);

  const currentExamFolder = examGoal || '';
  const profileGoalNames = examProfiles ? examProfiles.map(p => p.examGoal).filter(Boolean) : [];
  const uniqueFolders = Array.from(new Set([
    ...(currentExamFolder ? [currentExamFolder] : []),
    ...profileGoalNames,
    ...subjects.map(s => s.examFolder).filter(Boolean) as string[]
  ]));

  const filteredSubjects = subjects.filter((sub) => {
    if (selectedFolderId === '__all__') {
      return !sub.archived;
    }
    const folder = sub.examFolder || currentExamFolder;
    return folder === selectedFolderId && !sub.archived;
  });

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    onAddSubject(newSubjectName.trim(), newSubjectDesc.trim(), selectedFolderId || examGoal || '');
    setNewSubjectName('');
    setNewSubjectDesc('');
    setIsAddModalOpen(false);
  };

  const handleEditInit = (sub: Subject) => {
    setIsEditingSubject(sub.id);
    setEditName(sub.name);
    setEditDesc(sub.description || '');
  };

  const handleSaveEditSubject = (id: string) => {
    if (!editName.trim()) return;
    onEditSubject(id, editName.trim(), editDesc.trim());
    setIsEditingSubject(null);
  };

  // Spaced Repetition Rules Implementation
  const handleRecordSession = () => {
    if (!activeSubject || !activeTopic) return;
    const time = Number(studyTimeLogged) || 30;
    const conf = Number(confidenceLogged) || 3;

    analyticsService.logEvent('study_session_started', {
      subjectId: activeSubject.id,
      subjectName: activeSubject.name,
      topicId: activeTopic.id,
      topicName: activeTopic.name,
      duration: time
    });

    // Calculate next revision date
    const today = new Date('2026-06-10'); // Simulated anchor date
    let daysToAdd = 1;
    if (conf === 1) daysToAdd = 1;
    else if (conf === 2) daysToAdd = 3;
    else if (conf === 3) daysToAdd = 7;
    else if (conf === 4) daysToAdd = 14;
    else if (conf === 5) daysToAdd = 30;

    const nextRevDate = new Date(today);
    nextRevDate.setDate(today.getDate() + daysToAdd);
    const nextRevStr = nextRevDate.toISOString().split('T')[0];

    // Calculate new status and mastery improvements based on confidence
    let finalMastery = activeTopic.masteryScore;
    if (conf === 5) finalMastery = Math.min(finalMastery + 15, 100);
    else if (conf === 4) finalMastery = Math.min(finalMastery + 10, 100);
    else if (conf === 3) finalMastery = Math.min(finalMastery + 5, 100);
    else if (conf === 2) finalMastery = Math.min(finalMastery + 2, 100);

    let finalStatus: TopicStatus = activeTopic.status;
    if (finalMastery >= 81) finalStatus = 'Mastered';
    else if (finalMastery >= 61) finalStatus = 'Strong';
    else if (finalMastery >= 41) finalStatus = 'Learning';
    else if (finalMastery >= 21) finalStatus = 'Improving';
    else finalStatus = 'Not Started';

    const updatedHistory = [...activeTopic.revisionHistory, '2026-06-10'];

    onUpdateTopic(activeSubject.id, activeTopic.id, {
      studyTime: activeTopic.studyTime + time,
      confidenceScore: conf as any,
      masteryScore: finalMastery,
      status: finalStatus,
      notes: notesDraft || activeTopic.notes,
      lastStudiedDate: '2026-06-10',
      nextRevisionDate: nextRevStr,
      revisionHistory: updatedHistory,
      aiRecommendations: [
        ...activeTopic.aiRecommendations,
        `Last studied on 2026-06-10. Recommended review on ${nextRevStr} based on Confidence ${conf}.`,
      ],
    });

    analyticsService.logEvent('study_session_completed', {
      subjectId: activeSubject.id,
      subjectName: activeSubject.name,
      topicId: activeTopic.id,
      topicName: activeTopic.name,
      duration: time,
      confidence: conf,
      mastery_score: finalMastery,
      status: finalStatus
    });

    showToast(`Study session logged successfully! Confidence: ${conf}/5. Next revision scheduled on: ${nextRevStr}`, 'success');
  };

  const handleAddSubtopic = () => {
    if (!activeSubject || !activeTopic || !newSubtopicInput.trim()) return;
    const updatedSubtopics = [...activeTopic.subtopics, newSubtopicInput.trim()];
    onUpdateTopic(activeSubject.id, activeTopic.id, {
      subtopics: updatedSubtopics,
    });
    setNewSubtopicInput('');
  };

  const handleRemoveSubtopic = (subtopicToRemove: string) => {
    if (!activeSubject || !activeTopic) return;
    const updatedSubtopics = activeTopic.subtopics.filter((sub) => sub !== subtopicToRemove);
    onUpdateTopic(activeSubject.id, activeTopic.id, {
      subtopics: updatedSubtopics,
    });
  };

  const handleQuickStatusChange = (status: TopicStatus) => {
    if (!activeSubject || !activeTopic) return;
    let initialMastery = activeTopic.masteryScore;
    if (status === 'Mastered') initialMastery = 95;
    else if (status === 'Strong') initialMastery = 75;
    else if (status === 'Learning') initialMastery = 50;
    else if (status === 'Improving') initialMastery = 30;
    else initialMastery = 0;

    onUpdateTopic(activeSubject.id, activeTopic.id, {
      status,
      masteryScore: initialMastery,
    });
  };

  return (
    <div className="space-y-6 text-left" id="subjects-root">
      {/* 1. Header Navigation Bar */}
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center space-x-3">
          {selectedSubjectId ? (
            <button
              onClick={() => {
                setSelectedSubjectId(null);
                setSelectedTopicId(null);
              }}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : selectedFolderId ? (
            <button
              onClick={() => {
                setSelectedFolderId(null);
              }}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 cursor-pointer"
              title="Back to Folders"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <BookOpen className="h-5 w-5" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold text-slate-900 font-sans">
              {selectedSubjectId
                ? `${activeSubject?.name || 'Syllabus Course'}`
                : selectedFolderId
                ? selectedFolderId === '__all__'
                  ? 'All Subjects Catalog'
                  : `${selectedFolderId}`
                : 'Syllabus & Subjects'}
            </h1>
            <p className="text-xs text-slate-500">
              {selectedSubjectId
                ? 'Review deep topic parameters and logs'
                : selectedFolderId
                ? `Subjects inside your ${selectedFolderId === '__all__' ? 'all' : selectedFolderId} exam folder`
                : 'Manage classroom subjects, topics, and complete indices'}
            </p>
          </div>
        </div>

        {!selectedSubjectId && selectedFolderId && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer shadow-md transition duration-150"
          >
            <Plus className="h-4 w-4" />
            <span>Create Subject</span>
          </button>
        )}
      </div>

      {/* 2. FOLDERS INDEX VIEW OR SUBJECTS VIEW DEPENDING ON SELECTION */}
      {!selectedSubjectId && !selectedFolderId ? (
        <div className="space-y-6">
          <div className="bg-[#FAF9F5] dark:bg-[#0c1017] p-6 rounded-3xl border border-[#E3E2DC] dark:border-slate-800/80">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-1.5 font-sans">
              <FolderOpen className="h-4 w-4 text-indigo-500" /> Active Exam Folders
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {uniqueFolders.map((folderName) => {
                // Find subjects associated with this folder
                const folderSubjects = subjects.filter(
                  (s) => (s.examFolder || currentExamFolder) === folderName && !s.archived
                );
                const count = folderSubjects.length;
                const readiness = count
                  ? Math.round(
                      folderSubjects.reduce(
                        (acc, s) =>
                          acc +
                          (s.topics.length
                            ? Math.round(
                                s.topics.reduce((sum, t) => sum + t.masteryScore, 0) /
                                  s.topics.length
                              )
                            : 0),
                        0
                      ) / count
                    )
                  : 0;

                return (
                  <motion.div
                    key={folderName}
                    whileHover={{ y: -4, scale: 1.02 }}
                    onClick={() => setSelectedFolderId(folderName)}
                    className="p-6 bg-white dark:bg-[#07090e] border border-slate-100 dark:border-slate-850 rounded-2xl shadow-sm cursor-pointer hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-950 transition duration-200 flex flex-col justify-between h-48"
                  >
                    <div className="space-y-3">
                      <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                        <Folder className="h-6 w-6 stroke-[2]" />
                      </div>
                      <div className="text-left">
                        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 tracking-tight leading-snug">
                          {folderName}
                        </h3>
                        <p className="text-xs text-slate-400 dark:text-slate-400 mt-1 line-clamp-1 font-sans">
                          Folder with prep materials for {folderName} exam
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-900 flex justify-between items-center bg-white dark:bg-[#07090e]">
                      <span className="text-[11px] font-semibold bg-indigo-50/60 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-full">
                        {count} {count === 1 ? 'subject' : 'subjects'}
                      </span>
                      {count > 0 && (
                        <span className="text-[11px] font-medium text-slate-400">
                          {readiness}% readiness
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {/* View All Folder option */}
              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                onClick={() => setSelectedFolderId('__all__')}
                className="p-6 bg-slate-50 border border-dashed border-slate-200 dark:bg-[#07090e]/50 dark:border-slate-850 rounded-2xl cursor-pointer hover:border-indigo-300 transition duration-200 flex flex-col justify-between h-48"
              >
                <div className="space-y-3 text-left">
                  <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-700 dark:text-slate-200 tracking-tight">
                      All Subjects Catalog
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 font-sans">
                      Direct view overlay of all active and historical subjects
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-105 dark:border-slate-850 flex justify-between items-center text-xs">
                  <span className="text-[11px] font-semibold bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-full">
                    {subjects.filter(s => !s.archived).length} total
                  </span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Explore folder →</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      ) : !selectedSubjectId && selectedFolderId ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="bg-[#F8F7F2] border border-[#E3E2DC] dark:bg-indigo-950/15 dark:border-indigo-900/40 text-slate-600 dark:text-slate-350 rounded-xl px-4 py-2 text-xs font-semibold flex items-center space-x-2 animate-fade-in shadow-sm" id="drag-prioritize-tip">
              <GripVertical className="h-4 w-4 text-indigo-500 shrink-0" />
              <span>Prioritization Enabled: Drag and drop cards within your {selectedFolderId === '__all__' ? 'All Subjects' : selectedFolderId} folder to prioritize subjects.</span>
            </div>
            <button 
              onClick={() => setSelectedFolderId(null)}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-455 underline cursor-pointer"
            >
              Back to Folders
            </button>
          </div>

          {filteredSubjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-slate-100 rounded-2xl shadow-sm">
              <Folder className="h-12 w-12 text-slate-350 mb-3" />
              <h3 className="text-sm font-bold text-slate-700 font-sans">Folder is Empty</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                To organize subjects for {selectedFolderId}, click the "Create Subject" button in the upper right.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="subject-cards-grid">
              {filteredSubjects.map((sub, index) => {
                const topicsCount = sub.topics.length;
                const masteredCount = sub.topics.filter((t) => t.status === 'Mastered').length;
                const weakCount = sub.topics.filter(
                  (t) => t.confidenceScore <= 2 && t.status !== 'Not Started'
                ).length;
                const learningCount = sub.topics.filter((t) => t.status === 'Learning' || t.status === 'Improving').length;

                const readiness = topicsCount
                  ? Math.round(sub.topics.reduce((acc, t) => acc + t.masteryScore, 0) / topicsCount)
                  : 0;

                return (
                  <motion.div
                    key={sub.id}
                    whileHover={{ y: -3 }}
                    draggable={dragEnabledId === sub.id && isEditingSubject !== sub.id}
                    onDragStart={((e: any) => handleDragStart(e, index)) as any}
                    onDragOver={((e: any) => handleDragOver(e, index)) as any}
                    onDragEnd={handleDragEnd as any}
                    className={`bg-white border rounded-2xl shadow-sm hover:shadow-md transition duration-200 overflow-hidden flex flex-col justify-between text-left ${
                      draggedIndex === index
                        ? 'border-indigo-400 bg-indigo-50/10 opacity-50 ring-2 ring-indigo-500/20'
                        : 'border-slate-100'
                    }`}
                  >
                    {/* Subject Info Head */}
                    <div className="p-5 flex-1 relative text-left">
                      {isEditingSubject === sub.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full text-sm font-semibold border-b border-slate-300 focus:outline-none focus:border-indigo-500 py-1"
                          />
                          <textarea
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            className="w-full text-xs text-slate-500 border border-slate-200 focus:outline-none focus:border-indigo-500 p-1.5 rounded"
                            rows={2}
                          />
                          <div className="flex space-x-2 pt-1 text-xs">
                            <button
                              onClick={() => handleSaveEditSubject(sub.id)}
                              className="bg-green-500 text-white px-2.5 py-1 rounded cursor-pointer font-bold"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setIsEditingSubject(null)}
                              className="bg-slate-300 text-slate-700 px-2.5 py-1 rounded cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex justify-between items-start">
                            <h3 className="text-base font-bold text-slate-800 tracking-tight leading-snug">
                              {sub.name}
                            </h3>
                            <div className="flex space-x-1 items-center">
                              <div 
                                className="p-1 text-slate-400 hover:text-indigo-600 rounded cursor-grab active:cursor-grabbing hover:bg-slate-50 transition"
                                title="Drag to prioritize/reorder subject"
                                onMouseEnter={() => setDragEnabledId(sub.id)}
                                onMouseLeave={() => setDragEnabledId(null)}
                                onTouchStart={() => setDragEnabledId(sub.id)}
                                onTouchEnd={() => setDragEnabledId(null)}
                              >
                                <GripVertical className="h-4 w-4 text-slate-400 hover:text-indigo-600" />
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditInit(sub);
                                }}
                                className="p-1 text-slate-400 hover:text-indigo-600 rounded cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onArchiveSubject(sub.id);
                                }}
                                className="p-1 text-slate-400 hover:text-amber-600 rounded cursor-pointer"
                              >
                                <Archive className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                            {sub.description || 'Custom student-driven subject module.'}
                          </p>
                        </>
                      )}

                      {/* Readiness rating progress */}
                      <div className="mt-5 space-y-2">
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-slate-500">Readiness Score</span>
                          <span
                            className={`font-semibold ${
                              readiness >= 80
                                ? 'text-green-600'
                                : readiness >= 50
                                ? 'text-amber-500'
                                : 'text-rose-500'
                            }`}
                          >
                            {readiness}%
                          </span>
                        </div>
                        {/* Multi segment progress */}
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                          <div
                            style={{ width: `${topicsCount ? (masteredCount / topicsCount) * 100 : 0}%` }}
                            className="bg-green-500 h-full"
                          />
                          <div
                            style={{ width: `${topicsCount ? (learningCount / topicsCount) * 100 : 0}%` }}
                            className="bg-indigo-500 h-full"
                          />
                          <div
                            style={{ width: `${topicsCount ? (weakCount / topicsCount) * 100 : 0}%` }}
                            className="bg-amber-500 h-full"
                          />
                        </div>
                      </div>

                      {/* Stats grid */}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mt-5 border-t border-slate-100 pt-4 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Total Topics</span>
                          <span className="font-semibold text-slate-800">{topicsCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Mastered</span>
                          <span className="font-semibold text-green-600">{masteredCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">In Progress</span>
                          <span className="font-semibold text-indigo-600">{learningCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Weak Topics</span>
                          <span className="font-semibold text-amber-600">{weakCount}</span>
                        </div>
                      </div>
                    </div>

                    <motion.button
                      onClick={() => setSelectedSubjectId(sub.id)}
                      animate={{
                        scale: [1, 1.02, 1],
                      }}
                      transition={{
                        duration: 2.5,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut"
                      }}
                      className="w-full bg-indigo-50/70 dark:bg-indigo-950/40 border-t border-indigo-100 dark:border-indigo-950/50 py-3 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/60 flex items-center justify-center space-x-2 cursor-pointer transition-all shadow-inner relative overflow-hidden"
                    >
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 dark:bg-indigo-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600 dark:bg-indigo-400"></span>
                      </span>
                      <span className="tracking-wide">Explore Curriculum Topics</span>
                      <ChevronRight className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 animate-bounce-horizontal" />
                    </motion.button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* 3. INDIVIDUAL SUBJECT VIEW (TOPICS DETAIL) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Topics Index list (4-cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                Topics List ({activeSubject?.topics.length || 0})
              </span>
              <motion.button
                onClick={() => {
                  setNewTopicName('');
                  setNewTopicDesc('');
                  setIsAddingTopic(true);
                }}
                animate={{
                  scale: [1, 1.06, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut"
                }}
                className="flex items-center space-x-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 px-3 rounded-lg font-bold cursor-pointer transition-all shadow-md shadow-indigo-200 dark:shadow-indigo-950/50 hover:shadow-lg relative overflow-hidden"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Topic</span>
                <span className="relative flex h-2 w-2 ml-1">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-300 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
              </motion.button>
            </div>

            <div className="space-y-3 max-h-160 overflow-y-auto pr-1">
              {activeSubject?.topics.map((topic) => {
                const isSelected = topic.id === selectedTopicId;
                const statusColor =
                  topic.status === 'Mastered'
                    ? 'bg-emerald-500'
                    : topic.status === 'Strong'
                    ? 'bg-indigo-500'
                    : topic.status === 'Learning'
                    ? 'bg-blue-400'
                    : topic.status === 'Improving'
                    ? 'bg-amber-500'
                    : 'bg-slate-300';

                return (
                  <motion.div
                    key={topic.id}
                    onClick={() => {
                      setSelectedTopicId(topic.id);
                      setNotesDraft(topic.notes);
                    }}
                    className={`p-4 rounded-2xl border text-left cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/20 shadow-sm'
                        : 'border-slate-100 bg-white hover:border-slate-200'
                    }`}
                  >
                    <div className="flex justify-between items-start space-x-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-1.5 flex-wrap">
                          <span className={`h-2 w-2 rounded-full ${statusColor}`} />
                          <h4 className="text-xs font-bold text-slate-800 leading-tight">
                            {topic.name}
                          </h4>
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-1">{topic.description}</p>
                      </div>
                      <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-600 font-mono py-0.5 px-2 rounded" title="Passing Probability based on current mastery level, status, and learning consistency.">
                        {calculatePassingProbability(topic)}% Pass Prob
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-slate-400 pt-3 mt-3 border-t border-slate-50/80 gap-2">
                      <div className="flex items-center space-x-1.5 flex-wrap">
                        <span className="flex items-center">
                          <Clock className="h-3 w-3 mr-0.5 text-slate-400" />
                          {topic.studyTime} mins
                        </span>
                        {topic.nextRevisionDate && (
                          <span className="text-indigo-600 font-medium">
                            Review: {topic.nextRevisionDate}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (activeSubject) {
                            onSelectTopicForQuiz(activeSubject, topic, 30);
                          }
                        }}
                        className="flex items-center space-x-1 py-1 px-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-[10px] cursor-pointer transition active:scale-95 shrink-0"
                      >
                        <Zap className="h-3 w-3 fill-current text-white" />
                        <span>Quick Quiz</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Topic details Dashboard (8-cols) */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            {activeTopic ? (
              <div className="space-y-6" id="topic-detail-canvas">
                {/* Meta header details with status indicator and circular progress */}
                <div className="flex justify-between items-start border-b border-slate-100 pb-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2">
                      <span className="h-3 w-3 rounded-full bg-emerald-500 shrink-0" />
                      <h2 className="text-2xl font-bold text-slate-800 tracking-tight font-sans">{activeTopic.name}</h2>
                    </div>
                    <p className="text-sm text-slate-500 leading-normal">{activeTopic.description}</p>
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1 pt-1">
                      <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-sm">
                        {calculateStudentEfficiency(activeTopic)}% Student Efficiency
                      </span>
                    </div>
                  </div>
 
                  {/* Circular Mastery Indicator */}
                  {(() => {
                    const passingProb = calculatePassingProbability(activeTopic);
                    return (
                      <div className="relative flex items-center justify-center h-[72px] w-[72px] shrink-0" title={`Probability of passing: ${passingProb}%`}>
                        <svg className="w-full h-full transform -rotate-90">
                          {/* Background Circle */}
                          <circle
                            cx="36"
                            cy="36"
                            r="28"
                            stroke="currentColor"
                            strokeWidth="5"
                            fill="transparent"
                            className="text-slate-100 dark:text-slate-800"
                          />
                          {/* Progress Circle */}
                          <circle
                            cx="36"
                            cy="36"
                            r="28"
                            stroke="currentColor"
                            strokeWidth="6"
                            fill="transparent"
                            strokeDasharray={2 * Math.PI * 28}
                            strokeDashoffset={2 * Math.PI * 28 - (passingProb / 100) * 2 * Math.PI * 28}
                            className="text-emerald-400 stroke-linecap-round transition-all duration-500"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center text-center">
                          <span className="text-base font-extrabold text-slate-800 leading-none">{passingProb}%</span>
                          <span className="text-[10px] font-bold text-emerald-600 mt-0.5 leading-none">Passed</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* My Study Notes Area */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-800 font-sans">My Study Notes</h3>
                  <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
                    <textarea
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Write your personal study notes here..."
                      className="w-full h-48 text-sm text-slate-600 p-4 focus:outline-none border-0 resize-none font-sans leading-relaxed"
                      maxLength={2000}
                    />
                    <div className="flex justify-between items-center px-4 py-3 border-t border-slate-100 bg-slate-50/50">
                      <button
                        onClick={() => {
                          if (!activeSubject) return;
                          onUpdateTopic(activeSubject.id, activeTopic.id, { notes: notesDraft });
                          showToast('Notes updated successfully!', 'success');
                          analyticsService.logEvent('notes_saved', {
                            subjectId: activeSubject.id,
                            subjectName: activeSubject.name,
                            topicId: activeTopic.id,
                            topicName: activeTopic.name
                          });
                        }}
                        className="p-2.5 bg-slate-100/80 hover:bg-slate-200/80 text-slate-600 hover:text-indigo-600 rounded-lg border border-slate-200/50 transition cursor-pointer"
                        title="Save Notes"
                      >
                        <Save className="h-4 w-4" />
                      </button>
                      <span className="text-xs text-slate-400 font-mono">
                        {notesDraft ? notesDraft.length : 0}/2000
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Quiz Inline Callout */}
                <div className="flex justify-between items-center py-4 border-t border-b border-slate-150 my-6">
                  <div className="flex items-center space-x-2 text-slate-700">
                    <Zap className="h-4 w-4 text-slate-400 fill-current" />
                    <span className="text-sm font-semibold">Quick Quiz</span>
                  </div>
                  <button
                    onClick={() => onSelectTopicForQuiz(activeSubject, activeTopic, 30)}
                    className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-sans text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer shadow-md shadow-indigo-100"
                  >
                    <Zap className="h-3.5 w-3.5 fill-current text-white" />
                    <span>Quick Quiz</span>
                  </button>
                </div>

                {/* Detailed Description */}
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-800 font-sans">Description</h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    {getDetailedDescription(activeTopic.name, activeTopic.description)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400">
                <BookMarked className="h-12 w-12 text-slate-300 mb-3" />
                <h3 className="text-sm font-bold text-slate-700 font-sans">No Topic Active</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Select an academic topic from the left catalog index columns to review notes, record revisions, organize subtopics, and invoke assessment tools.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Subject Addition Dialog Overlay */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Create New Syllabus Subject</h2>
            <form onSubmit={handleCreateSubject} className="space-y-4 font-sans">
              <div>
                <label className="block text-xs font-semibold text-slate-500">Subject Title</label>
                <input
                  type="text"
                  placeholder="e.g. WAEC English Language, Physics"
                  required
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  className="w-full mt-1 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500">Subject Overview (Description)</label>
                <textarea
                  placeholder="Define exam bounds, target percentages, or general subject context..."
                  value={newSubjectDesc}
                  rows={3}
                  onChange={(e) => setNewSubjectDesc(e.target.value)}
                  className="w-full mt-1 border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2 rounded-xl font-semibold cursor-pointer"
                >
                  Create Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. CUSTOM MODAL OVERLAY FOR ADDING NEW TOPIC (REPLACING NATIVE PROMPTS) */}
      {isAddingTopic && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-[#02040a] border border-slate-100 dark:border-slate-850 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">Add Curriculum Topic</h3>
              <p className="text-[11px] text-slate-500">Insert a custom subject sub-topic to design study pathways.</p>
            </div>
            <div className="space-y-3 font-sans">
              <div>
                <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">Topic Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Trigonometry Identities"
                  value={newTopicName}
                  onChange={(e) => setNewTopicName(e.target.value)}
                  className="w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 text-xs rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">Description (optional)</label>
                <textarea
                  placeholder="e.g. Angle sum formulas, sine/cosine proofs"
                  value={newTopicDesc}
                  onChange={(e) => setNewTopicDesc(e.target.value)}
                  className="w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 text-xs rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-100 h-20 font-sans"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1 font-sans text-xs">
              <button
                type="button"
                onClick={() => setIsAddingTopic(false)}
                className="px-3 py-1.5 text-slate-400 hover:text-slate-650 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!activeSubject || !newTopicName.trim()) return;
                  const newId = `topic-${Date.now()}`;
                  onUpdateTopic(activeSubject.id, newId, {
                    id: newId,
                    subjectId: activeSubject.id,
                    name: newTopicName.trim(),
                    description: newTopicDesc.trim(),
                    masteryScore: 0,
                    confidenceScore: 1,
                    studyTime: 0,
                    notes: '',
                    revisionHistory: [],
                    quizResults: [],
                    aiRecommendations: ['Topic created. Record your first study interval!'],
                    status: 'Not Started',
                    subtopics: [],
                  });
                  setSelectedTopicId(newId);
                  setIsAddingTopic(false);
                  showToast(`Topic "${newTopicName.trim()}" created successfully!`, 'success');
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg font-bold transition shadow-xs cursor-pointer"
              >
                Create Topic
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. STATE-BASED TOAST NOTIFICATION CHIPS */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center bg-slate-900 border border-slate-800/80 text-white py-3.5 px-4 rounded-xl shadow-xl animate-slide-in text-xs space-x-2">
          <span className="flex-1 font-sans leading-none">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
