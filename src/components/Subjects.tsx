import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Subject, Topic, TopicStatus } from '../types';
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
  FolderOpen
} from 'lucide-react';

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
  const uniqueFolders = Array.from(new Set([
    ...(currentExamFolder ? [currentExamFolder] : []),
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
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragEnd={handleDragEnd}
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
                                <Sparkles className="h-3.5 w-3.5" />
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
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm('Delete this subject and all its topics?')) {
                                    onDeleteSubject(sub.id);
                                  }
                                }}
                                className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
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

                    <button
                      onClick={() => setSelectedSubjectId(sub.id)}
                      className="w-full bg-slate-50 border-t border-slate-100 py-3 text-xs font-semibold text-indigo-600 hover:bg-indigo-50/50 flex items-center justify-center space-x-1 cursor-pointer transition"
                    >
                      <span>Explore Curriculum Topics</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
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
              <button
                onClick={() => {
                  setNewTopicName('');
                  setNewTopicDesc('');
                  setIsAddingTopic(true);
                }}
                className="flex items-center space-x-1 text-xs bg-indigo-50 hover:bg-slate-200 text-indigo-700 py-1 px-2.5 rounded-lg font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Topic</span>
              </button>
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
                      <span className="text-[10px] font-semibold bg-slate-100 text-slate-500 font-mono py-0.5 px-2 rounded">
                        {topic.masteryScore}% Match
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
                            onSelectTopicForQuiz(activeSubject, topic, 10);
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
                {/* Meta header details */}
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div>
                    <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono text-[9px] px-2 py-0.5 rounded uppercase font-semibold">
                      {activeTopic.status}
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 mt-2 font-sans">{activeTopic.name}</h2>
                    <p className="text-xs text-slate-500 mt-1">{activeTopic.description}</p>
                  </div>

                  <div className="flex flex-col items-end">
                    <span className="text-sm font-mono text-slate-400">Mastery Index</span>
                    <span className="text-4xl font-extrabold text-slate-800 tracking-tight font-sans mt-0.5">
                      {activeTopic.masteryScore}%
                    </span>
                  </div>
                </div>

                {/* Status Toggle Grid */}
                <div>
                  <h3 className="text-xs font-mono text-slate-400 tracking-wider uppercase mb-2">
                    Override Maturity Level
                  </h3>
                  <div className="grid grid-cols-5 gap-2">
                    {(['Not Started', 'Learning', 'Improving', 'Strong', 'Mastered'] as TopicStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          onClick={() => handleQuickStatusChange(st)}
                          className={`text-[10px] py-2 rounded-xl text-center font-medium transition border cursor-pointer ${
                            activeTopic.status === st
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-50'
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Notes & drafting */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs text-slate-400 font-mono uppercase tracking-wider">
                      <span>Personal Learning Notes</span>
                      <span className="text-slate-300">Autosave</span>
                    </div>
                    <textarea
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Write your study notes, formulas, theorems, and definitions here. Stud Pal can help you simplify these notes in the study coach."
                      className="w-full h-44 text-xs text-slate-600 p-3 rounded-xl border border-slate-150 focus:outline-none focus:border-indigo-500 font-sans"
                    />
                    <button
                      onClick={() => {
                        if (!activeSubject) return;
                        onUpdateTopic(activeSubject.id, activeTopic.id, { notes: notesDraft });
                        showToast('Notes updated successfully!', 'success');
                      }}
                      className="w-full flex justify-center items-center space-x-1 bg-slate-800 text-white hover:bg-slate-700 py-1.5 px-3 rounded-xl text-xs font-semibold cursor-pointer transition"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Study Notes</span>
                    </button>
                  </div>

                  {/* Log Study Session Space rep scheduler */}
                  <div className="space-y-4 py-4 px-5 bg-gradient-to-br from-indigo-50/30 to-slate-50 border border-slate-100 rounded-2xl">
                    <div className="flex items-center space-x-1 text-slate-700 font-sans font-bold text-xs">
                      <RotateCcw className="h-4 w-4 text-indigo-600" />
                      <span>Record Active Study Session</span>
                    </div>

                    <div className="space-y-3 font-sans text-left">
                      {/* Duration */}
                      <div>
                        <label className="block text-[11px] text-slate-500 font-medium">
                          Duration spent (Minutes)
                        </label>
                        <select
                          value={studyTimeLogged}
                          onChange={(e) => setStudyTimeLogged(e.target.value)}
                          className="w-full mt-1 p-2 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                        >
                          <option value="15">15 Minutes (Micro Session)</option>
                          <option value="30">30 Minutes (Standard Interval)</option>
                          <option value="45">45 Minutes (Deep Focus)</option>
                          <option value="60">60 Minutes (Full Block)</option>
                          <option value="120">120 Minutes (Exam Run)</option>
                        </select>
                      </div>

                      {/* Confidence Level */}
                      <div>
                        <label className="block text-[11px] text-slate-500 font-medium select-none">
                          Rate Confidence (defines spaced repetition)
                        </label>
                        <div className="flex justify-between items-center space-x-1.5 mt-1.5">
                          {['1', '2', '3', '4', '5'].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setConfidenceLogged(num as any)}
                              className={`h-8 w-8 rounded-full border text-xs font-extrabold flex items-center justify-center cursor-pointer transition ${
                                confidenceLogged === num
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                        <div className="flex justify-between text-[9px] text-slate-400 mt-1">
                          <span>1 = Completely Lost (Tomorrow)</span>
                          <span>5 = Excellent (30 days)</span>
                        </div>
                      </div>

                      <button
                        onClick={handleRecordSession}
                        className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-xs font-semibold shadow-md cursor-pointer transition duration-150"
                      >
                        Log Study & Schedule
                      </button>
                    </div>
                  </div>
                </div>

                {/* Subtopic checklists */}
                <div className="border-t border-slate-100 pt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left subtopics list */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center">
                      <BookMarked className="h-3.5 w-3.5 mr-1" /> Syllabus Subtopics
                    </h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {activeTopic.subtopics.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic">No subtopics logged yet.</p>
                      ) : (
                        activeTopic.subtopics.map((sub, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 text-xs"
                          >
                            <span className="text-slate-700 truncate w-4/5">{sub}</span>
                            <button
                              onClick={() => handleRemoveSubtopic(sub)}
                              className="text-red-500 hover:text-red-700 hover:underline text-[10px] cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        placeholder="Add subtopic..."
                        value={newSubtopicInput}
                        onChange={(e) => setNewSubtopicInput(e.target.value)}
                        className="flex-1 text-xs border border-slate-200 p-1.5 rounded-lg focus:outline-none focus:border-indigo-500"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddSubtopic();
                        }}
                      />
                      <button
                        onClick={handleAddSubtopic}
                        className="bg-indigo-600 text-white hover:bg-indigo-500 text-xs px-3 rounded-lg cursor-pointer font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* AI Recommendations */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center">
                      <Sparkles className="h-3.5 w-3.5 mr-1 text-indigo-500 animate-pulse" /> Tutor Recommendations
                    </h3>
                    <div className="bg-gradient-to-br from-slate-900 to-indigo-950 p-4 rounded-xl text-white text-[11px] space-y-2 max-h-44 overflow-y-auto">
                      {activeTopic.aiRecommendations.map((rec, i) => (
                        <div key={i} className="flex items-start space-x-2">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <p className="text-slate-200 leading-normal">{rec}</p>
                        </div>
                      ))}
                      {activeTopic.aiRecommendations.length === 0 && (
                        <p className="text-slate-400 italic">No instructions processed yet. Generate curriculum or perform mock quizzes to feed recommendations.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quiz and Chat triggers */}
                <div className="border-t border-slate-100 pt-5 flex justify-end space-x-3">
                  <button
                    onClick={() => onSelectTopicForChat(activeSubject, activeTopic)}
                    className="flex justify-center items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-white font-sans text-xs font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
                  >
                    <MessageSquare className="h-4 w-4 text-indigo-400" />
                    <span>Ask Study Coach</span>
                  </button>

                  <button
                    onClick={() => onSelectTopicForQuiz(activeSubject, activeTopic)}
                    className="flex justify-center items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-xs font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer shadow-md shadow-indigo-600/10"
                  >
                    <Play className="h-4 w-4" />
                    <span>Generate Topic Quiz</span>
                  </button>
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
