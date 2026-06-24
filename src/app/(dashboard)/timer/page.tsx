'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Settings, Bell, Volume2, VolumeX, BookOpen, Clock, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTimer } from '@/hooks/useTimer';
import { useSubjects, useChapters, useStudyLogs, useGamification } from '@/hooks/useFirestore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { TimerSession } from '@/types';

export default function TimerPage() {
  const { subjects } = useSubjects();
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const { chapters } = useChapters(selectedSubjectId || undefined);
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  const { addLog } = useStudyLogs();
  const { awardXp, awardCoins } = useGamification();

  const [soundEnabled, setSoundEnabled] = useState(true);

  // Memoize active subject/chapter names
  const selectedSubjectName = useMemo(() => {
    return subjects.find((s) => s.id === selectedSubjectId)?.name ?? null;
  }, [subjects, selectedSubjectId]);

  const selectedChapterName = useMemo(() => {
    return chapters.find((c) => c.id === selectedChapterId)?.name ?? null;
  }, [chapters, selectedChapterId]);

  // Request notification permissions on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      Notification.requestPermission();
    }
  }, []);

  const triggerAlert = (title: string, body: string) => {
    if (soundEnabled) {
      try {
        const audio = new Audio('/sounds/alert.mp3'); // Fallback to beep if path not found
        audio.play();
      } catch (e) {
        // Fallback browser beep
        const context = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.connect(gain);
        gain.connect(context.destination);
        osc.frequency.setValueAtTime(440, context.currentTime); // A4 note
        gain.gain.setValueAtTime(0.1, context.currentTime);
        osc.start();
        osc.stop(context.currentTime + 0.8);
      }
    }

    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/favicon.ico' });
    }
    toast.info(`${title}: ${body}`);
  };

  // Timer complete callback
  const handleTimerComplete = async (session: TimerSession & { durationMinutes: number }) => {
    const minutes = session.durationMinutes;
    // Award XP & coins (gamification)
    const xpEarned = minutes * 2;
    const coinsEarned = Math.round(minutes * 0.5);

    triggerAlert('⚡ Session Complete!', `Excellent! You studied for ${minutes} minutes. Earned +${xpEarned} XP and +${coinsEarned} Study Coins.`);

    await addLog({
      subjectId: selectedSubjectId,
      subjectName: selectedSubjectName ?? 'General Study',
      chapterId: selectedChapterId || null,
      chapterName: selectedChapterName || null,
      duration: minutes,
      date: new Date().toISOString().split('T')[0],
      notes: `Studied using ${session.mode} timer.`,
      sessionType: session.mode === 'pomodoro' ? 'pomodoro' : 'custom',
      productivityRating: 4,
    });

    await awardXp(xpEarned, `Completed study timer session`);
    await awardCoins(coinsEarned);
  };

  const [activeTab, setActiveTab] = useState<'pomodoro' | 'custom'>('pomodoro');
  const [customMinutes, setCustomMinutes] = useState(30);

  const timer = useTimer({
    onSessionComplete: handleTimerComplete,
  });

  const handleTabChange = (tab: 'pomodoro' | 'custom') => {
    setActiveTab(tab);
    timer.switchMode(tab);
  };

  // SVG Circular Ring Configuration
  const strokeWidth = 8;
  const size = 260;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (timer.progressPercent / 100) * circumference;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="mx-auto w-full max-w-6xl p-4 md:p-6 lg:p-8">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left / Center: Timer Controls */}
        <div className="lg:col-span-2 space-y-6 flex flex-col items-center">
          {/* Header */}
          <div className="text-center w-full">
            <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              Study Timer
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Focus intensely, log study hours, and level up your productivity score.
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="flex rounded-xl bg-white/5 p-1 border border-white/5 w-full max-w-sm">
            <button
              onClick={() => handleTabChange('pomodoro')}
              className={cn(
                'flex-1 rounded-lg py-2.5 text-sm font-semibold text-center transition-all duration-200',
                activeTab === 'pomodoro' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
              )}
            >
              Pomodoro Mode
            </button>
            <button
              onClick={() => handleTabChange('custom')}
              className={cn(
                'flex-1 rounded-lg py-2.5 text-sm font-semibold text-center transition-all duration-200',
                activeTab === 'custom' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
              )}
            >
              Custom Timer
            </button>
          </div>

          {/* Timer Circle */}
          <div className="relative flex items-center justify-center py-6">
            <svg width={size} height={size} className="-rotate-90">
              {/* Outer Track Ring */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                className="stroke-zinc-800/60 fill-transparent"
                strokeWidth={strokeWidth}
              />
              {/* Outer Progress Ring */}
              <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                className={cn(
                  'fill-transparent stroke-indigo-500 transition-all duration-150',
                  timer.timerState === 'break' && 'stroke-emerald-500'
                )}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>

            {/* Central Info */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-sm font-semibold tracking-wider text-zinc-500 uppercase">
                {timer.timerState === 'break' ? 'Break Time' : 'Study Focus'}
              </span>
              <span className="text-5xl font-extrabold text-white mt-1 font-mono tracking-tight">
                {formatTime(timer.timeLeft)}
              </span>
              {timer.mode === 'pomodoro' && (
                <span className="text-xs text-zinc-400 mt-2 font-medium">
                  Interval {timer.pomodoroCount % 4 + 1}/4
                </span>
              )}
            </div>
          </div>

          {/* Custom Duration Slider */}
          {activeTab === 'custom' && timer.timerState === 'idle' && (
            <div className="w-full max-w-sm space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Duration</span>
                <span className="font-semibold text-white">{customMinutes} Minutes</span>
              </div>
              <input
                type="range"
                min="5"
                max="180"
                step="5"
                value={customMinutes}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setCustomMinutes(val);
                  timer.setCustomDuration(val);
                }}
                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-4">
            {timer.timerState === 'idle' || timer.timerState === 'paused' ? (
              <button
                onClick={timer.start}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl hover:brightness-110 active:scale-95 transition"
              >
                <Play className="h-6 w-6 fill-current ml-0.5" />
              </button>
            ) : (
              <button
                onClick={timer.pause}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-700 text-white shadow-md hover:bg-zinc-600 active:scale-95 transition"
              >
                <Pause className="h-6 w-6 fill-current" />
              </button>
            )}

            <button
              onClick={timer.reset}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 active:scale-95 transition"
            >
              <RotateCcw className="h-5 w-5" />
            </button>

            {timer.timerState !== 'idle' && (
              <button
                onClick={timer.skip}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 active:scale-95 transition"
              >
                <SkipForward className="h-5 w-5" />
              </button>
            )}

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 active:scale-95 transition"
            >
              {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Right Sidebar: Context Selector (Subject/Chapter) */}
        <div className="space-y-6 rounded-2xl border border-white/5 bg-white/[0.01] p-6">
          <h2 className="text-lg font-semibold text-white border-b border-white/5 pb-3 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-400" />
            Study Target
          </h2>

          <div className="space-y-4">
            {/* Subject Dropdown */}
            <div>
              <label htmlFor="timerSubjectSelect" className="block text-xs font-medium text-zinc-400 mb-1.5">
                Active Subject
              </label>
              <select
                id="timerSubjectSelect"
                disabled={timer.timerState !== 'idle'}
                value={selectedSubjectId}
                onChange={(e) => {
                  setSelectedSubjectId(e.target.value);
                  setSelectedChapterId('');
                }}
                className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition disabled:opacity-50"
              >
                <option value="">General Study (No subject)</option>
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Chapter Dropdown */}
            {selectedSubjectId && (
              <div>
                <label htmlFor="timerChapterSelect" className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Target Chapter
                </label>
                <select
                  id="timerChapterSelect"
                  disabled={timer.timerState !== 'idle'}
                  value={selectedChapterId}
                  onChange={(e) => setSelectedChapterId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition disabled:opacity-50"
                >
                  <option value="">Select Chapter</option>
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Mini Tips */}
            <div className="rounded-xl border border-indigo-500/10 bg-indigo-500/5 p-4 space-y-2 mt-4">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400">
                <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                Pomodoro Tip
              </span>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Study with complete concentration for 25 minutes, then take a 5-minute break. Repeat 4 times before taking a longer break. Keep distractions away!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
