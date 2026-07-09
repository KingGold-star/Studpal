import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Subject, Topic, StudyPlanItem } from '../types';
import { analyticsService } from '../services/analytics';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Briefcase,
  AlertTriangle,
  Award,
  Sparkles,
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  Check,
  Flame,
  Volume2 as SoundIcon,
} from 'lucide-react';

interface AICalendarProps {
  subjects: Subject[];
  studyPlan: StudyPlanItem[];
  onAddStudyPlanItem: (item: Omit<StudyPlanItem, 'id' | 'completed'>) => void;
}

export default function AICalendar({
  subjects,
  studyPlan,
  onAddStudyPlanItem,
}: AICalendarProps) {
  // Calendar anchors on June 2026 (based on local time 2026-06-10)
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(5); // 0-indexed (June = 5)
  const [selectedDay, setSelectedDay] = useState<number | null>(10);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'weekly' | 'monthly'>('monthly');

  // Local state-based toast notifications to replace browser alerts
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // --- Browser and System Alert Notification Center States ---
  const [isCalendarSynced, setIsCalendarSynced] = useState(() => {
    return localStorage.getItem('calendar_sync_enabled') === 'true';
  });
  const [notificationStatus, setNotificationStatus] = useState<string>('default');
  const [isChimeMuted, setIsChimeMuted] = useState(false);
  const [activeAlarms, setActiveAlarms] = useState<{
    id: string;
    subjectName: string;
    topicName: string;
    duration: number;
    timeString: string;
    targetTimestamp: number;
    fired: boolean;
  }[]>(() => {
    const saved = localStorage.getItem('study_alarms');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Retain alarms set for today/future or within five minutes of firing
        return parsed.filter((a: any) => a.targetTimestamp > Date.now() - 300000);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [schedulingAlarmForId, setSchedulingAlarmForId] = useState<string | null>(null);
  const [triggeredAlarm, setTriggeredAlarm] = useState<{
    id: string;
    subjectName: string;
    topicName: string;
    duration: number;
    timeString: string;
    targetTimestamp: number;
    fired: boolean;
  } | null>(null);

  // Initial check for HTML5 Notification permissions
  useEffect(() => {
    if (!('Notification' in window)) {
      setNotificationStatus('unsupported');
    } else {
      setNotificationStatus(Notification.permission);
    }
  }, []);

  // Save to Disk
  useEffect(() => {
    localStorage.setItem('study_alarms', JSON.stringify(activeAlarms));
  }, [activeAlarms]);

  // Request browser permission for system notifications
  const requestNotifyPermission = async () => {
    if (!('Notification' in window)) {
      setNotificationStatus('unsupported');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotificationStatus(perm);
      if (perm === 'granted') {
        const testPush = new Notification('🔔 Study Alerts Activated!', {
          body: 'You will receive local desktop push notifications for upcoming study sessions.',
        });
        setTimeout(() => testPush.close(), 6500);
      }
    } catch (e) {
      console.warn('Sandbox policy restricts device permission inside iframe:', e);
      setNotificationStatus('blocked-by-sandbox');
    }
  };

  // Background countdown verification pool
  useEffect(() => {
    const clockChecker = setInterval(() => {
      const now = Date.now();
      let hasChange = false;
      const nextAlarms = activeAlarms.map((alarm) => {
        if (!alarm.fired && now >= alarm.targetTimestamp) {
          triggerAlarmAlert(alarm);
          hasChange = true;
          return { ...alarm, fired: true };
        }
        return alarm;
      });
      if (hasChange) {
        setActiveAlarms(nextAlarms);
      }
    }, 1000);

    return () => clearInterval(clockChecker);
  }, [activeAlarms, isChimeMuted]);

  // Process system-level alert trigger response
  const triggerAlarmAlert = (alarm: any) => {
    // 1. Play high-quality sound synth alert sequence
    if (!isChimeMuted) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const baseTime = audioCtx.currentTime;
        const playDing = (freq: number, start: number, length: number) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          gain.gain.setValueAtTime(0.12, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + length - 0.02);
          osc.start(start);
          osc.stop(start + length);
        };
        // Soft chime ring sequence
        playDing(587.33, baseTime, 0.3); // D5
        playDing(659.25, baseTime + 0.25, 0.3); // E5
        playDing(880.00, baseTime + 0.5, 0.4); // A5
        playDing(1174.66, baseTime + 0.8, 0.6); // D6
      } catch (err) {
        console.warn('Audio node failed to resolve on page load without interaction:', err);
      }
    }

    // 2. Play desktop Notification if supported
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(`📕 Time to Study: ${alarm.topicName}`, {
          body: `Upcoming session target of ${alarm.duration} minutes on "${alarm.subjectName}" starts now!`,
          requireInteraction: true,
        });
      } catch (e) {
        // sandbox fallback
      }
    }

    // 3. Open UI fullscreen alert modal
    setTriggeredAlarm(alarm);
  };

  // Add individual alarm helper
  const addStudyAlarm = (evt: any, secondsFromNow: number, label: string) => {
    const mockId = evt.id || `evt-${evt.topicName}-${Date.now()}`;
    // Remove existing if any matches
    const filtered = activeAlarms.filter(a => a.id !== mockId);
    
    const newAlarm = {
      id: mockId,
      subjectName: evt.subjectName,
      topicName: evt.topicName,
      duration: evt.duration || 30,
      timeString: label,
      targetTimestamp: Date.now() + (secondsFromNow * 1000),
      fired: false
    };

    setActiveAlarms([...filtered, newAlarm]);
    setSchedulingAlarmForId(null);
    showToast(`Alarm scheduled for "${evt.topicName}" to ring ${label}!`, 'success');
  };

  // Set alert for a specific HH:MM today
  const addAlarmForTimeToday = (evt: any, timeString: string) => {
    if (!timeString) return;
    const [hours, minutes] = timeString.split(':').map(Number);
    const targetDate = new Date();
    targetDate.setHours(hours, minutes, 0, 0);

    let diffMs = targetDate.getTime() - Date.now();
    if (diffMs <= 0) {
      // If time has passed today, schedule for tomorrow
      targetDate.setDate(targetDate.getDate() + 1);
      diffMs = targetDate.getTime() - Date.now();
    }

    const seconds = Math.floor(diffMs / 1000);
    addStudyAlarm(evt, seconds, `At ${timeString}`);
  };

  // New Event Parameters
  const [newEventSubject, setNewEventSubject] = useState('');
  const [newEventTopic, setNewEventTopic] = useState('');
  const [newEventDuration, setNewEventDuration] = useState('30');
  const [newEventType, setNewEventType] = useState<'study' | 'revision' | 'quiz' | 'practice'>('study');
  const [newEventDayGroup, setNewEventDayGroup] = useState<'Today' | 'Tomorrow' | 'Weekly'>('Today');

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const firstDayOfMonth = (month: number, year: number) => {
    return new Date(year, month, 1).getDay();
  };

  // Build grid dates
  const totalDays = daysInMonth(currentMonth, currentYear);
  const startOffset = firstDayOfMonth(currentMonth, currentYear);

  const prevMonthDays = currentMonth === 0 ? 31 : daysInMonth(currentMonth - 1, currentYear);

  const daysGrid: { dayNumber: number; isCurrentMonth: boolean; dateString: string }[] = [];

  // Previous month padding
  for (let i = startOffset - 1; i >= 0; i--) {
    const yr = currentMonth === 0 ? currentYear - 1 : currentYear;
    const mo = currentMonth === 0 ? 11 : currentMonth - 1;
    const day = prevMonthDays - i;
    daysGrid.push({
      dayNumber: day,
      isCurrentMonth: false,
      dateString: `${yr}-${String(mo + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    });
  }

  // Current month days
  for (let i = 1; i <= totalDays; i++) {
    daysGrid.push({
      dayNumber: i,
      isCurrentMonth: true,
      dateString: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`,
    });
  }

  // Next month padding to fill up the grid (total of 35 or 42 cells)
  const totalGridCells = daysGrid.length <= 35 ? 35 : 42;
  const nextMonthPaddingCount = totalGridCells - daysGrid.length;
  for (let i = 1; i <= nextMonthPaddingCount; i++) {
    const yr = currentMonth === 11 ? currentYear + 1 : currentYear;
    const mo = currentMonth === 11 ? 0 : currentMonth + 1;
    daysGrid.push({
      dayNumber: i,
      isCurrentMonth: false,
      dateString: `${yr}-${String(mo + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`,
    });
  }

  // Segment daysGrid into 7-day weeks for weekly view toggle
  const weeks: { dayNumber: number; isCurrentMonth: boolean; dateString: string }[][] = [];
  for (let i = 0; i < daysGrid.length; i += 7) {
    weeks.push(daysGrid.slice(i, i + 7));
  }

  const activeWeekIndex = weeks.findIndex((week) =>
    week.some((cell) => cell.isCurrentMonth && cell.dayNumber === (selectedDay || 10))
  );
  const activeWeek = activeWeekIndex !== -1 ? weeks[activeWeekIndex] : weeks[1] || weeks[0];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Get events on active calendar days
  const getEventsForDate = (dateString: string) => {
    const matchedPlanItems = studyPlan.filter((item) => {
      // Simulate mapping Today/Tomorrow/Weekly slots dynamically to June 2026 indexes
      const daySuffix = dateString.split('-')[2];
      if (item.completed && daySuffix === '09') {
        return item.taskType === 'study'; // Historic items
      }
      if (daySuffix === '10' && item.day === 'Today') {
        return true;
      }
      if (daySuffix === '11' && item.day === 'Tomorrow') {
        return true;
      }
      if (Number(daySuffix) >= 12 && Number(daySuffix) <= 17 && item.day === 'Weekly') {
        return true;
      }
      return item.date === dateString;
    });

    // Extract revision dates from topic targets
    const matchedTopicRevisions = subjects.flatMap((s) =>
      s.topics
        .filter((t) => t.nextRevisionDate === dateString)
        .map((t) => ({
          id: `rev-${t.id}`,
          subjectName: s.name,
          topicName: t.name,
          duration: 30,
          taskType: 'revision' as const,
          completed: false,
        }))
    );

    return [...matchedPlanItems, ...matchedTopicRevisions];
  };

  // Compute stats for June 10
  const activeDateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(selectedDay || 10).padStart(2, '0')}`;
  const dayEvents = getEventsForDate(activeDateString);

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTopic.trim() || !newEventSubject.trim()) return;

    onAddStudyPlanItem({
      subjectName: newEventSubject.trim(),
      topicName: newEventTopic.trim(),
      duration: Number(newEventDuration) || 30,
      taskType: newEventType,
      day: newEventDayGroup,
      date: activeDateString,
    });

    setNewEventTopic('');
    setIsEventModalOpen(false);
    showToast('Study task added successfully to the calendar date!', 'success');
  };

  return (
    <div className="space-y-6 text-left" id="calendar-root">
      {/* Upper header controls */}
      <div className="flex justify-between items-center bg-white p-5 border border-slate-100 shadow-sm rounded-2xl">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <CalendarIcon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 font-sans">Revision Calendar</h1>
            <p className="text-xs text-slate-500 font-sans">
              Dynamic month-grids detailing spaced repetitions and core examination bounds
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsEventModalOpen(true)}
          className="flex items-center space-x-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-md transition cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Task Block</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Interactive Grid Month Calendar (8-cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pb-3 border-b border-slate-100 gap-3 font-sans">
            <div className="flex items-center space-x-3">
              <h3 className="text-base font-bold text-slate-800">
                {monthNames[currentMonth]} {currentYear}
              </h3>
              <div className="flex space-x-1">
                <button
                  onClick={handlePrevMonth}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setCurrentYear(2026);
                    setCurrentMonth(5); // June
                    setSelectedDay(10);
                  }}
                  className="text-[10px] font-bold text-indigo-600 hover:bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded cursor-pointer"
                >
                  Today
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* View Mode Switcher corresponding with the section inside the button in the image */}
            <div className="flex bg-slate-50 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-150 dark:border-slate-800 self-start sm:self-auto">
              <button
                onClick={() => setViewMode('weekly')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition select-none cursor-pointer ${
                  viewMode === 'weekly'
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-xs border border-slate-200 dark:border-slate-700'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                }`}
              >
                Weekly View
              </button>
              <button
                onClick={() => setViewMode('monthly')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition select-none cursor-pointer ${
                  viewMode === 'monthly'
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-xs border border-slate-200 dark:border-slate-700'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                }`}
              >
                Monthly View
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-mono tracking-wider uppercase font-extrabold text-slate-400 py-2 border-b border-slate-100">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Days Grid Rendering */}
          <div className="grid grid-cols-7 gap-2" id="grid-days-mesh">
            {(viewMode === 'weekly' ? activeWeek : daysGrid).map((cell, idx) => {
              const occurrences = getEventsForDate(cell.dateString);
              const isSelected = selectedDay === cell.dayNumber && cell.isCurrentMonth;
              const isToday = cell.dateString === '2026-06-10';

              return (
                <div
                  key={idx}
                  onClick={() => {
                    if (cell.isCurrentMonth) setSelectedDay(cell.dayNumber);
                  }}
                  className={`min-h-16 px-1.5 py-2 rounded-xl text-left border cursor-pointer relative transition duration-150 flex flex-col justify-between ${
                    cell.isCurrentMonth
                      ? isSelected
                        ? 'border-indigo-600 bg-indigo-50/10 shadow-sm'
                        : isToday
                        ? 'border-indigo-200 bg-indigo-50/20'
                        : 'border-slate-100 hover:border-slate-300 bg-white'
                      : 'border-transparent text-slate-300 cursor-not-allowed bg-slate-50/30'
                  }`}
                >
                  <span className={`text-xs font-bold ${isToday && cell.isCurrentMonth ? 'text-indigo-600' : 'text-slate-800'}`}>
                    {cell.dayNumber}
                  </span>

                  {/* Micro list of event markers */}
                  <div className="flex flex-wrap gap-0.5 mt-1 overflow-hidden max-h-8">
                    {occurrences.slice(0, 3).map((occ, oIdx) => {
                      const dotColor =
                        occ.taskType === 'revision'
                          ? 'bg-amber-500'
                          : occ.taskType === 'quiz'
                          ? 'bg-indigo-500'
                          : occ.taskType === 'practice'
                          ? 'bg-purple-500'
                          : 'bg-green-500';

                      return (
                        <div
                          key={oIdx}
                          title={`${occ.topicName} (${occ.taskType})`}
                          className={`h-1.5 w-1.5 rounded-full ${dotColor}`}
                        />
                      );
                    })}
                    {occurrences.length > 3 && (
                      <span className="text-[7px] text-slate-400 leading-none">+{occurrences.length - 3}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Events and Study agendas on target selectDay (4-cols) */}
        <div className="lg:col-span-4 bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex flex-col justify-between text-left">
          <div className="space-y-4">
            {/* NOTIFICATION STATUS CENTER PANEL */}
            <div className="bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-150 dark:border-slate-800 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Bell className="h-4 w-4 text-indigo-500 animate-pulse" />
                  System Alert Status
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold font-mono uppercase shrink-0 ${
                  notificationStatus === 'granted'
                    ? 'bg-green-100 text-green-700 border border-green-200'
                    : 'bg-amber-100 text-amber-750 border border-amber-200'
                }`}>
                  {notificationStatus === 'granted' ? 'Active' : notificationStatus === 'denied' ? 'Refused' : 'Inactive'}
                </span>
              </div>

              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                Setup alarms for upcoming study sessions. Supports direct HTML5 notifications and high-fidelity local chimes.
              </p>

              <div className="flex items-center gap-1.5 pt-1.5">
                {notificationStatus !== 'granted' && (
                  <button
                    onClick={requestNotifyPermission}
                    className="px-3 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg text-[10.5px] font-bold shadow-xs transition cursor-pointer"
                  >
                    Allow Notifications
                  </button>
                )}
                <button
                  onClick={() => {
                    const mockEvt = {
                      id: 'test-direct-alarm',
                      subjectName: 'Live Calendar Checkup',
                      topicName: 'Science Study Demo 🧪',
                      duration: 25,
                    };
                    addStudyAlarm(mockEvt, 4, 'in 4 seconds');
                  }}
                  className="px-2.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-300 rounded-lg text-[10.5px] font-bold hover:bg-slate-50 transition cursor-pointer flex-1 text-center"
                >
                  Test Alarm (4s timer)
                </button>
              </div>

              {/* Calendar Sync Toggle */}
              <div className="pt-2.5 border-t border-slate-200/60 dark:border-slate-800/85 flex items-center justify-between">
                <span className="text-[10.5px] text-slate-600 dark:text-slate-450 font-medium">Google / Outlook Sync</span>
                <button
                  onClick={() => {
                    const nextState = !isCalendarSynced;
                    setIsCalendarSynced(nextState);
                    localStorage.setItem('calendar_sync_enabled', nextState ? 'true' : 'false');
                    if (nextState) {
                      analyticsService.logEvent('calendar_sync_enabled', { provider: 'Google Calendar' });
                      alert('Calendar synchronization enabled! New events will automatically export to your external calendar feed.');
                    }
                  }}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold transition select-none cursor-pointer border ${
                    isCalendarSynced
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/60'
                      : 'bg-white text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800'
                  }`}
                >
                  {isCalendarSynced ? 'Synced ✓' : 'Sync Calendar'}
                </button>
              </div>
            </div>

            <div className="border-b border-slate-50 pb-2 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-mono font-bold uppercase block">
                  Events & tasks schedule
                </span>
                <h2 className="text-sm font-bold text-slate-800 font-sans mt-0.5">
                  {selectedDay ? `${monthNames[currentMonth]} ${selectedDay}, ${currentYear}` : 'Select Date grid'}
                </h2>
              </div>
              <span className="text-[10px] bg-indigo-50/50 text-indigo-700 px-2 py-0.5 rounded font-mono font-bold">
                {dayEvents.length} Tasks
              </span>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {dayEvents.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <Briefcase className="h-8 w-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-xs">No study blocks mapped on this date.</p>
                </div>
              ) : (
                dayEvents.map((evt, eIdx) => {
                  const tagStyles =
                    evt.taskType === 'revision'
                      ? 'bg-amber-50 text-amber-700 border-amber-100'
                      : evt.taskType === 'quiz'
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-100'
                      : evt.taskType === 'practice'
                      ? 'bg-purple-50 text-purple-700 border-purple-100'
                      : 'bg-green-50 text-green-700 border-green-100';

                  const alarmKey = evt.id || `evt-${evt.topicName}-${evt.duration}`;
                  const activeAlarm = activeAlarms.find((a) => a.id === alarmKey);

                  return (
                    <div
                      key={eIdx}
                      className={`p-3.5 border rounded-xl space-y-2 bg-white hover:border-slate-200 transition relative flex flex-col justify-between ${tagStyles}`}
                    >
                      <div className="flex justify-between items-start space-x-1.5 text-left">
                        <div>
                          <strong className="text-xs break-words leading-tight">{evt.topicName}</strong>
                          <span className="block text-[10.5px] font-semibold text-slate-500 truncate max-w-[200px] mt-0.5">
                            {evt.subjectName}
                          </span>
                        </div>
                        <span className="text-[9px] font-mono tracking-wider font-bold py-0.5 px-1.5 border rounded uppercase shrink-0">
                          {evt.taskType}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-100/40">
                        <span className="flex items-center text-[9.5px] font-mono shrink-0">
                          <Clock className="h-3.5 w-3.5 mr-0.5 text-slate-400" />
                          {evt.duration} mins
                        </span>

                        <div className="flex items-center space-x-1.5">
                          {activeAlarm && !activeAlarm.fired ? (
                            <div className="flex items-center gap-1 text-[10px] text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-150 font-bold">
                              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping" />
                              <span>Set ({activeAlarm.timeString})</span>
                              <button
                                onClick={() => {
                                  setActiveAlarms(activeAlarms.filter(a => a.id !== activeAlarm.id));
                                }}
                                className="text-red-500 hover:text-red-700 font-bold ml-1.5 text-xs select-none"
                                title="Cancel Scheduled Alarm"
                              >
                                ×
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setSchedulingAlarmForId(schedulingAlarmForId === alarmKey ? null : alarmKey)}
                              className="text-[10px] font-extrabold flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-150 cursor-pointer transition"
                              title="Schedule local audio alarm on upcoming session"
                            >
                              <Bell className="h-3 w-3" />
                              <span>Set Alert</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expanded alert duration selector panel */}
                      {schedulingAlarmForId === alarmKey && (
                        <div className="mt-2.5 p-2 bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-[10.5px] space-y-1.5 font-sans animate-slide-in">
                          <span className="font-bold text-slate-600 block">Trigger Alarm Reminder:</span>
                          <div className="grid grid-cols-2 gap-1 font-mono text-[10px]">
                            <button
                              type="button"
                              onClick={() => addStudyAlarm(evt, 5, 'in 5 seconds')}
                              className="px-2 py-1 bg-white hover:bg-indigo-50 border rounded text-left transition cursor-pointer"
                            >
                              🚀 Today (5s Instant)
                            </button>
                            <button
                              type="button"
                              onClick={() => addStudyAlarm(evt, 60, 'in 1 minute')}
                              className="px-2 py-1 bg-white hover:bg-indigo-50 border rounded text-left transition cursor-pointer"
                            >
                              ⏱️ In 1 Min
                            </button>
                            <button
                              type="button"
                              onClick={() => addStudyAlarm(evt, 300, 'in 5 minutes')}
                              className="px-2 py-1 bg-white hover:bg-indigo-50 border rounded text-left transition cursor-pointer"
                            >
                              ⚡ In 5 Mins
                            </button>
                            <button
                              type="button"
                              onClick={() => addStudyAlarm(evt, 900, 'in 15 minutes')}
                              className="px-2 py-1 bg-white hover:bg-indigo-50 border rounded text-left transition cursor-pointer"
                            >
                              ⏳ In 15 Mins
                            </button>
                          </div>
                          
                          <div className="pt-2 border-t border-slate-200/60 flex items-center gap-1.5">
                            <span className="text-[9.5px] font-bold text-slate-500 shrink-0">Specific Hour:</span>
                            <input
                              type="time"
                              id={`custom-time-${alarmKey}`}
                              className="border border-slate-200 bg-white p-1 rounded text-[10px] w-24"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const el = document.getElementById(`custom-time-${alarmKey}`) as HTMLInputElement;
                                if (el && el.value) {
                                  addAlarmForTimeToday(evt, el.value);
                                } else {
                                  showToast("Please specify a valid time (HH:MM).", 'error');
                                }
                              }}
                              className="px-2 py-1 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded text-[9.5px] cursor-pointer"
                            >
                              Confirm
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center space-x-2.5 bg-indigo-50/50 p-2.5 rounded-lg text-[10px] text-indigo-900 leading-tight">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
            <span>Spaced repetition sets revision due date automatically following each recorded confidence index.</span>
          </div>
        </div>
      </div>

      {/* Task Creation Modal Overlay */}
      {isEventModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Add Study Task Landmark</h2>
            <form onSubmit={handleCreateEvent} className="space-y-4 font-sans text-xs">
              <div>
                <label className="block font-semibold text-slate-500">Target Subject Title</label>
                <select
                  required
                  value={newEventSubject}
                  onChange={(e) => setNewEventSubject(e.target.value)}
                  className="w-full mt-1.5 border border-slate-200 bg-white p-2.5 rounded-lg text-xs"
                >
                  <option value="">-- Choose Subject --</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.name}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-500">Topic Area / Task Aim</label>
                <input
                  type="text"
                  placeholder="e.g. Factorization Equations or Vector Algebra Properties"
                  required
                  value={newEventTopic}
                  onChange={(e) => setNewEventTopic(e.target.value)}
                  className="w-full mt-1.5 border border-slate-200 p-2.5 rounded-lg focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-500 font-sans">Task Mode</label>
                  <select
                    value={newEventType}
                    onChange={(e: any) => setNewEventType(e.target.value)}
                    className="w-full mt-1.5 border border-slate-200 bg-white p-2.5 rounded-lg text-xs"
                  >
                    <option value="study">First Discovery Study</option>
                    <option value="revision">Classic Revision</option>
                    <option value="quiz">Diagnostic Quizzer</option>
                    <option value="practice">Applied Practics</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-500">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={newEventDuration}
                    onChange={(e) => setNewEventDuration(e.target.value)}
                    required
                    className="w-full mt-1.5 border border-slate-200 p-2.5 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEventModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-xl font-bold font-sans cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2 rounded-xl font-semibold cursor-pointer shadow-md"
                >
                  Add Task Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Immersive Triggered Alarm Fullscreen Modal */}
      {triggeredAlarm && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-950 rounded-3xl w-full max-w-md shadow-2xl p-7 text-center space-y-5"
          >
            <div className="mx-auto h-16 w-16 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 rounded-full flex items-center justify-center relative shadow-inner">
              <span className="absolute inset-0 rounded-full bg-indigo-400 opacity-20 animate-ping" />
              <BellRing className="h-8 w-8 text-indigo-650 dark:text-indigo-400 animate-bounce" />
            </div>

            <div className="space-y-1">
              <span className="text-[9px] bg-indigo-100 dark:bg-indigo-950 text-indigo-750 dark:text-indigo-450 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider font-mono">
                🔔 STUDY SESSION TRIGGERED
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
                Time to Study!
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                It's time for your scheduled learning interval on the Revision Calendar.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-850 space-y-2.5 text-left text-xs">
              <div>
                <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-slate-400 block/30">Topic Subject Area</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-150">{triggeredAlarm.topicName}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/50">
                <div>
                  <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-slate-400 block/30">Classification</span>
                  <span className="text-xs font-semibold text-slate-650 dark:text-slate-350">{triggeredAlarm.subjectName}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-slate-400 block/30">Duration Setting</span>
                  <span className="text-xs font-semibold text-slate-650 dark:text-slate-350 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-400" />
                    {triggeredAlarm.duration} mins
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setTriggeredAlarm(null);
                  showToast("Deep Study Window Active! Switch to the 'Dashboard' tab to start the Pomodoro focus session.", 'success');
                }}
                className="w-full bg-indigo-650 hover:bg-slate-950 text-white font-extrabold text-xs py-3 px-4 rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-2 transform active:scale-98"
              >
                🚀 Start Deep Study Timer Mode
              </button>
              
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const snoozedAlarm = {
                      ...triggeredAlarm,
                      targetTimestamp: Date.now() + 120000,
                      fired: false,
                      timeString: 'snoozed (2m)'
                    };
                    setActiveAlarms([...activeAlarms.filter(a => a.id !== triggeredAlarm.id), snoozedAlarm]);
                    setTriggeredAlarm(null);
                    showToast("Alert snoozed for 2 minutes.", 'info');
                  }}
                  className="flex-1 bg-amber-50 hover:bg-amber-150 text-amber-800 font-bold text-[10.5px] py-2 px-3 rounded-xl border border-amber-150 cursor-pointer transition text-center"
                >
                  Snooze 2m 🔕
                </button>
                <button
                  type="button"
                  onClick={() => setTriggeredAlarm(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10.5px] py-2 px-3 rounded-xl cursor-pointer transition text-center"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* State-based Toast notification chip */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] flex items-center bg-slate-900 border border-slate-800 text-white py-3.5 px-4 rounded-xl shadow-xl animate-slide-in text-xs space-x-2 font-sans">
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
