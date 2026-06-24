'use client';

import React, { useState, useMemo } from 'react';
import { Calculator, Calendar, Clock, BookOpen, Sparkles, CheckCircle, AlertTriangle } from 'lucide-react';
import { calculateStudyPlan, formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

export default function CalculatorPage() {
  const [totalChapters, setTotalChapters] = useState(40);
  const [completedChapters, setCompletedChapters] = useState(10);
  const [examDateStr, setExamDateStr] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 45); // default 45 days in future
    return d.toISOString().split('T')[0];
  });
  const [dailyHours, setDailyHours] = useState(4);

  const plan = useMemo(() => {
    return calculateStudyPlan({
      totalChapters,
      completedChapters: Math.min(totalChapters, completedChapters),
      examDate: new Date(examDateStr),
      dailyStudyHours: dailyHours,
    });
  }, [totalChapters, completedChapters, examDateStr, dailyHours]);

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2.5">
          <Calculator className="h-8 w-8 text-indigo-400" />
          Smart Study Calculator
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Simulate target completion speed, forecast revision runway, and compute optimal daily study targets.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Inputs panel */}
        <div className="lg:col-span-1 space-y-5 rounded-2xl border border-white/5 bg-white/[0.01] p-6 h-fit">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
            Simulator Parameters
          </h2>

          {/* Slider 1: Total Chapters */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <label htmlFor="totalChaptersInput">Total Syllabus Chapters</label>
              <span className="font-semibold text-white">{totalChapters} Chapters</span>
            </div>
            <input
              id="totalChaptersInput"
              type="range"
              min="5"
              max="200"
              value={totalChapters}
              onChange={(e) => setTotalChapters(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          {/* Slider 2: Completed Chapters */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <label htmlFor="completedChaptersInput">Chapters Completed</label>
              <span className="font-semibold text-white">
                {completedChapters} / {totalChapters}
              </span>
            </div>
            <input
              id="completedChaptersInput"
              type="range"
              min="0"
              max={totalChapters}
              value={completedChapters}
              onChange={(e) => setCompletedChapters(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          {/* Date Selector */}
          <div className="space-y-1.5">
            <label htmlFor="calculatorExamDate" className="block text-xs text-zinc-400">Exam Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500" />
              <input
                id="calculatorExamDate"
                type="date"
                required
                value={examDateStr}
                onChange={(e) => setExamDateStr(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#120c24] pl-9 pr-4 py-3 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Slider 3: Daily Study Hours */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <label htmlFor="calcDailyHours">Target Daily Study Time</label>
              <span className="font-semibold text-white">{dailyHours} Hours</span>
            </div>
            <input
              id="calcDailyHours"
              type="range"
              min="1"
              max="14"
              value={dailyHours}
              onChange={(e) => setDailyHours(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>
        </div>

        {/* Right Output panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status banner */}
          <div
            className={cn(
              'rounded-2xl border p-5 flex items-start gap-4',
              plan.isOnTrack
                ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400'
                : 'border-amber-500/20 bg-amber-500/5 text-amber-400'
            )}
          >
            {plan.isOnTrack ? (
              <CheckCircle className="h-6 w-6 flex-shrink-0" />
            ) : (
              <AlertTriangle className="h-6 w-6 flex-shrink-0" />
            )}
            <div className="space-y-1">
              <h3 className="font-bold text-base text-white">
                {plan.isOnTrack ? 'On Track for Revision' : 'Behind Optimal Schedule'}
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                {plan.isOnTrack
                  ? 'Your study load is under 5 chapters per day. You have plenty of time left to complete your chapters and run multiple spaced recall revision cycles before the exam.'
                  : 'Your required chapter speed is high. Consider increasing your daily study hours or pruning low-weightage chapters to safeguard revision buffers.'}
              </p>
            </div>
          </div>

          {/* Metric cards grid */}
          <div className="grid gap-4 grid-cols-2">
            <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
              <span className="block text-xs text-zinc-500 font-semibold mb-1">Chapters / Day Needed</span>
              <span className="text-2xl font-bold text-white">{plan.chaptersPerDay}</span>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
              <span className="block text-xs text-zinc-500 font-semibold mb-1">Hours / Chapter Limit</span>
              <span className="text-2xl font-bold text-indigo-400">{plan.hoursPerChapter} hrs</span>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
              <span className="block text-xs text-zinc-500 font-semibold mb-1">Syllabus Completion Target</span>
              <span className="text-xl font-bold text-white font-mono">{formatDate(plan.completionDate, 'MMM d, yyyy')}</span>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
              <span className="block text-xs text-zinc-500 font-semibold mb-1">Dedicated Revision Runways</span>
              <span className="text-2xl font-bold text-emerald-400">{plan.revisionDays} days</span>
            </div>
          </div>

          {/* Extra breakdown statistics */}
          <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-5 space-y-3 text-xs text-zinc-400 leading-relaxed font-sans">
            <h4 className="font-semibold text-white border-b border-white/5 pb-2 uppercase tracking-wider">Runway Forecast</h4>
            <p>• Total available preparation days: <b className="text-white">{plan.daysLeft} days</b></p>
            <p>• Recommended core learning phase: <b className="text-white">{plan.studyDays} study days</b> (75% of available time)</p>
            <p>• Remaining syllabus volume: <b className="text-white">{plan.remainingChapters} pending chapters</b></p>
          </div>
        </div>
      </div>
    </div>
  );
}
