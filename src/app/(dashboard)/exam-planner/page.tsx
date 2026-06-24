'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Calendar, BookOpen, Clock, Trash2, Loader2, Sparkles, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useSubjects, useChapters } from '@/hooks/useFirestore';
import { cn, formatDate, daysUntil } from '@/lib/utils';
import { toast } from 'sonner';
import type { Exam } from '@/types';

// Countdown Timer Hook
function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const target = new Date(targetDate).getTime();

    const interval = setInterval(() => {
      const now = Date.now();
      const difference = target - now;

      if (difference <= 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  return timeLeft;
}

// Exam Card Component
interface ExamCardProps {
  exam: Exam;
  onDelete: (id: string) => void;
  chaptersRemaining: number;
}

function ExamCard({ exam, onDelete, chaptersRemaining }: ExamCardProps) {
  const daysLeft = daysUntil(exam.date);
  const countdown = useCountdown(exam.date);

  // Styling based on urgency
  const statusColor = daysLeft < 10 ? 'red' : daysLeft <= 30 ? 'yellow' : 'green';

  // Recommended study hours calculation (chapters / max(1, daysLeft)) * 3 hours
  const recommendedHours = useMemo(() => {
    if (daysLeft === 0) return 0;
    const hrs = (chaptersRemaining * 4) / daysLeft; // assume 4 hours per chapter
    return Math.min(12, Math.max(1, parseFloat(hrs.toFixed(1))));
  }, [chaptersRemaining, daysLeft]);

  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] p-5 transition space-y-4 relative overflow-hidden group">
      {/* Top strip colored by urgency */}
      <div
        className={cn(
          'absolute top-0 left-0 right-0 h-1',
          statusColor === 'red' && 'bg-gradient-to-r from-red-600 to-rose-500',
          statusColor === 'yellow' && 'bg-gradient-to-r from-amber-500 to-orange-400',
          statusColor === 'green' && 'bg-gradient-to-r from-emerald-600 to-teal-500'
        )}
      />

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition">
            {exam.name}
          </h3>
          <span className="text-xs text-zinc-400 flex items-center gap-1.5 mt-1 font-medium">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(exam.date, 'EEEE, MMMM d, yyyy')}
          </span>
        </div>
        <button
          onClick={() => onDelete(exam.id)}
          className="p-2 text-zinc-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition"
        >
          <Trash2 className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Countdown display */}
      <div className="bg-black/20 rounded-xl p-3 border border-white/5 text-center font-mono">
        {daysLeft === 0 ? (
          <span className="text-emerald-400 font-semibold uppercase text-xs tracking-wider">Exam Completed!</span>
        ) : (
          <div className="flex justify-center gap-4 text-white">
            <div>
              <span className="block text-2xl font-bold">{countdown.days}</span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-sans font-semibold">Days</span>
            </div>
            <div className="text-zinc-600 text-xl font-bold mt-1">:</div>
            <div>
              <span className="block text-2xl font-bold">{countdown.hours}</span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-sans font-semibold">Hrs</span>
            </div>
            <div className="text-zinc-600 text-xl font-bold mt-1">:</div>
            <div>
              <span className="block text-2xl font-bold">{countdown.minutes}</span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-sans font-semibold">Mins</span>
            </div>
            <div className="text-zinc-600 text-xl font-bold mt-1">:</div>
            <div>
              <span className="block text-2xl font-bold">{countdown.seconds}</span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-sans font-semibold">Secs</span>
            </div>
          </div>
        )}
      </div>

      {/* Stats and Study Plan Advice */}
      <div className="grid grid-cols-2 gap-3 text-xs border-t border-white/5 pt-4">
        <div>
          <span className="text-zinc-500 block mb-0.5">Chapters Remaining</span>
          <span className="font-semibold text-white flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
            {chaptersRemaining} chapters
          </span>
        </div>
        <div>
          <span className="text-zinc-500 block mb-0.5">Rec. Daily Study</span>
          <span className="font-semibold text-white flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-amber-400" />
            {recommendedHours} hrs / day
          </span>
        </div>
      </div>

      {exam.notes && (
        <p className="text-xs text-zinc-500 bg-white/[0.005] p-2.5 rounded-lg border border-white/5 leading-relaxed">
          {exam.notes}
        </p>
      )}
    </div>
  );
}

