'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Search, BookMarked, Filter, SlidersHorizontal, ArrowUpDown, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useChapters, useSubjects } from '@/hooks/useFirestore';
import { ChapterRow } from '@/components/chapters/ChapterRow';
import { ChapterModal } from '@/components/chapters/ChapterModal';
import type { Chapter } from '@/types';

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
    transition: { duration: 0.3 },
  },
};

export default function ChaptersPage() {
  const { subjects } = useSubjects();
  const { chapters, loading, deleteChapter, updateChapter, refetch } = useChapters();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);

  // Filters State
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'completion' | 'date_desc' | 'date_asc'>('date_desc');

  const handleEdit = (chapter: Chapter) => {
    setEditingChapter(chapter);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this chapter?')) {
      await deleteChapter(id);
      refetch();
    }
  };

  const handleStatusChange = async (id: string, status: 'not_started' | 'in_progress' | 'completed') => {
    const completionPercentage = status === 'completed' ? 100 : status === 'not_started' ? 0 : 50;
    await updateChapter(id, { status, completionPercentage });
    refetch();
  };

  const handleCloseModal = () => {
    setEditingChapter(null);
    setModalOpen(false);
  };

  // Filtered & Sorted chapters
  const filteredChapters = useMemo(() => {
    return chapters
      .filter((chapter) => {
        const matchesSearch = chapter.name.toLowerCase().includes(search.toLowerCase());
        const matchesSubject = subjectFilter === 'all' || chapter.subjectId === subjectFilter;
        const matchesStatus = statusFilter === 'all' || chapter.status === statusFilter;
        const matchesDifficulty = difficultyFilter === 'all' || chapter.difficulty === difficultyFilter;
        return matchesSearch && matchesSubject && matchesStatus && matchesDifficulty;
      })
      .sort((a, b) => {
        if (sortBy === 'name') {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === 'completion') {
          return b.completionPercentage - a.completionPercentage;
        }
        if (sortBy === 'date_desc') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === 'date_asc') {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        return 0;
      });
  }, [chapters, search, subjectFilter, statusFilter, difficultyFilter, sortBy]);

  // Statistics
  const stats = useMemo(() => {
    const total = chapters.length;
    const completed = chapters.filter((c) => c.status === 'completed').length;
    const inProgress = chapters.filter((c) => c.status === 'in_progress').length;
    const notStarted = chapters.filter((c) => c.status === 'not_started').length;
    return { total, completed, inProgress, notStarted };
  }, [chapters]);

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            Chapter Tracker
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Log, track, and update chapter progress. Set your syllabus goals and stay exam ready.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          disabled={subjects.length === 0}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-95 disabled:pointer-events-none disabled:opacity-50 transition-all duration-150 sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Add Chapter
        </button>
      </div>

      {subjects.length === 0 && !loading && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-400">
          ⚠️ Please create a subject in the <b>Subject Manager</b> first before adding chapters.
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-4 text-center">
          <span className="block text-xs text-zinc-400 mb-1">Total Chapters</span>
          <span className="text-2xl font-bold text-white">{stats.total}</span>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-4 text-center">
          <span className="block text-xs text-zinc-400 mb-1">Completed</span>
          <span className="text-2xl font-bold text-emerald-400">{stats.completed}</span>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-4 text-center">
          <span className="block text-xs text-zinc-400 mb-1">In Progress</span>
          <span className="text-2xl font-bold text-blue-400">{stats.inProgress}</span>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-4 text-center">
          <span className="block text-xs text-zinc-400 mb-1">Not Started</span>
          <span className="text-2xl font-bold text-zinc-400">{stats.notStarted}</span>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/5 bg-white/[0.01] p-4 md:flex-row md:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search chapters..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
          />
        </div>

        {/* Dropdowns */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Subject Filter */}
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#120c24] px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#120c24] px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All Statuses</option>
            <option value="not_started">Not Started</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          {/* Difficulty Filter */}
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#120c24] px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="rounded-xl border border-white/10 bg-[#120c24] px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="name">A-Z Name</option>
            <option value="completion">Completion %</option>
          </select>
        </div>
      </div>

      {/* Chapters list */}
      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02]">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-500" />
            <p className="mt-2 text-sm text-zinc-400">Loading chapters...</p>
          </div>
        </div>
      ) : filteredChapters.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-white/5 bg-white/[0.02] p-12">
          <BookMarked className="h-10 w-10 text-zinc-600 mb-3" />
          <h3 className="text-base font-semibold text-white">No chapters found</h3>
          <p className="mt-1 text-sm text-zinc-500 max-w-sm">
            Try adjusting your search query, clearing filters, or creating a new chapter.
          </p>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {filteredChapters.map((chapter) => (
            <motion.div key={chapter.id} variants={itemVariants}>
              <ChapterRow
                chapter={chapter}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Chapter Modal */}
      <ChapterModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onSuccess={() => {
          refetch();
        }}
        chapter={editingChapter}
        subjects={subjects}
      />
    </div>
  );
}
