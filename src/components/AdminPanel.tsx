import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  Award,
  BookOpen,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  FileText,
  Mail,
  ShieldCheck,
  CheckCircle,
  Clock,
  Sparkles,
  BarChart2,
  Users,
  Settings,
  Flame,
  MessageSquare,
  Volume2,
} from 'lucide-react';

interface AdminPanelProps {
  onAddAdminNotification: (title: string, desc: string) => void;
}

export default function AdminPanel({ onAddAdminNotification }: AdminPanelProps) {
  const [adminTab, setAdminTab] = useState<'analytics' | 'prompts' | 'tickets'>('analytics');
  
  // Prompt states tuning
  const [curriculumPrompt, setCurriculumPrompt] = useState('You are a high-level educational curriculum engineer. Based on the student\'s learning goal: "{{goal}}", generate subjects structure...');
  const [coachPrompt, setCoachPrompt] = useState('You are an intelligent educational tutor. Provide informative, encouraging, and clear explanations based on {{level}} tier...');

  // Support ticket records
  const [tickets, setTickets] = useState([
    { id: 't1', user: 'adeyemibola2569@gmail.com', subject: 'Stripe Payment Validation', status: 'Open', date: '2026-06-10' },
    { id: 't2', user: 'johndoe@yahoo.com', subject: 'WAEC Mathematics Syllabus mismatch', status: 'Resolved', date: '2026-06-08' },
    { id: 't3', user: 'parent.test@gmail.com', subject: 'Weekly digest report missing notes', status: 'In-progress', date: '2026-06-09' }
  ]);

  // Global Announcement Broadcast trigger
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementDesc, setAnnouncementDesc] = useState('');

  const handleBroadcastAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle.trim() || !announcementDesc.trim()) return;
    onAddAdminNotification(announcementTitle.trim(), announcementDesc.trim());
    setAnnouncementTitle('');
    setAnnouncementDesc('');
    alert('Announcement broadcasted successfully! In-app notification sent to all active candidates.');
  };

  const handleSolveTicket = (id: string) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'Resolved' } : t));
    alert('Ticket marked as resolved.');
  };

  return (
    <div className="space-y-6 text-left animate-fade-in" id="admin-panel-root">
      {/* 1. Header Navigation block */}
      <div className="flex justify-between items-center bg-white p-5 border border-slate-100 shadow-sm rounded-2xl font-sans">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">SaaS Platform Admin Command Center</h1>
            <p className="text-xs text-slate-500 font-sans">
              Admin boundaries for analytical tracking, school registry, support tickets, and prompt configuration
            </p>
          </div>
        </div>
      </div>

      {/* Selector ribbon */}
      <div className="flex space-x-1.5 border-b border-slate-150 font-sans text-xs">
        <button
          onClick={() => setAdminTab('analytics')}
          className={`py-2 px-4 font-semibold border-b-2 transition cursor-pointer ${
            adminTab === 'analytics'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          View Analytics
        </button>
        <button
          onClick={() => setAdminTab('prompts')}
          className={`py-2 px-4 font-semibold border-b-2 transition cursor-pointer ${
            adminTab === 'prompts'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Manage AI Prompts
        </button>
        <button
          onClick={() => setAdminTab('tickets')}
          className={`py-2 px-4 font-semibold border-b-2 transition cursor-pointer ${
            adminTab === 'tickets'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Support Tickets ({tickets.filter(t => t.status !== 'Resolved').length})
        </button>
      </div>

      {/* =========================================================
         TAB 1: ANALYTICS HUB & ANNOUNCEMENT BROADCASTER
         ========================================================= */}
      {adminTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left" id="admin-analytics-tab">
          {/* Broadcaster (4-cols) */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4 flex flex-col justify-between min-h-110">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 font-sans flex items-center">
                <Volume2 className="h-5 w-5 mr-1.5 text-indigo-500 shrink-0" /> Broadcast Announcement
              </h3>
              <p className="text-[11.5px] text-slate-500 leading-normal font-sans">
                Post an announcement to trigger immediate, high-priority in-app notification indicators to all active candidates.
              </p>

              <form onSubmit={handleBroadcastAnnouncement} className="space-y-4 font-sans text-xs">
                <div>
                  <label className="font-semibold text-slate-500">Announcement Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Server Maintenance or New JAMB Syllabus Upgrades"
                    required
                    value={announcementTitle}
                    onChange={(e) => setAnnouncementTitle(e.target.value)}
                    className="w-full mt-1 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-500">Overview Contents</label>
                  <textarea
                    placeholder="Provide specific notes or release parameters..."
                    required
                    value={announcementDesc}
                    rows={3}
                    onChange={(e) => setAnnouncementDesc(e.target.value)}
                    className="w-full mt-1 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 text-white font-bold text-xs py-2 rounded-xl hover:bg-slate-800 transition shadow cursor-pointer"
                >
                  Broadcast Announcement
                </button>
              </form>
            </div>

            <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center space-x-2 text-[10px] text-indigo-950 leading-tight">
              <Sparkles className="h-4 w-4 shrink-0 text-indigo-600 animate-pulse" />
              <span>Syllabus announcements are cached offline for pupils reviewing on low speed grids.</span>
            </div>
          </div>

          {/* SaaS metrics charts (8-cols) */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-slate-900 font-sans flex items-center">
              <BarChart2 className="h-5 w-5 mr-1 text-indigo-600" /> Platform Multi-Tenant Health
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="border border-slate-50 p-4 rounded-xl text-left bg-slate-50/50 h-24 flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-mono font-bold block uppercase">Total Users</span>
                <strong className="text-xl font-bold font-sans text-slate-800">4,815 Candidates</strong>
              </div>

              <div className="border border-slate-50 p-4 rounded-xl text-left bg-slate-50/50 h-24 flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-mono font-bold block uppercase">Active Schools</span>
                <strong className="text-xl font-bold text-slate-800 font-sans">12 Schools</strong>
              </div>

              <div className="border border-slate-50 p-4 rounded-xl text-left bg-indigo-50/30 h-24 flex flex-col justify-between">
                <span className="text-[10px] text-indigo-800 font-mono font-bold block uppercase">Premium Converts</span>
                <strong className="text-xl font-bold text-indigo-950 font-sans">15.4% Rate</strong>
              </div>

              <div className="border border-slate-50 p-4 rounded-xl text-left bg-slate-50/50 h-24 flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-mono font-bold block uppercase">AI Requests</span>
                <strong className="text-xl font-bold text-slate-800 font-sans">28.4K Actions</strong>
              </div>
            </div>

            {/* Simulated list of Active Schools */}
            <div className="space-y-3">
              <span className="text-[10px] text-slate-400 font-mono font-semibold uppercase tracking-wider block">
                Tenant Organizations / Registered Schools Directory
              </span>
              <div className="border border-slate-100 rounded-xl overflow-hidden font-sans text-xs">
                {[
                  { name: 'Lagoon Secondary School', students: 185, status: 'Premium Integration', statusStyle: 'bg-emerald-50 text-emerald-700' },
                  { name: 'Corona Trust Primary Academy', students: 340, status: 'Premium Integration', statusStyle: 'bg-emerald-50 text-emerald-700' },
                  { name: 'Atlantic University Research Dept', students: 85, status: 'Developer Sandbox', statusStyle: 'bg-slate-100 text-slate-600' }
                ].map((org, i) => (
                  <div key={i} className="p-3 bg-white border-b border-slate-50 flex justify-between items-center text-left">
                    <div>
                      <strong className="text-slate-800 block leading-tight">{org.name}</strong>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{org.students} Active credentials accounts</span>
                    </div>
                    <span className={`py-0.5 px-2 rounded text-[10px] uppercase font-mono tracking-wide font-bold ${org.statusStyle}`}>
                      {org.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
         TAB 2: AI PROMPTS ARCHITECTURE
         ========================================================= */}
      {adminTab === 'prompts' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6 font-sans">
          <div className="border-b border-slate-50 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center">
              <Sparkles className="h-5 w-5 mr-1.5 text-indigo-600 animate-pulse" /> AI System Prompts Configurator
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Refine baseline context frameworks passed to Gemini API endpoints.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            {/* Model block */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl select-none">
              <span className="text-[9px] text-indigo-700 font-mono font-bold uppercase block">Core Model Active</span>
              <strong className="text-xs text-slate-800 block mt-0.5">models/gemini-3.5-flash</strong>
            </div>

            {/* Syllabus prompts */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">AI Curriculum Builder Context Prompt</label>
              <textarea
                value={curriculumPrompt}
                onChange={(e) => setCurriculumPrompt(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-indigo-500 font-mono text-slate-600"
                rows={3}
              />
            </div>

            {/* Tutor prompts */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">AI Study Coach (conversational tutor) Context Prompt</label>
              <textarea
                value={coachPrompt}
                onChange={(e) => setCoachPrompt(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-indigo-500 font-mono text-slate-600"
                rows={3}
              />
            </div>

            <button
              onClick={() => alert('AI Model system prompts updated successfully. Aligned next-turn requests.')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-5 rounded-xl transition cursor-pointer"
            >
              Update Prompt Structures
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
         TAB 3: SUPPORT TICKETS LIST
         ========================================================= */}
      {adminTab === 'tickets' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4 font-sans text-xs">
          <div className="border-b border-slate-50 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center">
              <MessageSquare className="h-5 w-5 mr-1.5 text-indigo-600" /> Platform Support Tickets
            </h3>
            <p className="text-xs text-slate-500 mt-1">Audit customer inquiries regarding plans, school codes and syllabus requests.</p>
          </div>

          <div className="space-y-3">
            {tickets.map((t) => {
              const badgeStyles =
                t.status === 'Resolved'
                  ? 'bg-green-50 text-green-700 border-green-150'
                  : 'bg-amber-50 text-amber-700 border-amber-100';

              return (
                <div key={t.id} className="p-3 border border-slate-100 rounded-xl flex justify-between items-center text-left">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <strong className="text-slate-800 block text-xs">{t.subject}</strong>
                      <span className={`py-0.5 px-1.5 rounded font-mono text-[8px] uppercase font-semibold border ${badgeStyles}`}>
                        {t.status}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 block font-mono italic">
                      User: {t.user} • Posted: {t.date}
                    </span>
                  </div>

                  {t.status !== 'Resolved' && (
                    <button
                      onClick={() => handleSolveTicket(t.id)}
                      className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