// Main Exam Planner Page
export default function ExamPlannerPage() {
  const supabase = createClient();
  const { subjects } = useSubjects();
  const { chapters } = useChapters();

  const [exams, setExams] = useState<Exam[]>([]);
  const [loadingExams, setLoadingExams] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form states
  const [formName, setFormName] = useState('');
  const [formDate, setFormDate] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [formNotes, setFormNotes] = useState('');

  const fetchExams = async () => {
    setLoadingExams(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('exams')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: true });

    if (data) {
      setExams(
        data.map((e) => ({
          id: e.id,
          userId: e.user_id,
          name: e.name,
          date: e.date,
          subjects: e.subjects || [],
          notes: e.notes || '',
          reminderDays: e.reminder_days || [],
          createdAt: e.created_at,
          updatedAt: e.updated_at,
        }))
      );
    }
    setLoadingExams(false);
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formDate || selectedSubjects.length === 0) {
      toast.error('Name, Date, and at least 1 Subject are required');
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('exams').insert({
      user_id: user.id,
      name: formName,
      date: new Date(formDate).toISOString(),
      subjects: selectedSubjects,
      notes: formNotes,
    });

    if (error) {
      toast.error('Failed to create exam planner entry');
    } else {
      toast.success('Exam scheduled successfully!');
      setModalOpen(false);
      setFormName('');
      setFormDate('');
      setSelectedSubjects([]);
      setFormNotes('');
      fetchExams();
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (confirm('Are you sure you want to delete this exam planner?')) {
      const { error } = await supabase.from('exams').delete().eq('id', id);
      if (!error) {
        toast.success('Exam removed');
        fetchExams();
      } else {
        toast.error('Failed to delete exam');
      }
    }
  };

  // Group exams into upcoming vs past
  const { upcomingExams, pastExams } = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const upcoming = exams.filter((e) => e.date >= today);
    const past = exams.filter((e) => e.date < today);
    return { upcomingExams: upcoming, pastExams: past };
  }, [exams]);

  // Compute remaining chapters per exam
  const getRemainingChaptersCount = (examSubjectIds: string[]) => {
    return chapters.filter((c) => examSubjectIds.includes(c.subjectId) && c.status !== 'completed').length;
  };

  const handleSubjectToggle = (subjId: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subjId) ? prev.filter((id) => id !== subjId) : [...prev, subjId]
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            Exam Planner
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Set countdowns, track pending syllabi, and optimize study pace for your upcoming exams.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-95 transition-all duration-150 sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Add Exam Planner
        </button>
      </div>

      {/* Main upcoming grid */}
      {loadingExams ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02]">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : upcomingExams.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-white/5 bg-white/[0.02] p-12">
          <Calendar className="h-10 w-10 text-zinc-600 mb-3" />
          <h3 className="text-base font-semibold text-white">No upcoming exams</h3>
          <p className="mt-1 text-sm text-zinc-500 max-w-sm">
            Plan ahead by adding your exams. Keep track of deadlines and get customized recommendations.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {upcomingExams.map((exam) => (
            <ExamCard
              key={exam.id}
              exam={exam}
              onDelete={handleDeleteExam}
              chaptersRemaining={getRemainingChaptersCount(exam.subjects)}
            />
          ))}
        </div>
      )}

      {/* Past Exams Section */}
      {pastExams.length > 0 && (
        <div className="space-y-4 pt-6">
          <h2 className="text-lg font-semibold text-zinc-400">Past Exams</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 opacity-60">
            {pastExams.map((exam) => (
              <ExamCard
                key={exam.id}
                exam={exam}
                onDelete={handleDeleteExam}
                chaptersRemaining={0}
              />
            ))}
          </div>
        </div>
      )}

      {/* Add Exam Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#120c24] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-lg font-semibold text-white">Schedule New Exam</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExam} className="space-y-4">
              {/* Exam Name */}
              <div>
                <label htmlFor="examNameInput" className="block text-xs text-zinc-400 mb-1">Exam Name</label>
                <input
                  id="examNameInput"
                  type="text"
                  required
                  placeholder="e.g. JEE Main Phase 1, CBSE Term 1 Science"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Exam Date */}
              <div>
                <label htmlFor="examDateInput" className="block text-xs text-zinc-400 mb-1">Exam Date & Time</label>
                <input
                  id="examDateInput"
                  type="datetime-local"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Subjects (Multi-select pills) */}
              <div>
                <label className="block text-xs text-zinc-400 mb-2">Include Subjects</label>
                {subjects.length === 0 ? (
                  <p className="text-xs text-amber-400">Please create subjects in the Subject Manager first.</p>
                ) : (
                  <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto p-1 border border-white/5 rounded-xl bg-white/[0.005]">
                    {subjects.map((sub) => {
                      const isSelected = selectedSubjects.includes(sub.id);
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => handleSubjectToggle(sub.id)}
                          className={cn(
                            'rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition',
                            isSelected
                              ? 'bg-indigo-600 text-white border-indigo-500'
                              : 'bg-white/5 text-zinc-400 border-white/10 hover:bg-white/10'
                          )}
                        >
                          {sub.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Notes */}
              <div>
                <label htmlFor="examNotesInput" className="block text-xs text-zinc-400 mb-1">Additional Syllabus Notes</label>
                <textarea
                  id="examNotesInput"
                  placeholder="Formulas to print, specific topics to study..."
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/10 bg-transparent px-4 py-2.5 text-sm text-zinc-400 hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:brightness-110"
                >
                  Create Planner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
