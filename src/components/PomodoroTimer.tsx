import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Timer,
  Check,
  Flame,
  Award,
  Zap,
  Coffee,
  AlertTriangle,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface PomodoroTimerProps {
  onAwardXp: (amount: number, reason: string) => void;
}

export default function PomodoroTimer({ onAwardXp }: PomodoroTimerProps) {
  const [sessionType, setSessionType] = useState<'study' | 'shortBreak' | 'longBreak'>('study');
  const [timeLeft, setTimeLeft] = useState(1500); // 25 Min
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isInterrupted, setIsInterrupted] = useState(false);
  const [showPauseWarning, setShowPauseWarning] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [motivationalIndex, setMotivationalIndex] = useState(0);

  const totalDuration = sessionType === 'study' ? 1500 : sessionType === 'shortBreak' ? 300 : 1500;

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const studyQuotes = [
    "No phone. No social media. Just you and your future. 🚀",
    "Focus is a muscle. Every minute here builds your strength. 💪",
    "Deep study is where true understanding is secured. 🧠",
    "One Pomodoro at a time, you are building an academic legacy. 🎯",
    "Your brain is in high-neuroplasticity mode. Absorb it all! ⭐",
  ];

  // Rotate motivational study quotes every 45 seconds when timer is running
  useEffect(() => {
    let quoteInterval: NodeJS.Timeout;
    if (isActive && !isPaused) {
      quoteInterval = setInterval(() => {
        setMotivationalIndex((prev) => (prev + 1) % studyQuotes.length);
      }, 45000);
    }
    return () => clearInterval(quoteInterval);
  }, [isActive, isPaused]);

  // Handle countdown logic
  useEffect(() => {
    if (isActive && !isPaused) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isActive, isPaused]);

  // Core complete handler
  const handleSessionComplete = () => {
    setIsActive(false);
    setIsPaused(false);
    setCompletedSessions((prev) => prev + 1);

    if (sessionType === 'study') {
      if (!isInterrupted) {
        // High reward for completed session without interruption
        onAwardXp(0, "Completed 25-min Uninterrupted Pomodoro Focus Session! 🎯");
        playCompletionAlert(true);
      } else {
        // Reduced/standard reward for completed with interruption
        onAwardXp(0, "Completed 25-min Pomodoro Study focus (with pauses). ⚡");
        playCompletionAlert(false);
      }
    } else {
      onAwardXp(0, "Completed a refreshing Pomodoro brain break! ☕");
      playCompletionAlert(false);
    }

    // Reset back to initial study settings
    setSessionType('study');
    setTimeLeft(1500);
    setIsInterrupted(false);
  };

  const playCompletionAlert = (isPerfect: boolean) => {
    if (isMuted) return;
    try {
      // Audio synth notification frequency alert fallback
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (isPerfect) {
        // Happy perfect tone sequence
        const now = audioCtx.currentTime;
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, now); // C5
        osc1.frequency.setValueAtTime(659.25, now + 0.15); // E5
        osc1.frequency.setValueAtTime(783.99, now + 0.3); // G5
        osc1.frequency.setValueAtTime(1046.50, now + 0.45); // C6

        osc1.connect(gain);
        gain.connect(audioCtx.destination);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

        osc1.start(now);
        osc1.stop(now + 0.9);
      } else {
        // Standard break tone
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.frequency.value = 4400; // soft high ping
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
      }
    } catch (e) {
      // Fallback
    }
  };

  const handleStart = () => {
    setIsActive(true);
    setIsPaused(false);
    setShowPauseWarning(false);
  };

  const handlePause = () => {
    if (!isInterrupted && sessionType === 'study') {
      setIsInterrupted(true);
      setShowPauseWarning(true);
      // Automatically close pause warning in 4 seconds
      setTimeout(() => setShowPauseWarning(false), 4500);
    }
    setIsPaused(true);
  };

  const handleReset = () => {
    setIsActive(false);
    setIsPaused(false);
    setIsInterrupted(false);
    setShowPauseWarning(false);
    setTimeLeft(totalDuration);
  };

  const selectSessionMode = (mode: 'study' | 'shortBreak' | 'longBreak') => {
    setSessionType(mode);
    setIsActive(false);
    setIsPaused(false);
    setIsInterrupted(false);
    setShowPauseWarning(false);

    if (mode === 'study') setTimeLeft(1500);
    else if (mode === 'shortBreak') setTimeLeft(300);
    else setTimeLeft(1500);
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100;

  return (
    <div 
      className={`bg-white dark:bg-[#070b16] rounded-3xl border-2 border-white/90 dark:border-slate-850/40 p-5 space-y-4 shadow-[inset_4px_4px_8px_rgba(255,255,255,1),_inset_-4px_-4px_8px_rgba(148,163,184,0.12),_10px_10px_25px_rgba(148,163,184,0.06)] dark:shadow-[inset_4px_4px_8px_rgba(255,255,255,0.05),_inset_-4px_-4px_8px_rgba(0,0,0,0.45),_10px_10px_25px_rgba(0,0,0,0.3)] font-sans relative overflow-hidden text-left transition-all duration-500 ${
        isActive && !isPaused ? 'ring-2 ring-red-500/20 dark:ring-red-600/30 shadow-lg shadow-red-500/5' : ''
      }`} 
      id="pomodoro-focus-widget"
    >
      {/* Ambient pulse background for the entire card */}
      {isActive && !isPaused && (
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/3 to-transparent dark:from-red-600/3 pointer-events-none animate-pulse" />
      )}
      {/* Widget Header Row */}
      <div className="flex justify-between items-center pb-1">
        <div className="flex items-center space-x-2">
          <div className="p-1 px-[7px] text-[15px] rounded-lg bg-red-50 text-red-600 dark:bg-red-950/40 shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.8),_inset_-1.5px_-1.5px_3px_rgba(220,38,38,0.1)] border border-red-100/40">
            🍅
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
              Pomodoro Focus Block
            </h3>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider">
              ESTABLISHED SCIENTIFIC METHODOLOGY
            </span>
          </div>
        </div>

        {/* Stats controls */}
        <div className="flex items-center space-x-2">
          <div className="bg-slate-100 dark:bg-slate-900/60 text-slate-700 dark:text-slate-350 px-2.5 py-1 text-[10px] font-extrabold rounded-lg flex items-center gap-1 border border-slate-200 dark:border-slate-850 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.03)]">
            <Flame className="h-3 w-3 text-orange-500 fill-orange-500" />
            <span>{completedSessions} Done</span>
          </div>
        </div>
      </div>

      {/* Preset Selectors */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-100/55 dark:bg-slate-950/60 p-1 rounded-xl text-[11px] font-bold shadow-[inset_2px_2px_4px_rgba(0,0,0,0.05),_inset_-2px_-2px_4px_rgba(255,255,255,0.9)] dark:shadow-[inset_2px_2px_4px_rgba(0,0,0,0.4),_inset_-2px_-2px_4px_rgba(255,255,255,0.05)] border border-slate-200/40 dark:border-slate-900/20">
        <button
          onClick={() => selectSessionMode('study')}
          className={`py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-1 ${
            sessionType === 'study'
              ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-white shadow-[inset_2px_2px_4px_rgba(255,255,255,1),_inset_-2px_-2px_4px_rgba(0,0,0,0.05)] dark:shadow-[inset_2px_2px_4px_rgba(255,255,255,0.05),_inset_-2px_-2px_4px_rgba(0,0,0,0.4)] border border-slate-150 dark:border-slate-800'
              : 'text-slate-400 hover:text-slate-650'
          }`}
        >
          <Zap className="h-3 w-3 text-amber-500 fill-amber-500" />
          <span>25m Focus</span>
        </button>

        <button
          onClick={() => selectSessionMode('shortBreak')}
          className={`py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-1 ${
            sessionType === 'shortBreak'
              ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-white shadow-[inset_2px_2px_4px_rgba(255,255,255,1),_inset_-2px_-2px_4px_rgba(0,0,0,0.05)] dark:shadow-[inset_2px_2px_4px_rgba(255,255,255,0.05),_inset_-2px_-2px_4px_rgba(0,0,0,0.4)] border border-slate-150 dark:border-slate-800'
              : 'text-slate-400 hover:text-slate-650'
          }`}
        >
          <Coffee className="h-3 w-3 text-emerald-500" />
          <span>5m Break</span>
        </button>

        <button
          onClick={() => selectSessionMode('longBreak')}
          className={`py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-1 ${
            sessionType === 'longBreak'
              ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-white shadow-[inset_2px_2px_4px_rgba(255,255,255,1),_inset_-2px_-2px_4px_rgba(0,0,0,0.05)] dark:shadow-[inset_2px_2px_4px_rgba(255,255,255,0.05),_inset_-2px_-2px_4px_rgba(0,0,0,0.4)] border border-slate-150 dark:border-slate-800'
              : 'text-slate-400 hover:text-slate-650'
          }`}
        >
          <Timer className="h-3 w-3 text-blue-500" />
          <span>25m Focus</span>
        </button>
      </div>

      {/* Circle countdown visual container */}
      <div className="flex flex-col items-center justify-center py-2 space-y-4 relative">
        <div 
          className="relative h-36 w-36 flex items-center justify-center cursor-pointer group select-none active:scale-[0.97] transition-transform"
          onClick={() => {
            if (isActive && !isPaused) {
              handlePause();
            } else {
              handleStart();
            }
          }}
          title={isActive && !isPaused ? "Click to Pause Timer" : "Click to Start Timer"}
        >
          {/* Pulsing ring visual indicator ("pulse the timer back") */}
          {isActive && !isPaused && (
            <motion.div
              className="absolute inset-0 rounded-full pointer-events-none -m-1.5"
              style={{
                borderWidth: '3.5px',
                borderColor: sessionType === 'study' ? 'rgba(239, 68, 68, 0.35)' : 'rgba(16, 185, 129, 0.35)',
              }}
              animate={{
                scale: [1, 1.12, 1],
                opacity: [0.65, 0.1, 0.65],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          )}

          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="72"
              cy="72"
              r="66"
              stroke="currentColor"
              strokeWidth="5.5"
              className="text-slate-100 dark:text-slate-850"
              fill="transparent"
            />
            <circle
              cx="72"
              cy="72"
              r="66"
              stroke="currentColor"
              strokeWidth="5.5"
              className={`transition-all duration-300 ${
                sessionType === 'study' ? 'text-red-500 dark:text-red-600' : 'text-emerald-500'
              }`}
              fill="transparent"
              strokeDasharray={2 * Math.PI * 66}
              strokeDashoffset={(2 * Math.PI * 66) * (1 - progressPercent / 100)}
              strokeLinecap="round"
            />
          </svg>

          {/* Core digit timer display inside circle */}
          <div className="absolute text-center leading-none flex flex-col items-center justify-center">
            <span className="text-3xl font-black font-mono tracking-tight text-slate-900 dark:text-white block group-hover:text-red-500 dark:group-hover:text-red-400 transition-colors">
              {formatTime(timeLeft)}
            </span>
            
            {/* Play/Pause indicator button inside circle */}
            <button 
              onClick={(e) => {
                e.stopPropagation();
                if (isActive && !isPaused) {
                  handlePause();
                } else {
                  handleStart();
                }
              }}
              className="mt-1.5 flex items-center justify-center gap-1 bg-slate-100/95 dark:bg-slate-900/95 hover:bg-slate-200/95 dark:hover:bg-slate-800/95 px-2.5 py-1 rounded-full border border-slate-200/60 dark:border-slate-800/60 shadow-xs transition-all hover:scale-[1.05] cursor-pointer"
              title={isActive && !isPaused ? "Click to Pause Timer" : "Click to Start Timer"}
            >
              {!isActive || isPaused ? (
                <Play className="h-2.5 w-2.5 text-red-500 dark:text-red-400 fill-current animate-pulse" />
              ) : (
                <Pause className="h-2.5 w-2.5 text-indigo-500 dark:text-indigo-400 fill-current" />
              )}
              <span className="text-[9px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-extrabold block">
                {isActive ? (isPaused ? 'Resume' : 'Pause') : 'Start'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive action controls */}
      <div className="flex items-center justify-center space-x-3 w-full">
        <button
          onClick={handleReset}
          className="px-4 py-2 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer scale-100 hover:scale-[1.02] border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md"
          title="Reset Current Clock"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Timer</span>
        </button>
      </div>

      {/* Notifications / Live Coaching hints overlay inside the card frame */}
      <AnimatePresence mode="wait">
        {showPauseWarning ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/45 text-[10.5px] leading-relaxed flex items-start space-x-2 text-amber-800 dark:text-amber-400"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
            <div className="text-left">
              <strong className="block font-bold">Uninterrupted Session Paused</strong>
              <p className="text-slate-500 dark:text-slate-400">
                Pausing active study session counts as an interruption. Try to complete the full session without pauses!
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={motivationalIndex}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.3 }}
            className="p-3 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/15 border border-indigo-100/30 dark:border-indigo-900/20 text-[11px] leading-relaxed flex items-center space-x-2 text-indigo-700 dark:text-indigo-400"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-indigo-500 animate-pulse" />
            <p className="text-left font-medium leading-relaxed">
              {studyQuotes[motivationalIndex]}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completed sessions rules banner */}
      <div className="pt-2.5 border-t border-slate-100 dark:border-transparent flex items-center justify-between text-[10px] text-slate-405 dark:text-slate-500 font-mono">
        <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-505">
          <Award className="h-3.5 w-3.5 animate-bounce" />
          <span>Completed Session Tracker:</span>
        </span>
        <strong className="text-indigo-600 dark:text-indigo-405 font-black text-[11px] font-mono">{completedSessions} sessions</strong>
      </div>
    </div>
  );
}
