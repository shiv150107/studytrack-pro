'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, CheckCircle, Calendar, Plus, BookOpen, Clock, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useSubjects } from '@/hooks/useFirestore';
import { cn, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import type { Revision, RevisionLevel } from '@/types';

export default function RevisionPage() {
  const supabase = createClient();
  const { subjects } = useSubjects();

  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [chapters, setChapters] = useState<any[]>([]);
  const [formChapterId, setFormChapterId] = useState('');
  const [formLevel, setFormLevel] = useState<RevisionLevel>(1);
  const [formDate, setFormDate] = useState('');

  const fetchRevisions = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch revisions from table, joining with chapters to get names
    const { data, error } = await supabase
      .from('revisions')
      .select('*, chapters(name, subject_id, subjects(name))')
      .eq('user_id', user.id)
      .order('scheduled_date', { ascending: true });

    if (!error && data) {
      setRevisions(
        data.map((r) => ({
          id: r.id,
          chapterId: r.chapter_id,
          chapterName: r.chapters?.name ?? 'General Chapter',
          subjectId: r.chapters?.subject_id ?? '',
          subjectName: r.chapters?.subjects?.name ?? 'General Subject',
          userId: r.user_id,
          level: r.level as RevisionLevel,
          scheduledDate: r.scheduled_date,
          completed: r.completed,
          completedAt: r.completed_at,
          notes: r.notes || '',
          createdAt: r.created_at,
        }))
      );
    }
    setLoading(false);
  };

  const fetchChaptersList = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('chapters')
      .select('id, name')
      .eq('user_id', user.id);

    if (data) setChapters(data);
  };

  useEffect(() => {
    fetchRevisions();
    fetchChaptersList();
  }, []);

  const handleMarkComplete = async (revision: Revision) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const now = new Date();
    const completedAtStr = now.toISOString();

    // 1. Mark current revision as completed
    const { error: updateError } = await supabase
      .from('revisions')
      .update({
        completed: true,
        completedAt: completedAtStr,
      })
      .eq('id', revision.id);

    if (updateError) {
      toast.error('Failed to mark revision as complete');
      return;
    }

    toast.success(`Completed Revision Level R${revision.level}!`);

    // 2. Increment revision count in chapters
    await supabase.rpc('increment_revision_count', { chapter_id_param: revision.chapterId });

    // 3. Automatically schedule next revision level if not at Final (level 4)
    if (revision.level < 4) {
      const nextLevel = (revision.level + 1) as RevisionLevel;
      // Spaced repetition intervals: R1 -> 1 day, R2 -> 7 days, R3 -> 16 days, R4 -> 30 days
      const daysToAdd = nextLevel === 2 ? 6 : nextLevel === 3 ? 9 : 14;
      const nextDate = new Date();
      nextDate.setDate(now.getDate() + daysToAdd);

      const { error: insertError } = await supabase.from('revisions').insert({
        user_id: user.id,
        chapter_id: revision.chapterId,
        level: nextLevel,
        scheduled_date: nextDate.toISOString().split('T')[0],
        completed: false,
      });

      if (!insertError) {
        toast.info(`Scheduled Level R${nextLevel} for ${nextDate.toISOString().split('T')[0]}`);
      }
    }

    fetchRevisions();
  };

  const handleCreateManualRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formChapterId || !formDate) {
      toast.error('Please select a chapter and date');
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('revisions').insert({
      user_id: user.id,
      chapter_id: formChapterId,
      level: formLevel,
      scheduled_date: formDate,
      completed: false,
    });

    if (error) {
      toast.error('Failed to schedule manual revision');
    } else {
      toast.success('Revision scheduled successfully!');
      setModalOpen(false);
      setFormChapterId('');
      setFormDate('');
      fetchRevisions();
    }
  };

  // Group revisions into categories
  const todayStr = new Date().toISOString().split('T')[0];

  const filteredRevisions = useMemo(() => {
    return revisions.filter((rev) => {
      const matchesSubject = subjectFilter === 'all' || rev.subjectId === subjectFilter;
      const matchesLevel = levelFilter === 'all' || String(rev.level) === levelFilter;
      return matchesSubject && matchesLevel;
    });
  }, [revisions, subjectFilter, levelFilter]);

  const { overdue, today, upcoming, completed } = useMemo(() => {
    const ov: Revision[] = [];
    const td: Revision[] = [];
    const up: Revision[] = [];
    const cp: Revision[] = [];

    filteredRevisions.forEach((rev) => {
      if (rev.completed) {
        cp.push(rev);
      } else if (rev.scheduledDate < todayStr) {
        ov.push(rev);
      } else if (rev.scheduledDate === todayStr) {
        td.push(rev);
      } else {
        up.push(rev);
      }
    });

    return { overdue: ov, today: td, upcoming: up, completed: cp };
  }, [filteredRevisions, todayStr]);

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2.5">
            <RefreshCw className="h-8 w-8 text-indigo-400" />
            Revision Tracker
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Keep track of your active recall cycles. We use spaced repetition intervals to maximize your retention.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-95 transition-all duration-150 sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Schedule Revision
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/5 bg-white/[0.01] p-4">
        <span className="text-xs text-zinc-400 font-medium">Filter Revisions:</span>
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#120c24] px-3 py-1.5 text-xs text-white focus:outline-none"
        >
          <option value="all">All Subjects</option>
          {subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.name}
            </option>
          ))}
        </select>
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#120c24] px-3 py-1.5 text-xs text-white focus:outline-none"
        >
          <option value="all">All Levels (R1-R4)</option>
          <option value="1">R1 (1 Day)</option>
          <option value="2">R2 (7 Days)</option>
          <option value="3">R3 (16 Days)</option>
          <option value="4">R4 (30 Days)</option>
        </select>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02]">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Overdue Section */}
          {overdue.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-rose-500 flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Overdue Revisions ({overdue.length})
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {overdue.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 flex justify-between items-start gap-4">
                    <div>
                      <span className="font-semibold text-white block">{rev.chapterName}</span>
                      <span className="text-xs text-zinc-400">{rev.subjectName}</span>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-400">R{rev.level}</span>
                        <span className="text-[10px] text-rose-400 font-mono">Due {formatDate(rev.scheduledDate)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleMarkComplete(rev)}
                      className="rounded-lg bg-rose-600 hover:bg-rose-500 px-3 py-1.5 text-xs text-white transition font-semibold"
                    >
                      Complete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Today's Section */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-400" />
              Due Today ({today.length})
            </h2>
            {today.length === 0 ? (
              <p className="text-sm text-zinc-500 bg-white/[0.005] border border-white/5 rounded-xl p-4">No revisions scheduled for today. Good job staying on top of your plan!</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {today.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 flex justify-between items-start gap-4">
                    <div>
                      <span className="font-semibold text-white block">{rev.chapterName}</span>
                      <span className="text-xs text-zinc-400">{rev.subjectName}</span>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold text-indigo-400">R{rev.level}</span>
                        <span className="text-[10px] text-zinc-400">Today</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleMarkComplete(rev)}
                      className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs text-white transition font-semibold"
                    >
                      Complete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Section */}
          {upcoming.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-zinc-400">Upcoming Revisions ({upcoming.length})</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {upcoming.slice(0, 9).map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-white/5 bg-white/[0.01] p-4 flex justify-between items-start gap-4">
                    <div>
                      <span className="font-semibold text-white block">{rev.chapterName}</span>
                      <span className="text-xs text-zinc-400">{rev.subjectName}</span>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[10px] font-bold text-zinc-400">R{rev.level}</span>
                        <span className="text-[10px] text-zinc-500 font-mono">{formatDate(rev.scheduledDate)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Manual Add Overlay */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#120c24] p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-semibold text-white">Schedule Revision</h3>

            <form onSubmit={handleCreateManualRevision} className="space-y-4">
              {/* Select Chapter */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Select Chapter</label>
                <select
                  required
                  value={formChapterId}
                  onChange={(e) => setFormChapterId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:outline-none"
                >
                  <option value="">Select Chapter</option>
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Revision Level */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Revision Cycle</label>
                <select
                  required
                  value={formLevel}
                  onChange={(e) => setFormLevel(parseInt(e.target.value) as RevisionLevel)}
                  className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:outline-none"
                >
                  <option value="1">Level R1 (1 day gap)</option>
                  <option value="2">Level R2 (7 days gap)</option>
                  <option value="3">Level R3 (16 days gap)</option>
                  <option value="4">Level R4 (30 days gap)</option>
                </select>
              </div>

              {/* Date picker */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Schedule Date</label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:outline-none"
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
                  Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
