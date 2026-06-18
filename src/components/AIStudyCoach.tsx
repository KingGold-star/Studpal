import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Subject, Topic, UserProfile } from '../types';
import {
  MessageSquare,
  Sparkles,
  Send,
  Loader2,
  Brain,
  HelpCircle,
  TrendingUp,
  School,
  GraduationCap,
  Plus,
  Compass,
  Zap,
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
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-msg',
      role: 'tutor',
      text: activeConceptContext
        ? `Hello! I see you are actively reviewing **"${activeConceptContext.topic.name}"** from **${activeConceptContext.subject.name}**. 
        
I am your AI Study Coach. Let's study:
1. Would you like me to **simplify** the core concepts?
2. Shall I generate custom **flashcards**?
3. Or test you with a quick academic **analogy**?

Tell me what you need, customized for your **${user.educationLevel || 'Senior Secondary School'}** background.`
        : `👋 Hello there! I'm your private AI Study Coach. 

As a student studying under the **${user.educationLevel || 'Senior Secondary School'}** curriculum, I will adapt my descriptions to fit your level exactly. 

Select a topic or type a question here! Choose one of our quick commands:
- **"Explain this topic simply"**
- **"Create custom flashcards"**
- **"Simplify study notes"**
- **"Test me with practice questions"**`,
      timestamp: '23:45',
    },
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || sending) return;

    const userMsgId = `user-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setSending(true);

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
          message: textToSend.trim(),
          educationLevel: user.educationLevel || 'Senior Secondary School',
          history: historyPayload,
          currentContext: activeConceptContext
            ? {
                topicName: activeConceptContext.topic.name,
                subjectName: activeConceptContext.subject.name,
              }
            : null,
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
    handleSendMessage(text);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left" id="study-coach-root">
      {/* List Column: Context deck (4-cols) */}
      <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4 flex flex-col justify-between h-140">
        <div className="space-y-4">
          <div className="p-3 bg-indigo-50 border border-indigo-100/60 rounded-xl flex items-center space-x-2.5">
            <School className="h-5 w-5 text-indigo-600 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 font-mono font-bold tracking-wider uppercase block">Education Profile</span>
              <span className="text-xs font-bold text-slate-800 font-sans block">{user.educationLevel || 'Secondary School Tier'}</span>
            </div>
          </div>

          <div className="border border-slate-100 p-4 rounded-xl space-y-2 text-left">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider font-mono">Tutor Persona Profile</span>
            <p className="text-xs text-slate-500 leading-normal font-sans">
              Depending on your profile level, I adjust explanations.
            </p>
            <div className="text-[10px] space-y-1.5 pt-2">
              <div className="flex justify-between border-b border-slate-50 pb-1">
                <span className="text-slate-400">Primary Level:</span>
                 <span className="font-semibold text-slate-700">Fun & analogous analogies</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-1">
                <span className="text-slate-400">Secondary Level:</span>
                 <span className="font-semibold text-slate-700">Curriculum-aligned metrics</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-1">
                <span className="text-slate-400">University Level:</span>
                 <span className="font-semibold text-slate-700">Rigor & source-cited summaries</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Professional Tier:</span>
                 <span className="font-semibold text-slate-700">Industry standards (CFA, AWS)</span>
              </div>
            </div>
          </div>

          {activeConceptContext ? (
            <div className="p-4 bg-indigo-50/40 border border-indigo-200/60 rounded-xl space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-indigo-800 font-mono tracking-widest font-bold uppercase">Focus Context Active</span>
                <button
                  onClick={onClearContext}
                  className="text-[10px] text-indigo-600 underline font-semibold cursor-pointer"
                >
                  Clear context
                </button>
              </div>
              <div>
                <strong className="text-xs text-indigo-950 block leading-tight font-sans">
                  {activeConceptContext.topic.name}
                </strong>
                <p className="text-[10px] text-slate-500 mt-0.5">{activeConceptContext.subject.name}</p>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-400 text-center">
              No topic context active. Choose a topic from your Catalog page and click "Ask Study Coach" to sync target syllabus.
            </div>
          )}
        </div>

        {/* Quick actions panel */}
        <div className="space-y-2">
          <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider font-bold">Quick Inquiries</span>
          <div className="grid grid-cols-2 gap-2 text-xs font-sans">
            <button
              onClick={() => handleQuickCommand('explain')}
              className="py-2 px-2.5 bg-slate-50 border border-slate-150 rounded-xl text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition text-left cursor-pointer flex items-center space-x-1 font-semibold"
            >
              <Compass className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
              <span className="truncate">Explain Simply</span>
            </button>
            <button
              onClick={() => handleQuickCommand('flashcards')}
              className="py-2 px-2.5 bg-slate-50 border border-slate-150 rounded-xl text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition text-left cursor-pointer flex items-center space-x-1 font-semibold"
            >
              <Zap className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              <span className="truncate">Build Cards</span>
            </button>
            <button
              onClick={() => handleQuickCommand('notes')}
              className="py-2 px-2.5 bg-slate-50 border border-slate-150 rounded-xl text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition text-left cursor-pointer flex items-center space-x-1 font-semibold"
            >
              <School className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span className="truncate">Simplify Notes</span>
            </button>
            <button
              onClick={() => handleQuickCommand('test')}
              className="py-2 px-2.5 bg-slate-50 border border-slate-150 rounded-xl text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition text-left cursor-pointer flex items-center space-x-1 font-semibold"
            >
              <Brain className="h-3.5 w-3.5 text-blue-500 shrink-0" />
              <span className="truncate">Test Concepts</span>
            </button>
          </div>
        </div>
      </div>

      {/* Chat Conversation Panel (8-cols) */}
      <div className="lg:col-span-8 bg-white border border-slate-100 rounded-2xl shadow-sm h-140 flex flex-col justify-between overflow-hidden">
        {/* Chat body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4" id="chat-messages-container">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'} text-xs font-sans`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-4 flex flex-col ${
                    isUser
                      ? 'bg-slate-900 text-white rounded-tr-none text-right'
                      : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none text-left'
                  }`}
                >
                  {/* Speaker signature */}
                  <span className={`text-[9px] uppercase font-mono font-bold mb-1 block ${isUser ? 'text-slate-300' : 'text-indigo-600'}`}>
                    {isUser ? 'You' : 'AI Study Coach'}
                  </span>
                  
                  {/* Content markup parsing with linebreaks */}
                  <div className="leading-relaxed whitespace-pre-wrap select-text">
                    {msg.text}
                  </div>

                  <span className={`text-[9px] mt-2 block ${isUser ? 'text-slate-400' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}
          {sending && (
            <div className="flex justify-start text-xs font-sans">
              <div className="bg-slate-50 border border-slate-100 max-w-[85%] rounded-2xl p-4 rounded-tl-none text-left flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                <span className="text-slate-500 font-medium font-sans">Coaching tutor is writing explanations...</span>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Input message form */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center space-x-2 font-sans">
          <input
            type="text"
            placeholder={
              sending ? 'Tutor is pondering...' : 'Ask your Study Coach a question on current curriculum...'
            }
            value={inputMessage}
            disabled={sending}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage(inputMessage);
            }}
            className="flex-1 text-xs border border-slate-200 bg-white p-3 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => handleSendMessage(inputMessage)}
            disabled={sending || !inputMessage.trim()}
            className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition disabled:opacity-50 cursor-pointer shadow-md shadow-indigo-600/15"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
