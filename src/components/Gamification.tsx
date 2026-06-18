import React from 'react';
import { motion } from 'motion/react';
import { UserProfile, ActivityLog, Badge } from '../types';
import { DEFAULT_BADGES } from '../data/mockAcademicData';
import {
  Award,
  Zap,
  Flame,
  TrendingUp,
  GraduationCap,
  Sparkles,
  Trophy,
  History,
  CheckCircle,
  Clock,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';

interface GamificationProps {
  user: UserProfile;
  activityLogs: ActivityLog[];
}

export default function Gamification({ user, activityLogs }: GamificationProps) {
  // Level threshold parameters (1000 XP per level)
  const xpThreshold = 1000;
  const currentXpInLevel = user.xp % xpThreshold;
  const progressPercent = Math.min((currentXpInLevel / xpThreshold) * 100, 100);

  // Simulated Global rank candidates
  const competitiveLeaderboard = [
    { name: 'Sarah Alabi', level: 8, xp: 7850, activeBadge: 'Grand Academician' },
    { name: 'David Carter', level: 6, xp: 5900, activeBadge: 'Unstoppable Mind' },
    { name: 'Efe Chukwu', level: 5, xp: 4850, activeBadge: 'Topic Slayer' },
    { name: `${user.firstName || 'Learner'} (You)`, level: user.level, xp: user.xp, activeBadge: user.level >= 3 ? 'Consistency Star' : 'First Step', isSelf: true },
    { name: 'Blessing Williams', level: 4, xp: 3900, activeBadge: 'Consistency Star' },
    { name: 'John Doe', level: 3, xp: 2100, activeBadge: 'First Step' },
  ].sort((a, b) => b.xp - a.xp);

  const globalRank = competitiveLeaderboard.findIndex((item) => item.isSelf) + 1;

  return (
    <div className="space-y-6 text-left" id="gamification-root">
      {/* Dynamic Upper Hero Box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core progressive level stat panel */}
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 border border-indigo-950 p-6 rounded-2xl shadow-xl text-white md:col-span-2 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="bg-indigo-500/15 border border-indigo-500/35 text-indigo-300 font-mono text-[10px] px-2.5 py-1 rounded-full uppercase tracking-widest font-semibold">
                Classroom Standing
              </span>
              <h2 className="text-3xl font-extrabold text-white mt-3 font-sans">Level {user.level} Academian</h2>
              <p className="text-xs text-slate-300 font-sans mt-0.5">
                Maintain streak study loops to unlock double-XP boosters
              </p>
            </div>
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
              <GraduationCap className="h-8 w-8 text-indigo-400 animate-pulse" />
            </div>
          </div>

          <div className="space-y-2 mt-6">
            <div className="flex justify-between text-xs font-mono text-slate-300">
              <span>XP Level progress ({currentXpInLevel} / {xpThreshold} XP)</span>
              <span className="font-semibold">{Math.round(progressPercent)}% completed</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700/55 p-0.5">
              <div
                style={{ width: `${progressPercent}%` }}
                className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-300"
              />
            </div>
          </div>
        </div>

        {/* Highlight Streak & statistics block */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center text-slate-500 pb-3 border-b border-slate-50">
            <span className="text-xs font-mono tracking-wider uppercase font-extrabold">Streak Boost</span>
            <Flame className="h-5 w-5 text-rose-500 animate-bounce" />
          </div>

          <div className="py-2 text-left">
            <h3 className="text-4xl font-extrabold font-sans text-slate-800">
              {user.streak} <span className="text-lg font-normal text-slate-400">Days</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-normal font-sans">
              Streak active! Re-study target spaced revision cards to retain double point multipliers.
            </p>
          </div>

          <div className="bg-rose-50 border border-rose-100 p-2.5 rounded-xl flex items-center space-x-2 text-[10px] text-rose-800 leading-tight">
            <Zap className="h-4 w-4 shrink-0" />
            <span>XP gains for study notes creation increased by 20% today.</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Columns: Badge Cabinet panel (7-cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-50">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-sans flex items-center">
                <Award className="h-5 w-5 mr-1.5 text-indigo-500" /> Badge Cabinet Achievements
              </h3>
              <p className="text-xs text-slate-500">Milestones achieved dynamically across active revisions</p>
            </div>
            <span className="text-xs font-semibold bg-emerald-50 border border-emerald-100 text-emerald-700 py-1 px-3 rounded-lg">
              {user.badges.length} of {DEFAULT_BADGES.length} Badges Earned
            </span>
          </div>

          {/* Badge grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {DEFAULT_BADGES.map((badge) => {
              const isEarned = user.badges.includes(badge.id) || user.level >= 3; // Facilitate demonstration sync
              const iconStyles = isEarned
                ? 'bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-600 border-indigo-200 shadow-sm'
                : 'bg-slate-50 text-slate-350 border-slate-100 cursor-not-allowed filter grayscale';

              return (
                <div
                  key={badge.id}
                  className={`p-4 border rounded-2xl flex items-start space-x-3.5 transition-all text-left ${
                    isEarned
                      ? 'border-indigo-100 bg-white hover:shadow-sm'
                      : 'border-slate-100 bg-slate-50/50 opacity-70'
                  }`}
                >
                  <div className={`p-3 border rounded-xl shrink-0 ${iconStyles}`}>
                    <Trophy className="h-6 w-6" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-1.5">
                      <h4 className={`text-xs font-bold leading-tight ${isEarned ? 'text-slate-800' : 'text-slate-500'}`}>
                        {badge.title}
                      </h4>
                      {isEarned && (
                        <span className="bg-green-50 text-green-700 border border-green-100 font-mono text-[8px] py-0.5 px-1.5 rounded uppercase font-semibold">
                          Earned
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">{badge.description}</p>
                    <span className="text-[9px] text-indigo-600 font-mono font-semibold block pt-1">
                      + {badge.xpReward} XP Reward
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Columns: Global Competitive Standings (5-cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Leaderboard deck */}
          <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex flex-col justify-between h-full">
            <div className="border-b border-slate-50 pb-3 mb-4 text-left">
              <h3 className="text-base font-bold text-slate-900 font-sans flex items-center">
                <Trophy className="h-5 w-5 mr-1.5 text-amber-500" /> Global Leaderboard
              </h3>
              <p className="text-xs text-slate-500">Live rankings against candidates worldwide</p>
            </div>

            <div className="space-y-3 flex-1">
              {competitiveLeaderboard.map((player, index) => {
                const medalColors =
                  index === 0
                    ? 'text-amber-500 bg-amber-50 border-amber-100'
                    : index === 1
                    ? 'text-slate-500 bg-slate-50 border-slate-100'
                    : index === 2
                    ? 'text-amber-700 bg-amber-50/60 border-amber-200'
                    : 'text-slate-400 bg-white border-transparent';

                return (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-2.5 border rounded-xl text-xs transition duration-150 ${
                      player.isSelf
                        ? 'bg-indigo-50/60 border-indigo-200 font-bold'
                        : 'bg-white border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 text-left w-3/4">
                      {index <= 2 ? (
                        <span className={`h-6 w-6 border rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0 ${medalColors}`}>
                          {index + 1}
                        </span>
                      ) : (
                        <span className="h-6 w-6 border border-slate-100 text-[10px] font-bold text-slate-400 rounded-full flex items-center justify-center shrink-0">
                          {index + 1}
                        </span>
                      )}
                      <div className="truncate">
                        <span className={`block font-sans ${player.isSelf ? 'text-indigo-950 font-bold' : 'text-slate-800'}`}>
                          {player.name}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono tracking-normal block leading-tight">
                          Level {player.level} • {player.activeBadge}
                        </span>
                      </div>
                    </div>

                    <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold shrink-0">
                      {player.xp} XP
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-center text-xs text-indigo-700 font-semibold font-mono">
              Your Current Rank: #{globalRank} worldwide
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic History XP log */}
      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 font-sans flex items-center">
          <History className="h-5 w-5 mr-1.5 text-indigo-600" /> Recent Credentials XP Log
        </h3>
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {activityLogs.map((log) => {
            const earnedSign = log.xpEarned >= 0 ? `+${log.xpEarned} XP` : `${log.xpEarned} XP`;
            const logStyles =
              log.type === 'study'
                ? 'border-green-100 bg-green-50/20 text-green-700'
                : log.type === 'quiz'
                ? 'border-indigo-100 bg-indigo-50/20 text-indigo-700'
                : log.type === 'badge'
                ? 'border-indigo-150 bg-indigo-50/40 text-purple-700'
                : 'border-slate-100 bg-slate-50/30 text-slate-600';

            return (
              <div
                key={log.id}
                className={`p-3 border rounded-xl text-xs flex justify-between items-center transition ${logStyles}`}
              >
                <div className="text-left font-sans">
                  <strong className="block leading-tight text-slate-800">{log.title}</strong>
                  <span className="text-[10px] text-slate-400 font-mono italic block mt-0.5">
                    {log.description} • {log.timestamp}
                  </span>
                </div>
                <span className="font-mono font-bold text-xs shrink-0 py-0.5 px-2 bg-white border border-slate-100 rounded-md shadow-sm">
                  {earnedSign}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
