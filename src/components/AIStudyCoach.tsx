import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Subject, Topic, UserProfile } from '../types';
import { analyticsService } from '../services/analytics';
import {
  MessageSquare,
  Send,
  Loader2,
  Brain,
  School,
  Compass,
  Zap,
  Plus,
  Mic,
  ChevronDown,
  ChevronRight,
  Paperclip,
  HardDrive,
  Image as ImageIcon,
  LayoutGrid,
  Sparkles,
  Check,
  X,
  FileText,
  File,
  BookOpen,
  Sliders,
  PenTool,
  History,
  Clock,
  Trash2,
  Search,
  Square,
} from 'lucide-react';

interface AIStudyCoachProps {
  user: UserProfile;
  subjects: Subject[];
  activeConceptContext?: { subject: Subject; topic: Topic } | null;
  onClearContext?: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  timestamp: string;
}

export default function AIStudyCoach({
  user,
  subjects,
  activeConceptContext,
  onClearContext,
}: AIStudyCoachProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMessages([
        {
          id: 'init-msg',
          role: 'tutor',
          text: "Welcome to your Studpal Coach! 🎉 I'm here to support your learning journey. Whether you need help understanding concepts, organizing your study plan, getting study tips, or preparing for exams, I've got you covered!\n\nWhat would you like to explore or work on today? 😊",
          timestamp: '11:45 AM',
        }
      ]);
      setInitialLoading(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const [inputMessage, setInputMessage] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Premium Gemini input bar states
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
  const [hoveredPlusItem, setHoveredPlusItem] = useState<string | null>(null);
  const [isThinkingMenuOpen, setIsThinkingMenuOpen] = useState(false);
  const [thinkingMode, setThinkingMode] = useState<'reasoning' | 'quick' | 'socratic' | 'creative'>('reasoning');
  const [attachedFiles, setAttachedFiles] = useState<{ id: string; name: string; size: string; type: string; dataUrl?: string }[]>([]);
  const [isDriveOpen, setIsDriveOpen] = useState(false);
  const [isCanvasOpen, setIsCanvasOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [driveSelectedFile, setDriveSelectedFile] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);
  
  // Custom mock study session history data
  const [sessionHistory, setSessionHistory] = useState([
    {
      id: 'hist-1',
      title: '🧬 Chapter 3: Molecular Biology & DNA Structure',
      date: 'Yesterday at 4:15 PM',
      messagesCount: 14,
      brainMode: 'Reasoning',
      summary: 'Deep-dive into Watson-Crick double helix, hydrogen bonding pair ratios, and replication bubble dynamics.',
      transcript: [
        { role: 'user', text: 'Can you explain the difference between purines and pyrimidines?' },
        { role: 'tutor', text: 'Adenine (A) and Guanine (G) are double-ring purines, while Cytosine (C) and Thymine (T) are single-ring pyrimidines. Purines always hydrogen-bond with pyrimidines to maintain a constant 2nm DNA diameter!' }
      ]
    },
    {
      id: 'hist-2',
      title: '📐 Trigonometric Integrals Cheat Sheet & Drills',
      date: '2 days ago at 10:30 AM',
      messagesCount: 8,
      brainMode: 'Turbo Speed',
      summary: 'Focused practice on integration of sin^m(x) cos^n(x) using Pythagorean identities and half-angle formulas.',
      transcript: [
        { role: 'user', text: 'What is the trick for integral of sin^3(x) cos^2(x)?' },
        { role: 'tutor', text: 'Split sin^3(x) into sin^2(x) * sin(x). Replace sin^2(x) with (1 - cos^2(x)) to get (1 - cos^2(x)) * cos^2(x) * sin(x). Then apply u-substitution with u = cos(x) and du = -sin(x)dx!' }
      ]
    },
    {
      id: 'hist-3',
      title: '🧪 Acid-Base Chemical Equilibrium',
      date: '4 days ago',
      messagesCount: 21,
      brainMode: 'Socratic',
      summary: 'Active questioning on pH/pOH balances, Henderson-Hasselbalch buffer calculations, and weak acid ionization constants.',
      transcript: [
        { role: 'user', text: 'How do buffers resist changes in pH?' },
        { role: 'tutor', text: 'Buffers contain both a weak acid and its conjugate base. If you add H+, the conjugate base neutralizes it. If you add OH-, the weak acid neutralizes it. Shall we calculate a buffer pH with the Henderson-Hasselbalch equation?' }
      ]
    },
    {
      id: 'hist-4',
      title: '📚 AP History: Causes of Industrial Revolution',
      date: 'Last week',
      messagesCount: 12,
      brainMode: 'Creative',
      summary: 'Vibrant memory palace mnemonics for the rise of British steam engines, textile innovation, and demographic migration shifts.',
      transcript: [
        { role: 'user', text: 'Help me memorize the main resources needed.' },
        { role: 'tutor', text: 'Let’s use the mnemonic **"C.I.T.Y."**! **C**oal (fuel), **I**ron (construction), **T**ransport (canals), and **Y**ield of crops (agricultural revolution surplus). Visualize a glowing steel city!' }
      ]
    }
  ]);

  const handleLoadHistorySession = (session: typeof sessionHistory[0]) => {
    // Populate the messages list with the session's transcript
    const formattedMessages = session.transcript.map((t, idx) => ({
      id: `loaded-msg-${session.id}-${idx}`,
      role: t.role as 'user' | 'tutor',
      text: t.text,
      timestamp: session.date.includes('at') ? session.date.split(' at ')[1] : '10:00 AM'
    }));
    setMessages([
      {
        id: `init-msg-loaded-${session.id}`,
        role: 'tutor',
        text: `### 📚 Loaded Session: **${session.title}**\n*This is a review of your study session from **${session.date}** using **${session.brainMode}** brain mode. You can continue asking questions right from here!*`,
        timestamp: 'Just now'
      },
      ...formattedMessages
    ]);
    setIsHistoryOpen(false);
  };

  const plusMenuRef = useRef<HTMLDivElement>(null);
  const thinkingMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const speechRecognitionRef = useRef<any>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize input textarea up to 7 lines of height
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      // Line height is approximately 20px, 7 lines limit + vertical padding (12px) = 152px
      const maxHeight = 152;
      textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
    }
  }, [inputMessage]);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (plusMenuRef.current && !plusMenuRef.current.contains(event.target as Node)) {
        setIsPlusMenuOpen(false);
        setHoveredPlusItem(null);
      }
      if (thinkingMenuRef.current && !thinkingMenuRef.current.contains(event.target as Node)) {
        setIsThinkingMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Speech Recognition (Mic integration)
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          alert("Microphone access is not allowed. Please click the microphone icon in your browser's address bar to grant permission.");
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      speechRecognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!speechRecognitionRef.current) {
      alert("Speech recognition is not supported or permitted in this browser environment.");
      return;
    }

    if (isListening) {
      speechRecognitionRef.current.stop();
    } else {
      try {
        speechRecognitionRef.current.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Local File Upload Handler
  const handleLocalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileSizeString = file.size > 1024 * 1024 
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
        : `${(file.size / 1024).toFixed(0)} KB`;
      
      const newAttachment = {
        id: `file-${Date.now()}-${i}`,
        name: file.name,
        size: fileSizeString,
        type: file.type || 'application/octet-stream'
      };

      setAttachedFiles((prev) => [...prev, newAttachment]);
    }
    setIsPlusMenuOpen(false);
    setHoveredPlusItem(null);
  };

  // Mock Google Drive files select
  const handleAttachDriveFile = (fileName: string, fileSize: string) => {
    const newAttachment = {
      id: `drive-${Date.now()}`,
      name: fileName,
      size: fileSize,
      type: 'application/pdf'
    };
    setAttachedFiles((prev) => [...prev, newAttachment]);
    setIsDriveOpen(false);
    setDriveSelectedFile(null);
  };

  // Remove attached file
  const handleRemoveFile = (id: string) => {
    setAttachedFiles((prev) => prev.filter(f => f.id !== id));
  };

  // Canvas drawing states and handlers
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#4f46e5'); 
  const [brushWidth, setBrushWidth] = useState(4);
  const [isEraser, setIsEraser] = useState(false);

  // Initialize canvas when drawing board opens
  useEffect(() => {
    if (isCanvasOpen && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [isCanvasOpen]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    const rect = canvas.getBoundingClientRect();
    
    let clientX = 0;
    let clientY = 0;
    
    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = brushWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? '#ffffff' : brushColor;

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;
    
    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleAttachCanvasSketch = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    
    const newAttachment = {
      id: `canvas-${Date.now()}`,
      name: `sketch_${Date.now().toString().slice(-4)}.png`,
      size: 'Sketch Image',
      type: 'image/png',
      dataUrl: dataUrl
    };

    setAttachedFiles((prev) => [...prev, newAttachment]);
    setIsCanvasOpen(false);
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, initialLoading, sending]);

  useEffect(() => {
    analyticsService.logEvent('ai_chat_started', {
      subject_context: activeConceptContext?.subject.name || 'general',
      topic_context: activeConceptContext?.topic.name || 'general'
    });
  }, []);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() && attachedFiles.length === 0) return;
    if (sending) return;

    // Build user message with attachments visually displayed
    let finalMessageText = textToSend.trim();
    if (attachedFiles.length > 0) {
      const fileListStr = attachedFiles.map(f => `📎 **[${f.name} (${f.size})]**`).join(' ');
      finalMessageText = `${fileListStr}\n\n${finalMessageText}`;
    }

    const userMsgId = `user-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text: finalMessageText || '(Sent attachment only)',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setAttachedFiles([]); // Clear attachment buffer
    setSending(true);

    analyticsService.logEvent('prompt_sent', {
      coaching_mode: thinkingMode,
      has_attachments: attachedFiles.length > 0,
      subject_context: activeConceptContext?.subject.name || 'none',
      topic_context: activeConceptContext?.topic.name || 'none'
    });

    try {
      // Assemble structured conversation history
      const historyPayload = messages.slice(-8).map((msg) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        text: msg.text,
      }));

      const res = await fetch('/api/chat-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: finalMessageText || '(Sent attachment only)',
          educationLevel: user.educationLevel || 'Senior Secondary School',
          history: historyPayload,
          currentContext: activeConceptContext
            ? {
                topicName: activeConceptContext.topic.name,
                subjectName: activeConceptContext.subject.name,
              }
            : null,
          coachingMode: thinkingMode,
        }),
      });

      const data = await res.json();
      const tutorMessage: ChatMessage = {
        id: `tutor-${Date.now()}`,
        role: 'tutor',
        text: data.chatReply || 'I encountered an issue connecting to my tutor matrix. Let’s try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, tutorMessage]);

      analyticsService.logEvent('response_generated', {
        coaching_mode: thinkingMode,
        subject_context: activeConceptContext?.subject.name || 'none',
        topic_context: activeConceptContext?.topic.name || 'none'
      });

      // Command-specific sub-events
      const textLower = finalMessageText.toLowerCase();
      if (textLower.includes('flashcard')) {
        analyticsService.logEvent('flashcards_generated', {
          subject: activeConceptContext?.subject.name || 'none',
          topic: activeConceptContext?.topic.name || 'none'
        });
      } else if (textLower.includes('notes') || textLower.includes('simplify')) {
        analyticsService.logEvent('notes_generated', {
          subject: activeConceptContext?.subject.name || 'none',
          topic: activeConceptContext?.topic.name || 'none'
        });
      } else if (textLower.includes('test') || textLower.includes('challenge') || textLower.includes('questions')) {
        analyticsService.logEvent('quiz_generated', {
          subject: activeConceptContext?.subject.name || 'none',
          topic: activeConceptContext?.topic.name || 'none'
        });
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'tutor',
        text: 'Sorry, I failed to process your chat inquiry due to server network timeouts. Please verify your internet connection.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setSending(false);
    }
  };

  const handleQuickCommand = (command: string) => {
    let text = '';
    const contextPrefix = activeConceptContext
      ? `Regarding our current context topic "${activeConceptContext.topic.name}" under "${activeConceptContext.subject.name}": `
      : '';

    switch (command) {
      case 'explain':
        text = `${contextPrefix}Can you explain the main theoretical concepts simply and provide clear examples?`;
        break;
      case 'flashcards':
        text = `${contextPrefix}Build exactly 3 study flashcards containing key questions and answers.`;
        break;
      case 'notes':
        text = `${contextPrefix}Simplify my notes into high-yield, bulleted study items for speedy review.`;
        break;
      case 'test':
        text = `${contextPrefix}Test me! Ask me 2 short challenge questions on this sector.`;
        break;
      default:
        text = command;
    }
    setInputMessage(text);
  };

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-[#070b16] overflow-hidden" id="study-coach-root">
      {/* Upper header bar exactly like the image */}
      <div className="bg-white dark:bg-[#070b16] border-b border-slate-100 dark:border-slate-800/80 px-6 py-4 flex items-center justify-between font-sans shrink-0">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/20 shrink-0">
            <Brain className="h-5 w-5" />
          </div>
          <div className="text-left">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Studpal AI Coach</h3>
            <span className="text-[10px] font-bold text-emerald-500 tracking-wider flex items-center mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
              ONLINE & READY
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Active Context Alert Banner inside the header */}
          {activeConceptContext && (
            <div className="hidden sm:flex items-center space-x-2 bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 px-3 py-1.5 rounded-xl">
              <div className="text-left">
                <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono font-bold block leading-none uppercase">Context Topic</span>
                <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200 block leading-tight">{activeConceptContext.topic.name}</span>
              </div>
              <button
                onClick={onClearContext}
                className="text-[10px] text-indigo-600 underline font-semibold cursor-pointer ml-2"
              >
                Clear
              </button>
            </div>
          )}

          {/* Premium Clickable History Icon on the right end */}
          <button
            onClick={() => setIsHistoryOpen(true)}
            className="h-10 w-10 bg-slate-50 dark:bg-slate-905 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,1),_inset_-1.5px_-1.5px_3px_rgba(0,0,0,0.05)] dark:shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.05),_inset_-1.5px_-1.5px_3px_rgba(0,0,0,0.4)] shrink-0"
            title="View Study Session History"
          >
            <History className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Conversation Messages List Area */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-50/35 dark:bg-[#02040a]/20" id="chat-messages-container">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'} items-start space-x-3 text-xs font-sans`}
            >
              {/* Left AI Avatar Badge */}
              {!isUser && (
                <div className="h-8 w-8 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 flex items-center justify-center text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 shrink-0 select-none shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,1),_inset_-1.5px_-1.5px_3px_rgba(79,70,229,0.08)] dark:shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.05),_inset_-1.5px_-1.5px_3px_rgba(0,0,0,0.4)]">
                  AI
                </div>
              )}

              {/* Message speech bubble block */}
              <div
                className={`max-w-[75%] rounded-2xl p-4 flex flex-col ${
                  isUser
                    ? 'bg-slate-900 dark:bg-slate-950 text-white rounded-tr-none text-left shadow-[inset_2.5px_2.5px_5px_rgba(255,255,255,0.15),_inset_-2.5px_-2.5px_5px_rgba(0,0,0,0.3)] border border-slate-800/30'
                    : 'bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 rounded-tl-none text-left border-2 border-white/95 dark:border-slate-800/40 shadow-[inset_3px_3px_6px_rgba(255,255,255,1),_inset_-3px_-3px_6px_rgba(148,163,184,0.12),_4px_4px_12px_rgba(148,163,184,0.05)] dark:shadow-[inset_3px_3px_6px_rgba(255,255,255,0.05),_inset_-3px_-3px_6px_rgba(0,0,0,0.45)]'
                }`}
              >
                {/* Content text */}
                <div className={`leading-relaxed select-text text-[13px] font-sans ${isUser ? 'font-bold text-white' : 'font-bold text-slate-800 dark:text-slate-200'}`}>
                  {isUser ? (
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                  ) : (
                    <div className="markdown-body">
                      <ReactMarkdown
                        components={{
                          h1: ({node, ...props}) => <h1 className="text-base sm:text-lg font-black text-slate-950 dark:text-white mt-3 mb-1.5" {...props} />,
                          h2: ({node, ...props}) => <h2 className="text-sm sm:text-base font-black text-slate-950 dark:text-white mt-2.5 mb-1.5" {...props} />,
                          h3: ({node, ...props}) => <h3 className="text-xs sm:text-sm font-black text-slate-950 dark:text-white mt-2 mb-1" {...props} />,
                          h4: ({node, ...props}) => <h4 className="text-xs font-black text-slate-950 dark:text-white mt-1.5 mb-0.5" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-black text-indigo-950 dark:text-indigo-350" {...props} />,
                          p: ({node, ...props}) => <p className="mb-2 last:mb-0 font-bold leading-relaxed text-slate-800 dark:text-slate-200" {...props} />,
                          li: ({node, ...props}) => <li className="font-bold mb-1 leading-relaxed text-slate-800 dark:text-slate-200" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc pl-5 my-1 space-y-1" {...props} />,
                          ol: ({node, ...props}) => <ol className="list-decimal pl-5 my-1 space-y-1" {...props} />,
                        }}
                      >
                        {msg.text}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>

                <span className={`text-[9px] mt-2 block ${isUser ? 'text-slate-400' : 'text-slate-400'}`}>
                  {msg.timestamp}
                </span>
              </div>

              {/* Right ME Avatar Badge */}
              {isUser && (
                <div className="h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-extrabold shrink-0 select-none shadow-sm">
                  ME
                </div>
              )}
            </div>
          );
        })}

        {initialLoading && (
          <div className="flex justify-start items-start space-x-3 text-xs font-sans">
            <div className="h-8 w-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[10px] font-extrabold text-indigo-600 shrink-0 shadow-sm">
              AI
            </div>
            <div className="bg-white rounded-2xl px-5 py-4 rounded-tl-none text-left flex items-center space-x-1.5 shadow-sm">
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
            </div>
          </div>
        )}

        {sending && (
          <div className="flex justify-start items-start space-x-3 text-xs font-sans">
            <div className="h-8 w-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[10px] font-extrabold text-indigo-600 shrink-0 shadow-sm">
              AI
            </div>
            <div className="bg-white rounded-2xl px-5 py-4 rounded-tl-none text-left flex items-center space-x-1.5 shadow-sm">
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Suggestion Quick Chips Bar floating above bottom panel */}
      {!initialLoading && (
        <div className="px-6 pt-3 bg-white border-t border-slate-100 font-sans shrink-0">
          <div 
            className="flex flex-row overflow-x-auto gap-2.5 py-1 justify-start"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <button
              onClick={() => handleQuickCommand("Hi Coach! I'd love to start a quick interactive conversation to help me master my studies. Let's do some quick learning questions or discuss my current subjects!")}
              className="py-2 px-4.5 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-800 hover:text-black transition text-[12px] font-bold cursor-pointer flex items-center space-x-2 shrink-0 select-none shadow-xs"
            >
              <MessageSquare className="h-4 w-4 text-slate-600" />
              <span>Start Quick Study Conversation 💬</span>
            </button>
            <button
              onClick={() => handleQuickCommand("Hi Coach! Can you explain the most difficult concepts in my subjects simply and provide real-world examples?")}
              className="py-2 px-4.5 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-800 hover:text-black transition text-[12px] font-bold cursor-pointer flex items-center space-x-2 shrink-0 select-none shadow-xs"
            >
              <BookOpen className="h-4 w-4 text-slate-600" />
              <span>Explain Difficult Concepts 📖</span>
            </button>
            <button
              onClick={() => handleQuickCommand("Hi Coach! Let's generate a quick practice quiz with interactive feedback on our current study syllabus.")}
              className="py-2 px-4.5 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-800 hover:text-black transition text-[12px] font-bold cursor-pointer flex items-center space-x-2 shrink-0 select-none shadow-xs"
            >
              <Brain className="h-4 w-4 text-slate-600" />
              <span>Generate Quick Practice Quiz 🧠</span>
            </button>
            <button
              onClick={() => handleQuickCommand("Hi Coach! Can you help me brainstorm some effective, customized revision strategies to prepare for my upcoming exams?")}
              className="py-2 px-4.5 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-800 hover:text-black transition text-[12px] font-bold cursor-pointer flex items-center space-x-2 shrink-0 select-none shadow-xs"
            >
              <Compass className="h-4 w-4 text-slate-600" />
              <span>Brainstorm Study Strategies 🎯</span>
            </button>
          </div>
        </div>
      )}

      {/* Input Form Panel exactly matching the premium Gemini input bar style */}
      <div className="p-4 md:p-6 bg-slate-50/50 flex flex-col space-y-2.5 font-sans shrink-0 border-t border-slate-100">
        {/* Attached files preview tags block */}
        {attachedFiles.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-1.5">
            {attachedFiles.map((file) => (
              <div key={file.id} className="flex items-center space-x-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold shadow-xs animate-fade-in">
                {file.type.startsWith('image/') ? (
                  <ImageIcon className="h-3.5 w-3.5 text-pink-500" />
                ) : file.type.startsWith('video/') ? (
                  <FileText className="h-3.5 w-3.5 text-red-500" />
                ) : (
                  <File className="h-3.5 w-3.5 text-indigo-500" />
                )}
                <span className="max-w-[140px] truncate">{file.name}</span>
                <span className="text-[10px] text-slate-400 font-normal">({file.size})</span>
                <button
                  onClick={() => handleRemoveFile(file.id)}
                  className="text-slate-400 hover:text-red-500 cursor-pointer ml-1 font-bold"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Outer pill dark input layout container */}
        <div className="relative flex items-end bg-[#2d2d30] text-white px-3.5 py-2.5 rounded-[28px] shadow-lg transition-all w-full">
          {/* Plus button with floating popover menu */}
          {!isListening && (
            <div className="relative" ref={plusMenuRef}>
              <button
                onClick={() => setIsPlusMenuOpen(!isPlusMenuOpen)}
                className="h-9 w-9 rounded-full hover:bg-neutral-700 text-slate-300 hover:text-white flex items-center justify-center transition duration-150 cursor-pointer select-none"
                title="Add study files, media or canvas sketch"
              >
                <Plus className={`h-5 w-5 transition-transform duration-200 ${isPlusMenuOpen ? 'rotate-45 text-white' : ''}`} />
              </button>

              {/* Dropdown Menu list */}
              {isPlusMenuOpen && (
                <div className="absolute bottom-12 left-0 w-64 bg-[#1e1e1e] border border-[#2c2c2e] rounded-2xl shadow-2xl p-2 z-50 text-slate-300 font-sans text-xs">
                  {/* Local native upload handler */}
                  <button
                    onClick={() => { fileInputRef.current?.click(); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-neutral-800 hover:text-white transition text-left cursor-pointer font-bold"
                  >
                    <Paperclip className="h-4 w-4 text-indigo-400" />
                    <div className="flex flex-col">
                      <span>Upload files</span>
                      <span className="text-[9px] text-slate-500 font-normal">Docs, PDFs, slides, images, videos</span>
                    </div>
                  </button>

                  {/* Cloud Classroom drive picker */}
                  <button
                    onClick={() => { setIsDriveOpen(true); setIsPlusMenuOpen(false); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-neutral-800 hover:text-white transition text-left cursor-pointer font-bold"
                  >
                    <HardDrive className="h-4 w-4 text-blue-400" />
                    <div className="flex flex-col">
                      <span>Add from Drive</span>
                      <span className="text-[9px] text-slate-500 font-normal">Import school shared resources</span>
                    </div>
                  </button>

                  {/* More uploads nested hover dropdown */}
                  <div className="relative">
                    <button
                      onMouseEnter={() => setHoveredPlusItem('uploads')}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-neutral-800 hover:text-white transition text-left cursor-pointer font-bold"
                    >
                      <div className="flex items-center space-x-3">
                        <LayoutGrid className="h-4 w-4 text-emerald-400" />
                        <span>More uploads</span>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                    </button>

                    {hoveredPlusItem === 'uploads' && (
                      <div className="absolute left-[242px] bottom-10 w-44 bg-[#1e1e1e] border border-[#2c2c2e] rounded-xl shadow-xl p-1.5 z-50">
                        <button
                          onClick={() => {
                            const samplePhoto = { id: `photo-${Date.now()}`, name: 'microbiology_slide.png', size: '240 KB', type: 'image/png' };
                            setAttachedFiles((prev) => [...prev, samplePhoto]);
                            setIsPlusMenuOpen(false);
                            setHoveredPlusItem(null);
                          }}
                          className="w-full flex items-center space-x-2 px-2.5 py-2 rounded-lg hover:bg-neutral-800 hover:text-white text-left font-semibold"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-pink-400" />
                          <span>Photos</span>
                        </button>
                        <button
                          onClick={() => {
                            const sampleNotebook = { id: `notebook-${Date.now()}`, name: 'physics_lab_notes.pdf', size: '1.2 MB', type: 'application/pdf' };
                            setAttachedFiles((prev) => [...prev, sampleNotebook]);
                            setIsPlusMenuOpen(false);
                            setHoveredPlusItem(null);
                          }}
                          className="w-full flex items-center space-x-2 px-2.5 py-2 rounded-lg hover:bg-neutral-800 hover:text-white text-left font-semibold"
                        >
                          <FileText className="h-3.5 w-3.5 text-indigo-400" />
                          <span>Notebooks</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <hr className="border-[#2c2c2e] my-1.5" />

                  {/* AI generated molecular illustration */}
                  <button
                    onClick={() => {
                      const generatedImg = { id: `ai-img-${Date.now()}`, name: 'molecular_structure_diagram.png', size: 'AI Rendered', type: 'image/png' };
                      setAttachedFiles((prev) => [...prev, generatedImg]);
                      setIsPlusMenuOpen(false);
                      setHoveredPlusItem(null);
                    }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-neutral-800 hover:text-white transition text-left cursor-pointer font-bold"
                  >
                    <Sparkles className="h-4 w-4 text-purple-400" />
                    <div className="flex flex-col">
                      <span>Create image</span>
                      <span className="text-[9px] text-slate-500 font-normal">Generate molecular illustrations</span>
                    </div>
                  </button>

                  {/* Drawing board canvas */}
                  <button
                    onClick={() => { setIsCanvasOpen(true); setIsPlusMenuOpen(false); }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl hover:bg-neutral-800 hover:text-white transition text-left cursor-pointer font-bold"
                  >
                    <PenTool className="h-4 w-4 text-amber-400" />
                    <div className="flex flex-col">
                      <span>Canvas Sketch</span>
                      <span className="text-[9px] text-slate-500 font-normal">Sketch physics, geometry or graphs</span>
                    </div>
                  </button>

                  {/* Expanded learning tools nested menu */}
                  <div className="relative">
                    <button
                      onMouseEnter={() => setHoveredPlusItem('tools')}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-neutral-800 hover:text-white transition text-left cursor-pointer font-bold"
                    >
                      <div className="flex items-center space-x-3">
                        <Sliders className="h-4 w-4 text-orange-400" />
                        <span>More tools</span>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                    </button>

                    {hoveredPlusItem === 'tools' && (
                      <div className="absolute left-[242px] bottom-0 w-44 bg-[#1e1e1e] border border-[#2c2c2e] rounded-xl shadow-xl p-1.5 z-50">
                        <button
                          onClick={() => {
                            setInputMessage((prev) => prev ? `${prev} [Guided Learning Mode]` : "Guided Learning Mode");
                            setIsPlusMenuOpen(false);
                            setHoveredPlusItem(null);
                          }}
                          className="w-full flex items-center space-x-2 px-2.5 py-2 rounded-lg hover:bg-neutral-800 hover:text-white text-left font-semibold"
                        >
                          <span>Guided Learning</span>
                        </button>
                        <button
                          onClick={() => {
                            setInputMessage((prev) => prev ? `${prev} [Code, write or slides]` : "Code, write or slides");
                            setIsPlusMenuOpen(false);
                            setHoveredPlusItem(null);
                          }}
                          className="w-full flex items-center space-x-2 px-2.5 py-2 rounded-lg hover:bg-neutral-800 hover:text-white text-left font-semibold"
                        >
                          <span>Code, write or slides</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Hidden upload selector supporting diverse educational file uploads */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleLocalFileUpload}
            className="hidden"
            multiple
            accept=".pdf,.doc,.docx,.txt,.csv,.ppt,.pptx,.xls,.xlsx,image/*,video/*,audio/*"
          />

          {/* Styled translucent premium input area */}
          {isListening ? (
            <div className="flex-1 flex items-center justify-center space-x-[4px] h-[36px] overflow-hidden mx-4">
              {Array.from({ length: 36 }).map((_, i) => {
                const delay = (i % 8) * 0.12;
                const duration = 0.7 + (i % 5) * 0.15;
                const baseHeight = 8 + Math.abs(Math.sin(i * 0.18)) * 14;
                return (
                  <div
                    key={i}
                    className="w-[3px] bg-slate-300 rounded-full voice-wave-bar"
                    style={{
                      height: `${baseHeight}px`,
                      animationDelay: `${delay}s`,
                      animationDuration: `${duration}s`,
                    }}
                  />
                );
              })}
            </div>
          ) : (
            <>
              <textarea
                ref={textareaRef}
                placeholder={sending ? 'Studpal Coach is preparing an extensive reply...' : 'Ask Studpal'}
                value={inputMessage}
                disabled={sending}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(inputMessage);
                  }
                }}
                rows={1}
                className="flex-1 bg-transparent text-white placeholder-neutral-500 font-sans text-sm outline-none border-0 ring-0 focus:ring-0 focus:outline-none ml-2.5 w-full py-1.5 font-semibold resize-none max-h-[152px] overflow-y-auto leading-relaxed"
              />

              {/* Thinking Mode Dropdown Menu picker */}
              <div className="relative mr-2 text-xs shrink-0 select-none" ref={thinkingMenuRef}>
                <button
                  onClick={() => setIsThinkingMenuOpen(!isThinkingMenuOpen)}
                  className="flex items-center space-x-1 px-2.5 py-1.5 rounded-full bg-[#3a3a3c] hover:bg-[#48484a] text-slate-200 hover:text-white transition cursor-pointer font-bold text-[11px]"
                >
                  <span>
                    {thinkingMode === 'reasoning' && 'Thinking'}
                    {thinkingMode === 'quick' && 'Turbo Speed'}
                    {thinkingMode === 'socratic' && 'Socratic'}
                    {thinkingMode === 'creative' && 'Creative'}
                  </span>
                  <ChevronDown className="h-3 w-3 text-slate-400 ml-1.5" />
                </button>

                {isThinkingMenuOpen && (
                  <div className="absolute bottom-10 right-0 w-56 bg-[#1e1e1e] border border-[#2c2c2e] rounded-2xl shadow-2xl p-1.5 z-50 text-slate-300 font-sans text-[11px]">
                    <div className="px-2.5 py-1 text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1">Coaching Brain Mode</div>
                    
                    <button
                      onClick={() => { setThinkingMode('reasoning'); setIsThinkingMenuOpen(false); }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-neutral-800 transition text-left font-semibold ${thinkingMode === 'reasoning' ? 'bg-neutral-800 text-white' : ''}`}
                    >
                      <div className="flex flex-col">
                        <span className="font-bold">Deep Reasoning</span>
                        <span className="text-[9px] text-slate-400 font-normal">Progressive thinking step-by-step</span>
                      </div>
                      {thinkingMode === 'reasoning' && <Check className="h-3.5 w-3.5 text-indigo-400" />}
                    </button>

                    <button
                      onClick={() => { setThinkingMode('quick'); setIsThinkingMenuOpen(false); }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-neutral-800 transition text-left font-semibold ${thinkingMode === 'quick' ? 'bg-neutral-800 text-white' : ''}`}
                    >
                      <div className="flex flex-col">
                        <span className="font-bold">Turbo Speed</span>
                        <span className="text-[9px] text-slate-400 font-normal">Direct, condensed facts & recall keys</span>
                      </div>
                      {thinkingMode === 'quick' && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                    </button>

                    <button
                      onClick={() => { setThinkingMode('socratic'); setIsThinkingMenuOpen(false); }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-neutral-800 transition text-left font-semibold ${thinkingMode === 'socratic' ? 'bg-neutral-800 text-white' : ''}`}
                    >
                      <div className="flex flex-col">
                        <span className="font-bold">Socratic Guide</span>
                        <span className="text-[9px] text-slate-400 font-normal">Guides self-learning through questions</span>
                      </div>
                      {thinkingMode === 'socratic' && <Check className="h-3.5 w-3.5 text-amber-400" />}
                    </button>

                    <button
                      onClick={() => { setThinkingMode('creative'); setIsThinkingMenuOpen(false); }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-neutral-800 transition text-left font-semibold ${thinkingMode === 'creative' ? 'bg-neutral-800 text-white' : ''}`}
                    >
                      <div className="flex flex-col">
                        <span className="font-bold">Creative Companion</span>
                        <span className="text-[9px] text-slate-400 font-normal">Colorful mnemonics & high energy</span>
                      </div>
                      {thinkingMode === 'creative' && <Check className="h-3.5 w-3.5 text-purple-400" />}
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Microphone speech recorder trigger */}
          <button
            onClick={toggleListening}
            className={`h-9 w-9 rounded-full flex items-center justify-center transition duration-150 cursor-pointer mr-1.5 ${isListening ? 'bg-red-600 text-white animate-pulse' : 'hover:bg-neutral-700 text-slate-300 hover:text-white'}`}
            title={isListening ? 'Recording voice... Click to stop' : 'Speech input'}
          >
            {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-5 w-5" />}
          </button>

          {/* Submission button inside pill bar */}
          {(inputMessage.trim() || attachedFiles.length > 0) && (
            <button
              onClick={() => handleSendMessage(inputMessage)}
              disabled={sending}
              className="h-9 w-9 bg-white text-[#1c1c1e] hover:bg-neutral-200 rounded-full flex items-center justify-center transition duration-150 cursor-pointer shadow-md shrink-0 font-bold"
              title="Submit Prompt"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          )}
        </div>
      </div>

      {/* Google Drive mock explorer overlay dialog */}
      {isDriveOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[100] animate-fade-in font-sans p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-md overflow-hidden animate-scale-in text-slate-800 text-left">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <HardDrive className="h-5 w-5 text-blue-400" />
                <span className="font-bold text-sm">My Google Drive Classroom Docs</span>
              </div>
              <button onClick={() => setIsDriveOpen(false)} className="text-slate-400 hover:text-white transition cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 max-h-[320px] overflow-y-auto">
              <p className="text-[11px] text-slate-500 font-semibold mb-2">Select a cloud study material to attach:</p>
              
              <div 
                onClick={() => handleAttachDriveFile('Biology_Human_Anatomy_Ch3.pdf', '4.2 MB')}
                className="p-3 border border-slate-100 rounded-2xl hover:bg-slate-50 transition cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="bg-red-50 text-red-600 p-2.5 rounded-xl text-xs font-bold font-mono">PDF</div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-800">Biology_Human_Anatomy_Ch3.pdf</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Modified 2 days ago</p>
                  </div>
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold">4.2 MB</span>
              </div>

              <div 
                onClick={() => handleAttachDriveFile('Advanced_Calculus_Integration_Formula_Sheet.pdf', '1.8 MB')}
                className="p-3 border border-slate-100 rounded-2xl hover:bg-slate-50 transition cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="bg-red-50 text-red-600 p-2.5 rounded-xl text-xs font-bold font-mono">PDF</div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-800">Advanced_Calculus_Formula_Sheet.pdf</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Modified 1 week ago</p>
                  </div>
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold">1.8 MB</span>
              </div>

              <div 
                onClick={() => handleAttachDriveFile('Chemistry_Organic_Synthesis_Guide.docx', '840 KB')}
                className="p-3 border border-slate-100 rounded-2xl hover:bg-slate-50 transition cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl text-xs font-bold font-mono">DOC</div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-800">Chemistry_Organic_Synthesis_Guide.docx</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Modified yesterday</p>
                  </div>
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold">840 KB</span>
              </div>
            </div>
            <div className="bg-slate-50 p-4 flex justify-end">
              <button 
                onClick={() => setIsDriveOpen(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive blackboard drawing canvas overlay */}
      {isCanvasOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[100] animate-fade-in font-sans p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in text-slate-800 text-left">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <PenTool className="h-5 w-5 text-amber-400" />
                <span className="font-bold text-sm">Studpal Interactive Blackboard Canvas</span>
              </div>
              <button onClick={() => setIsCanvasOpen(false)} className="text-slate-400 hover:text-white transition cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-5 space-y-4">
              <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
                Draw biological diagrams, physics systems, or math formulas directly. We'll convert your sketch to a high-contrast slide to attaches instantly!
              </p>

              <div className="border-2 border-dashed border-slate-200 rounded-2xl overflow-hidden bg-white relative">
                <canvas
                  ref={canvasRef}
                  width={440}
                  height={260}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full bg-white cursor-crosshair touch-none"
                />
              </div>

              {/* Drawing Controls and colors */}
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Color:</span>
                  {['#4f46e5', '#ef4444', '#10b981', '#f59e0b', '#000000'].map((col) => (
                    <button
                      key={col}
                      onClick={() => { setBrushColor(col); setIsEraser(false); }}
                      style={{ backgroundColor: col }}
                      className={`h-6 w-6 rounded-full transition-all border cursor-pointer ${brushColor === col && !isEraser ? 'ring-2 ring-offset-2 ring-slate-800 scale-110' : 'border-slate-200'}`}
                    />
                  ))}
                  <button
                    onClick={() => setIsEraser(true)}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-md border cursor-pointer transition ${isEraser ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'}`}
                  >
                    Eraser 🧽
                  </button>
                </div>

                {/* Stroke Thickness Slider */}
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Size:</span>
                  <input
                    type="range"
                    min="1"
                    max="12"
                    value={brushWidth}
                    onChange={(e) => setBrushWidth(Number(e.target.value))}
                    className="w-20 accent-indigo-600"
                  />
                  <span className="text-xs font-bold text-slate-700 w-4">{brushWidth}px</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4 flex justify-between items-center">
              <button
                onClick={() => {
                  const canvas = canvasRef.current;
                  if (canvas) {
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                      ctx.fillStyle = '#ffffff';
                      ctx.fillRect(0, 0, canvas.width, canvas.height);
                    }
                  }
                }}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Clear Canvas
              </button>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => setIsCanvasOpen(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAttachCanvasSketch}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/20 transition cursor-pointer"
                >
                  Attach Sketch 🎨
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive premium sidebar / dialog drawer for conversation history */}
      {isHistoryOpen && (
        <div className="fixed inset-0 bg-[#030712]/50 backdrop-blur-md flex justify-end z-[100] animate-fade-in font-sans">
          <div className="bg-white dark:bg-[#030712] w-full sm:max-w-md h-full shadow-2xl flex flex-col border-l border-slate-100 dark:border-slate-800/80 animate-slide-in text-slate-800 dark:text-slate-200 text-left">
            
            {/* Header bar */}
            <div className="bg-gradient-to-r from-slate-900 via-[#0e1629] to-slate-950 border-b border-indigo-500/10 dark:border-slate-800/60 p-5 flex justify-between items-center shrink-0">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                  <History className="h-5 w-5 text-indigo-400" />
                </div>
                <div>
                  <span className="font-extrabold text-sm tracking-tight text-white block">Study Session History</span>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Review and resume past chats</span>
                </div>
              </div>
              <button 
                onClick={() => setIsHistoryOpen(false)} 
                className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
                title="Close History"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Search and filtering bar */}
            <div className="p-4 bg-slate-50/50 dark:bg-slate-900/30 border-b border-slate-100 dark:border-slate-800/50 shrink-0">
              <div className="relative">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  placeholder="Search past session topics..."
                  value={historySearchQuery}
                  onChange={(e) => setHistorySearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-150 border border-slate-200/80 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium placeholder-slate-400 dark:placeholder-slate-600 shadow-xs"
                />
              </div>
            </div>

            {/* List area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/20 dark:bg-[#02040a]/40">
              {sessionHistory.filter(item => 
                item.title.toLowerCase().includes(historySearchQuery.toLowerCase()) ||
                item.summary.toLowerCase().includes(historySearchQuery.toLowerCase())
              ).length === 0 ? (
                <div className="py-16 text-center text-slate-400 dark:text-slate-500 space-y-3">
                  <div className="p-3 bg-slate-100 dark:bg-slate-900/40 w-fit mx-auto rounded-full">
                    <Clock className="h-8 w-8 mx-auto text-slate-400 dark:text-slate-500" />
                  </div>
                  <p className="text-xs font-bold tracking-tight">No matching study sessions found</p>
                </div>
              ) : (
                sessionHistory
                  .filter(item => 
                    item.title.toLowerCase().includes(historySearchQuery.toLowerCase()) ||
                    item.summary.toLowerCase().includes(historySearchQuery.toLowerCase())
                  )
                  .map((session) => {
                    const badge = (() => {
                      switch (session.brainMode?.toUpperCase()) {
                        case 'REASONING':
                          return {
                            bg: 'bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100/40 dark:border-indigo-900/30',
                            icon: <Brain className="h-3 w-3 text-indigo-500 dark:text-indigo-400 mr-1" />,
                            label: 'REASONING MODE'
                          };
                        case 'SOCRATIC':
                          return {
                            bg: 'bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100/40 dark:border-emerald-900/30',
                            icon: <BookOpen className="h-3 w-3 text-emerald-500 dark:text-emerald-400 mr-1" />,
                            label: 'SOCRATIC MODE'
                          };
                        case 'TURBO':
                        case 'TURBO SPEED':
                        default:
                          return {
                            bg: 'bg-amber-50/70 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100/40 dark:border-amber-900/30',
                            icon: <Zap className="h-3 w-3 text-amber-500 dark:text-amber-400 mr-1 animate-pulse" />,
                            label: 'TURBO SPEED MODE'
                          };
                      }
                    })();

                    return (
                      <div 
                        key={session.id}
                        className="p-5 bg-white dark:bg-[#070b16] border border-slate-100 dark:border-slate-800/80 hover:border-indigo-100 dark:hover:border-indigo-950/80 rounded-2xl shadow-[0_2px_8px_-3px_rgba(0,0,0,0.03)] hover:shadow-md hover:scale-[1.01] transition-all duration-200 text-left group relative flex flex-col justify-between overflow-hidden"
                      >
                        <div>
                          <div className="flex justify-between items-center mb-3">
                            <span className={`inline-flex items-center text-[9px] px-2 py-0.5 rounded-lg font-bold tracking-wider ${badge.bg}`}>
                              {badge.icon}
                              {badge.label}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{session.date}</span>
                          </div>
                          
                          <h4 className="text-xs font-bold text-slate-850 dark:text-slate-150 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition mb-1.5 pr-6 tracking-tight line-clamp-2 leading-snug">
                            {session.title}
                          </h4>
                          
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-4 line-clamp-3">
                            {session.summary}
                          </p>
                        </div>

                        <div className="flex justify-between items-center border-t border-slate-50 dark:border-slate-800/40 pt-3">
                          <span className="inline-flex items-center text-[10px] text-slate-400 dark:text-slate-500 font-bold tracking-wide uppercase bg-slate-50/60 dark:bg-slate-900/50 px-2 py-1 rounded-lg border border-slate-100/60 dark:border-slate-850">
                            <MessageSquare className="h-3 w-3 mr-1 text-slate-400 dark:text-slate-500" /> {session.messagesCount} logs
                          </span>
                          
                          <div className="flex space-x-2">
                            {deletingSessionId === session.id ? (
                              <div className="flex items-center space-x-1.5 animate-fade-in bg-red-50/70 dark:bg-red-950/20 px-2.5 py-1 rounded-xl border border-red-100/60 dark:border-red-950/50">
                                <span className="text-[9px] text-red-600 dark:text-red-400 font-extrabold tracking-tight">Delete?</span>
                                <button
                                  onClick={() => {
                                    setSessionHistory(prev => prev.filter(p => p.id !== session.id));
                                    setDeletingSessionId(null);
                                  }}
                                  className="px-2.5 py-0.5 bg-red-600 hover:bg-red-700 text-white text-[9px] font-bold rounded-lg transition cursor-pointer"
                                >
                                  Yes
                                </button>
                                <button
                                  onClick={() => setDeletingSessionId(null)}
                                  className="px-2.5 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[9px] font-bold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setDeletingSessionId(session.id);
                                }}
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition cursor-pointer flex items-center justify-center border border-transparent hover:border-red-100/30"
                                title="Delete session"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            
                            <button
                              onClick={() => handleLoadHistorySession(session)}
                              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-650 dark:hover:bg-indigo-600 text-white text-[10px] font-extrabold rounded-xl transition duration-150 shadow-sm hover:shadow-md cursor-pointer flex items-center space-x-1 hover:scale-[1.02] active:scale-[0.98] select-none"
                            >
                              <span>Load Session</span>
                              <Sparkles className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>

            {/* Footer with actions */}
            <div className="bg-slate-50 dark:bg-slate-900/60 p-4 border-t border-slate-150/65 dark:border-slate-850 flex justify-between items-center shrink-0">
              {showClearConfirm ? (
                <div className="flex items-center space-x-2 bg-red-50/70 dark:bg-red-950/20 px-3 py-1.5 rounded-xl animate-fade-in border border-red-100/60 dark:border-red-950/50">
                  <span className="text-xs text-red-600 dark:text-red-450 font-bold">Clear all logs?</span>
                  <button
                    onClick={() => {
                      setSessionHistory([]);
                      setShowClearConfirm(false);
                    }}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition cursor-pointer"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setShowClearConfirm(true);
                  }}
                  disabled={sessionHistory.length === 0}
                  className="px-4 py-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800/40"
                >
                  Clear All Logs
                </button>
              )}
              
              <button 
                onClick={() => setIsHistoryOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition cursor-pointer hover:shadow-md select-none flex items-center space-x-1"
              >
                <span>Close History</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

