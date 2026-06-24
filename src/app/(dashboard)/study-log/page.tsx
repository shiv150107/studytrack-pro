'use client';

import React, { useState, useMemo } from 'react';
import { Plus, BookOpen, Clock, Calendar, BarChart3, Star, Sparkles, Filter, Loader2, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStudyLogs, useSubjects } from '@/hooks/useFirestore';
import { formatDate } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35 },
  },
};

export default function StudyLogPage() {
  const { subjects } = useSubjects();
  const supabase = createClient();

  // Date range filters
  const [rangeType, setRangeType] = useState<'week' | 'month'>('week');

  const dateRange = useMemo(() => {
    const today = new Date();
    const end = today.toISOString().split('T')[0];
    const start = new Date();
    if (rangeType === 'week') {
      start.setDate(today.getDate() - 6);
    } else {
      start.setDate(today.getDate() - 29);
    }
    return { start: start.toISOString().split('T')[0], end };
  }, [rangeType]);

  const { logs, loading, addLog, refetch } = useStudyLogs(dateRange);
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');

  // Modal State for Manual Logging
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [formSubjectId, setFormSubjectId] = useState('');
  const [formDuration, setFormDuration] = useState(30);
  const [formRating, setFormRating] = useState(4);
  const [formNotes, setFormNotes] = useState('');

  // Active subject details
  const selectedSubjectName = useMemo(() => {
    return subjects.find((s) => s.id === formSubjectId)?.name ?? '';
  }, [subjects, formSubjectId]);

  const filteredLogs = useMemo(() => {
    if (selectedSubjectId === 'all') return logs;
    return logs.filter((log) => log.subjectId === selectedSubjectId);
  }, [logs, selectedSubjectId]);

  // Aggregate stats
  const totalHours = useMemo(() => {
    const totalMinutes = filteredLogs.reduce((sum, log) => sum + log.duration, 0);
    return (totalMinutes / 60).toFixed(1);
  }, [filteredLogs]);

  const avgProductivity = useMemo(() => {
    const rated = filteredLogs.filter((l) => l.productivityRating !== null);
    if (rated.length === 0) return '0.0';
    const sum = rated.reduce((acc, l) => acc + (l.productivityRating || 0), 0);
    return (sum / rated.length).toFixed(1);
  }, [filteredLogs]);

  // Chart Data preparation (group by day)
  const chartData = useMemo(() => {
    const map = new Map<string, number>();

    // Initialize all dates in range
    const cur = new Date(dateRange.start);
    const end = new Date(dateRange.end);
    while (cur <= end) {
      map.set(cur.toISOString().split('T')[0], 0);
      cur.setDate(cur.getDate() + 1);
    }

    // Populate actual logs
    filteredLogs.forEach((log) => {
      const dateStr = log.date;
      if (map.has(dateStr)) {
        map.set(dateStr, (map.get(dateStr) || 0) + log.duration);
      }
    });

    const arr: Array<{ day: string; hours: number }> = [];
    map.forEach((mins, dateStr) => {
      const parts = dateStr.split('-');
      const formattedDate = `${parts[2]}/${parts[1]}`;
      arr.push({
        day: formattedDate,
        hours: parseFloat((mins / 60).toFixed(1)),
      });
    });
    return arr;
  }, [filteredLogs, dateRange]);

  const handleManualLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSubjectId) {
      toast.error('Please select a subject');
      return;
    }

    const ok = await addLog({
      subjectId: formSubjectId,
      subjectName: selectedSubjectName,
      chapterId: null,
      chapterName: null,
      duration: formDuration,
      date: new Date().toISOString().split('T')[0],
      notes: formNotes,
      sessionType: 'manual',
      productivityRating: formRating,
    });

    if (ok) {
      setManualModalOpen(false);
      setFormSubjectId('');
      setFormNotes('');
      refetch();
    }
  };

  const handleDeleteLog = async (id: string) => {
    if (confirm('Delete this study log? This will remove these hours from your dashboard statistics.')) {
      const { error } = await supabase.from('study_logs').delete().eq('id', id);
      if (!error) {
        toast.success('Log deleted successfully');
        refetch();
      } else {
        toast.error('Failed to delete study log');
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            Study Log
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            View detailed reports of your study history, analyze trends, and log study sessions manually.
          </p>
        </div>
        <button
          onClick={() => setManualModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-95 transition-all duration-150 sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Log Study Session
        </button>
      </div>

      {/* Overview Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
          <span className="block text-xs text-zinc-500 font-semibold uppercase tracking-wider mb-1">Time Studied</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">{totalHours}</span>
            <span className="text-zinc-400 text-sm">hours</span>
          </div>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
          <span className="block text-xs text-zinc-500 font-semibold uppercase tracking-wider mb-1">Sessions Logged</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-indigo-400">{filteredLogs.length}</span>
            <span className="text-zinc-400 text-sm">sessions</span>
          </div>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
          <span className="block text-xs text-zinc-500 font-semibold uppercase tracking-wider mb-1">Avg. Productivity</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-emerald-400">{avgProductivity}</span>
            <span className="text-zinc-400 text-sm">/ 5.0</span>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-indigo-400" />
            Study Duration Trend
          </h2>

          {/* Tab Selector */}
          <div className="flex rounded-lg bg-white/5 p-1 border border-white/5 w-fit">
            <button
              onClick={() => setRangeType('week')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                rangeType === 'week' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Last 7 Days
            </button>
            <button
              onClick={() => setRangeType('month')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                rangeType === 'month' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Last 30 Days
            </button>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="day" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#120c24',
                  borderColor: '#27272a',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
                labelStyle={{ fontWeight: 'bold', color: '#a78bfa' }}
              />
              <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filter and Log table */}
      <div className="space-y-4">
        {/* Subject Filter Bar */}
        <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.01] p-3">
          <Filter className="h-4 w-4 text-zinc-500" />
          <span className="text-xs text-zinc-400 font-medium">Filter Subject:</span>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#120c24] px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>

        {/* Table list */}
        {loading ? (
          <div className="flex h-48 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02]">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-white/5 bg-white/[0.02] p-12">
            <BookOpen className="h-10 w-10 text-zinc-600 mb-3" />
            <h3 className="text-base font-semibold text-white">No sessions logged</h3>
            <p className="mt-1 text-sm text-zinc-500 max-w-sm">
              Use the study timer or tap "Log Study Session" above to add logs.
            </p>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="overflow-x-auto rounded-xl border border-white/5 bg-white/[0.01]"
          >
            <table className="w-full text-left text-sm text-zinc-400 border-collapse">
              <thead className="bg-white/5 text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Productivity</th>
                  <th className="p-4">Notes</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredLogs.map((log) => (
                  <motion.tr key={log.id} variants={itemVariants} className="hover:bg-white/[0.02] transition">
                    <td className="p-4 font-medium text-white">{formatDate(log.date)}</td>
                    <td className="p-4">
                      <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-xs text-zinc-300 font-medium">
                        {log.subjectName}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-white font-semibold">{log.duration} mins</td>
                    <td className="p-4 capitalize text-xs">{log.sessionType}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < (log.productivityRating || 0)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-zinc-700'
                            }`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-xs text-zinc-500 max-w-[200px] truncate">{log.notes || '—'}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="p-1.5 text-zinc-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </div>

      {/* Manual Modal Overlay */}
      {manualModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#120c24] p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-semibold text-white">Log Study Session</h3>

            <form onSubmit={handleManualLogSubmit} className="space-y-4">
              {/* Subject */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Subject</label>
                <select
                  required
                  value={formSubjectId}
                  onChange={(e) => setFormSubjectId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">Select Subject</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Duration (Minutes)</label>
                <input
                  type="number"
                  required
                  min={5}
                  max={600}
                  value={formDuration}
                  onChange={(e) => setFormDuration(parseInt(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Rating */}
              <div>
                <label className="block text-xs text-zinc-400 mb-2">Productivity Rating</label>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setFormRating(i + 1)}
                      className="p-1 transition active:scale-90"
                    >
                      <Star
                        className={`h-7 w-7 ${
                          i < formRating ? 'fill-amber-400 text-amber-400' : 'text-zinc-600 hover:text-zinc-400'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Notes</label>
                <textarea
                  placeholder="Summarize what you accomplished..."
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setManualModalOpen(false)}
                  className="rounded-xl border border-white/10 bg-transparent px-4 py-2.5 text-sm text-zinc-400 hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:brightness-110"
                >
                  Log Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
