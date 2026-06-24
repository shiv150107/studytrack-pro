'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { GraduationCap, Calendar, CheckSquare, Plus, AlertCircle, FileText, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useChapters, useSubjects } from '@/hooks/useFirestore';
import { CBSE_SUBJECTS, CBSE_BOARD_EXAM_DATE, CBSE_SAMPLE_PAPER_TOPICS } from '@/constants/cbse';
import { cn, formatDate, daysUntil } from '@/lib/utils';
import { toast } from 'sonner';

export default function CBSEModePage() {
  const supabase = createClient();
  const { subjects, refetch: refetchSubjects } = useSubjects();
  const { chapters, updateChapter, addChapter, refetch: refetchChapters } = useChapters();

  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Sample Paper score logs
  const [samplePapers, setSamplePapers] = useState<any[]>([]);
  const [loadingPapers, setLoadingPapers] = useState(true);

  // Sample paper form states
  const [paperModalOpen, setPaperModalOpen] = useState(false);
  const [formPaperName, setFormPaperName] = useState('');
  const [formScore, setFormScore] = useState(70);
  const [formMaxMarks, setFormMaxMarks] = useState(80);

  const daysLeft = daysUntil(CBSE_BOARD_EXAM_DATE);

  const fetchSamplePapers = async () => {
    setLoadingPapers(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch sample papers logged by user (we can store this in study_logs with session_type='sample_paper' or similar,
    // or let's create a local state or simple store. Better yet, query from study_logs where notes includes 'Sample Paper')
    const { data, error } = await supabase
      .from('study_logs')
      .select('*')
      .eq('user_id', user.id)
      .like('notes', '%Sample Paper%');

    if (!error && data) {
      setSamplePapers(
        data.map((d) => {
          // Parse score from notes if possible: "Score: 72/80"
          const match = d.notes.match(/Score:\s*(\d+)\/(\d+)/);
          return {
            id: d.id,
            name: d.chapter_name || 'General Paper',
            date: d.date,
            score: match ? parseInt(match[1]) : 70,
            maxMarks: match ? parseInt(match[2]) : 80,
          };
        })
      );
    }
    setLoadingPapers(false);
  };

  useEffect(() => {
    fetchSamplePapers();
  }, []);

  // Compute readiness stats
  const readinessStats = useMemo(() => {
    // Total chapters in CBSE subjects
    const totalChapters = CBSE_SUBJECTS.reduce((sum, s) => sum + s.totalChapters, 0);

    // Matches user chapters. Find user chapters matching the CBSE chapter names.
    let completedCount = 0;
    CBSE_SUBJECTS.forEach((subj) => {
      subj.chapters.forEach((ch) => {
        const matchingUserChapter = chapters.find(
          (uc) => uc.name.toLowerCase() === ch.name.toLowerCase() && uc.status === 'completed'
        );
        if (matchingUserChapter) completedCount++;
      });
    });

    const readinessScore = totalChapters > 0 ? Math.round((completedCount / totalChapters) * 100) : 0;
    return { totalChapters, completedCount, readinessScore };
  }, [chapters]);

  // Handle checking / unchecking a CBSE syllabus item
  const handleToggleChapter = async (cbseSubjName: string, cbseChName: string, isDone: boolean) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Find if a chapter with this name already exists in user's dashboard
      const existingUserChapter = chapters.find(
        (uc) => uc.name.toLowerCase() === cbseChName.toLowerCase()
      );

      if (existingUserChapter) {
        // Toggle its status
        await updateChapter(existingUserChapter.id, {
          status: isDone ? 'completed' : 'not_started',
          completionPercentage: isDone ? 100 : 0,
        });
      } else {
        // Find or create subject matching the CBSE subject name
        let targetUserSubj = subjects.find((s) => s.name.toLowerCase() === cbseSubjName.toLowerCase());

        if (!targetUserSubj) {
          // Auto-create subject
          const cbseSubInfo = CBSE_SUBJECTS.find((s) => s.name === cbseSubjName);
          const { data: newSub, error: subError } = await supabase
            .from('subjects')
            .insert({
              user_id: user.id,
              name: cbseSubjName,
              total_chapters: cbseSubInfo?.totalChapters || 15,
              completed_chapters: 0,
              difficulty: 'medium',
              color: cbseSubInfo?.color || '#6366f1',
            })
            .select()
            .single();

          if (subError || !newSub) throw new Error('Failed to auto-create subject');
          targetUserSubj = {
            id: newSub.id,
            userId: newSub.user_id,
            name: newSub.name,
            totalChapters: newSub.total_chapters,
            completedChapters: newSub.completed_chapters,
            difficulty: newSub.difficulty as any,
            color: newSub.color,
            icon: newSub.icon,
            createdAt: newSub.created_at,
            updatedAt: newSub.updated_at,
          };
          refetchSubjects();
        }

        // Add chapter
        await addChapter({
          subjectId: targetUserSubj.id,
          subjectName: targetUserSubj.name,
          name: cbseChName,
          status: isDone ? 'completed' : 'not_started',
          completionPercentage: isDone ? 100 : 0,
          notes: '',
          difficulty: 'medium',
          estimatedHours: 4,
          actualHours: 0,
          revisionCount: 0,
          lastRevised: null,
          nextRevision: null,
        });
      }

      toast.success(isDone ? 'Chapter marked as completed!' : 'Chapter marked as pending.');
      refetchChapters();
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to sync chapter syllabus checkbox');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSamplePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPaperName) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Insert as study log with special notes format
    const { error } = await supabase.from('study_logs').insert({
      user_id: user.id,
      subject_id: null,
      subject_name: 'CBSE Board Practice',
      chapter_name: formPaperName,
      duration: 180, // standard board exam duration (3 hours)
      date: new Date().toISOString().split('T')[0],
      notes: `CBSE Sample Paper attempted. Score: ${formScore}/${formMaxMarks}`,
      session_type: 'manual',
    });

    if (error) {
      toast.error('Failed to log sample paper score');
    } else {
      toast.success('Sample Paper score logged!');
      setPaperModalOpen(false);
      setFormPaperName('');
      fetchSamplePapers();
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2.5">
          <GraduationCap className="h-8 w-8 text-indigo-400" />
          CBSE Board Exam Hub (Class 10)
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Preloaded curriculum templates for Class 10 Board exams. Monitor chapter weightage marks, solve past papers, and check board readiness.
        </p>
      </div>

      {/* Countdown & Readiness Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Countdown */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-5 flex flex-col justify-between h-40">
          <span className="block text-xs text-zinc-500 font-semibold uppercase tracking-wider mb-1">Board Exam countdown</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white font-mono">{daysLeft}</span>
            <span className="text-zinc-400 text-sm font-semibold">days remaining</span>
          </div>
          <span className="text-xs text-zinc-500 flex items-center gap-1.5 font-medium">
            <Calendar className="h-3.5 w-3.5" />
            Tentative Start: {formatDate(CBSE_BOARD_EXAM_DATE)}
          </span>
        </div>

        {/* Readiness Gauge */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-5 flex flex-col justify-between h-40">
          <span className="block text-xs text-zinc-500 font-semibold uppercase tracking-wider mb-1">Board readiness score</span>
          <div className="flex items-baseline gap-2">
            <span className={cn(
              'text-4xl font-extrabold font-mono',
              readinessStats.readinessScore < 40 && 'text-rose-500',
              readinessStats.readinessScore >= 40 && readinessStats.readinessScore < 75 && 'text-amber-500',
              readinessStats.readinessScore >= 75 && 'text-emerald-400'
            )}>
              {readinessStats.readinessScore}%
            </span>
          </div>
          <span className="text-xs text-zinc-500 font-medium">
            Completed: {readinessStats.completedCount} / {readinessStats.totalChapters} syllabus chapters
          </span>
        </div>

        {/* Info card */}
        <div className="rounded-2xl border border-white/5 bg-indigo-950/20 p-5 flex flex-col justify-between h-40">
          <span className="block text-xs text-indigo-400 font-bold uppercase tracking-wider mb-1">Weightage-Focused Revision</span>
          <p className="text-xs text-zinc-400 leading-relaxed font-sans">
            CBSE subjects are structured with clear marks allocation (e.g. Science Chemistry = 25 marks). Double click check boxes to toggle completions.
          </p>
          <span className="text-[10px] text-zinc-500 font-medium uppercase">Source: CBSE curriculum guidelines</span>
        </div>
      </div>

      {/* Curriculum checklists */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Syllabus Checklists</h2>

        <div className="space-y-3">
          {CBSE_SUBJECTS.map((subject) => {
            const isExpanded = expandedSubject === subject.id;

            // Calculate current subject progress
            const subChapters = subject.chapters;
            const completedInSub = subChapters.filter((ch) =>
              chapters.some((uc) => uc.name.toLowerCase() === ch.name.toLowerCase() && uc.status === 'completed')
            ).length;
            const percent = Math.round((completedInSub / subChapters.length) * 100);

            return (
              <div key={subject.id} className="rounded-xl border border-white/5 bg-white/[0.01] overflow-hidden">
                <div
                  onClick={() => setExpandedSubject(isExpanded ? null : subject.id)}
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/[0.02] transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{subject.icon}</span>
                    <div>
                      <h3 className="font-semibold text-white text-base">{subject.name}</h3>
                      <span className="text-xs text-zinc-500">Code {subject.code} | {subject.totalChapters} chapters</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Completion bar */}
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${percent}%`, backgroundColor: subject.color }}
                        />
                      </div>
                      <span className="text-xs text-zinc-400 font-semibold">{percent}%</span>
                    </div>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-zinc-500" /> : <ChevronDown className="h-4 w-4 text-zinc-500" />}
                  </div>
                </div>

                {/* Expanded Checklist */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="border-t border-white/5 bg-black/20"
                    >
                      <div className="p-4 grid gap-2.5 sm:grid-cols-2">
                        {subject.chapters.map((ch) => {
                          const isDone = chapters.some(
                            (uc) => uc.name.toLowerCase() === ch.name.toLowerCase() && uc.status === 'completed'
                          );

                          return (
                            <div
                              key={ch.id}
                              className="flex items-center justify-between p-3 rounded-lg bg-white/[0.01] border border-white/5 text-sm"
                            >
                              <div className="flex items-center gap-3">
                                <input
                                  type="checkbox"
                                  checked={isDone}
                                  disabled={loading}
                                  onChange={() => handleToggleChapter(subject.name, ch.name, !isDone)}
                                  className="h-4.5 w-4.5 accent-indigo-600 rounded cursor-pointer disabled:opacity-50"
                                />
                                <span className={cn('text-white font-medium', isDone && 'line-through text-zinc-500')}>
                                  {ch.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[10px] text-zinc-400 font-mono">
                                  {ch.weightage} Marks
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sample paper tracker section */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Sample Paper List */}
        <div className="md:col-span-2 rounded-xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-400" />
              Practice & Sample Papers Attempted
            </h3>
            <button
              onClick={() => setPaperModalOpen(true)}
              className="rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/10"
            >
              Log Score
            </button>
          </div>

          {loadingPapers ? (
            <div className="flex h-32 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
            </div>
          ) : samplePapers.length === 0 ? (
            <p className="text-xs text-zinc-500">No mock boards logged. Attempt sample papers under 3 hours to verify your board readiness.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-400 border-collapse">
                <thead className="bg-white/5 uppercase tracking-wider text-zinc-300 font-semibold">
                  <tr>
                    <th className="p-3">Paper Name</th>
                    <th className="p-3">Date logged</th>
                    <th className="p-3">Score</th>
                    <th className="p-3">Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {samplePapers.map((paper) => {
                    const pct = Math.round((paper.score / paper.maxMarks) * 100);
                    return (
                      <tr key={paper.id} className="hover:bg-white/[0.01]">
                        <td className="p-3 font-semibold text-white">{paper.name}</td>
                        <td className="p-3 font-mono">{formatDate(paper.date)}</td>
                        <td className="p-3 font-bold text-white">{paper.score} / {paper.maxMarks}</td>
                        <td className="p-3">
                          <span className={cn(
                            'rounded-full px-2 py-0.5 font-bold',
                            pct >= 75 ? 'bg-emerald-500/10 text-emerald-400' : pct >= 40 ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                          )}>
                            {pct}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Board exam guidelines */}
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-6 space-y-3 text-xs text-zinc-400 leading-relaxed font-sans">
          <h4 className="font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2">Preparation Tips</h4>
          <p>• Prioritize subjects with lower readiness scores to balance syllabus coverage.</p>
          <p>• CBSE board papers heavily test NCERT textbook examples; make sure you revise them.</p>
          <p>• Practice drawing neat diagrams in Science and presenting structured answers in Social Science.</p>
        </div>
      </div>

      {/* Log Score Modal */}
      {paperModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#120c24] p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-semibold text-white">Log Sample Paper Score</h3>

            <form onSubmit={handleAddSamplePaper} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Select Paper</label>
                <select
                  required
                  value={formPaperName}
                  onChange={(e) => setFormPaperName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:outline-none"
                >
                  <option value="">Select Paper</option>
                  {CBSE_SAMPLE_PAPER_TOPICS.map((topic, i) => (
                    <option key={i} value={topic}>{topic}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Marks Obtained</label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={formMaxMarks}
                    value={formScore}
                    onChange={(e) => setFormScore(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Maximum Marks</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formMaxMarks}
                    onChange={(e) => setFormMaxMarks(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPaperModalOpen(false)}
                  className="rounded-xl border border-white/10 bg-transparent px-4 py-2.5 text-sm text-zinc-400 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:brightness-110"
                >
                  Log Score
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
