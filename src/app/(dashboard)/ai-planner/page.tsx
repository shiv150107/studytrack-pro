'use client';

import React, { useState } from 'react';
import { Calendar, Brain, Clock, Plus, Loader2, Sparkles, BookOpen, AlertTriangle, ShieldCheck, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useSubjects, useChapters } from '@/hooks/useFirestore';
import { toast } from 'sonner';
import type { AIStudyPlan } from '@/types';
import { PremiumGate } from '@/components/ui/premium-gate';

export default function AIPlannerPage() {
  const { profile } = useAuth();
  const { subjects } = useSubjects();
  const { chapters } = useChapters();

  const [examDate, setExamDate] = useState('');
  const [dailyHours, setDailyHours] = useState(4);
  const [isGenerating, setIsGenerating] = useState(false);
  const [studyPlan, setStudyPlan] = useState<AIStudyPlan | null>(null);

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examDate || dailyHours <= 0) {
      toast.error('Please enter a valid exam date and study hours');
      return;
    }

    setIsGenerating(true);

    try {
      // Map subjects and chapters for the AI payload
      const mappedSubjects = subjects.map((sub) => {
        const subChapters = chapters
          .filter((ch) => ch.subjectId === sub.id)
          .map((ch) => ({
            name: ch.name,
            status: ch.status,
            difficulty: ch.difficulty,
          }));

        return {
          name: sub.name,
          chapters: subChapters,
        };
      });

      const response = await fetch('/api/ai/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examDate,
          subjects: mappedSubjects,
          dailyHours,
        }),
      });

      if (!response.ok) {
        throw new Error('Planner API returned an error');
      }

      const body = await response.json();
      if (body.data) {
        setStudyPlan(body.data);
        toast.success('Study plan generated successfully!');
      } else {
        throw new Error(body.error || 'Empty response');
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to generate study plan');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2">
          <Brain className="h-8 w-8 text-indigo-400" />
          AI Study Planner
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Create automated, structured timetables utilizing cognitive science, difficulty spacing, and target deadlines.
        </p>
      </div>

      <PremiumGate feature="AI Planner" plan={profile?.plan ?? 'free'}>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left panel: Plan Form Generator */}
          <div className="lg:col-span-1 space-y-6 rounded-2xl border border-white/5 bg-white/[0.01] p-6 h-fit">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              Plan Settings
            </h2>

            <form onSubmit={handleGeneratePlan} className="space-y-4">
              {/* Target Exam Date */}
              <div>
                <label htmlFor="targetExamDate" className="block text-xs text-zinc-400 mb-1.5">
                  Target Exam Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500" />
                  <input
                    id="targetExamDate"
                    type="date"
                    required
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#120c24] pl-9 pr-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Study Hours Slider */}
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
                  <label htmlFor="dailyStudyHours">Daily Study Hours</label>
                  <span className="font-semibold text-white">{dailyHours} Hours</span>
                </div>
                <input
                  id="dailyStudyHours"
                  type="range"
                  min="2"
                  max="12"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(parseInt(e.target.value))}
                  className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Stats Review */}
              <div className="rounded-xl bg-zinc-900/40 p-4 text-xs text-zinc-400 border border-white/5 space-y-2">
                <span className="font-semibold text-white flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
                  Syllabus Overview
                </span>
                <p>Subjects tracked: {subjects.length}</p>
                <p>Pending Chapters: {chapters.filter((c) => c.status !== 'completed').length}</p>
              </div>

              {/* Generate button */}
              <button
                type="submit"
                disabled={isGenerating || subjects.length === 0}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-95 disabled:opacity-50 transition"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating Study Plan...
                  </>
                ) : (
                  <>
                    <Brain className="h-4 w-4" />
                    Generate Timetable
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right panel: Timetable results */}
          <div className="lg:col-span-2 space-y-6">
            {studyPlan ? (
              <div className="space-y-6">
                {/* 1. Daily Schedule */}
                <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2 border-b border-white/5 pb-3">
                    <Clock className="h-5 w-5 text-indigo-400" />
                    Recommended Study Schedule
                  </h3>

                  <div className="space-y-4">
                    {studyPlan.dailySchedule.map((day, idx) => (
                      <div key={idx} className="rounded-xl border border-white/5 bg-black/20 p-4 space-y-2.5">
                        <span className="text-xs font-bold text-indigo-400 tracking-wider font-mono">
                          Day {idx + 1} ({day.date})
                        </span>
                        <div className="grid gap-2">
                          {day.sessions.map((session, sidx) => (
                            <div
                              key={sidx}
                              className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5 text-sm"
                            >
                              <div>
                                <span className="font-semibold text-white">{session.chapterName}</span>
                                <span className="block text-xs text-zinc-500 mt-0.5">{session.subjectName}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-xs text-zinc-400">
                                  {session.duration} Mins
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider ${
                                    session.priority === 'high'
                                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                      : session.priority === 'medium'
                                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  }`}
                                >
                                  {session.priority}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Revision Timetable */}
                {studyPlan.revisionTimetable && studyPlan.revisionTimetable.length > 0 && (
                  <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2 border-b border-white/5 pb-3">
                      <Sparkles className="h-5 w-5 text-purple-400" />
                      Suggested Spaced Revisions
                    </h3>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {studyPlan.revisionTimetable.map((rev, idx) => (
                        <div key={idx} className="rounded-xl border border-white/5 bg-black/20 p-4 text-xs space-y-2">
                          <div>
                            <span className="font-bold text-white block text-sm">{rev.chapterName}</span>
                            <span className="text-zinc-500">{rev.subjectName}</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {rev.suggestedDates.map((date, sidx) => (
                              <span key={sidx} className="rounded-md bg-purple-500/15 border border-purple-500/20 px-2 py-1 text-purple-400 font-mono font-medium">
                                R{sidx + 1}: {date}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-white/5 bg-white/[0.01] p-16 h-full min-h-[300px]">
                <Brain className="h-12 w-12 text-zinc-700 mb-3" />
                <h3 className="text-base font-semibold text-white">No Timetable Generated</h3>
                <p className="mt-1 text-sm text-zinc-500 max-w-sm">
                  Select your exam date and study hours on the left to generate your custom AI study plan.
                </p>
              </div>
            )}
          </div>
        </div>
      </PremiumGate>
    </div>
  );
}
