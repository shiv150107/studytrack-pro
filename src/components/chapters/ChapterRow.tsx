'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Edit2, Trash2, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import type { Chapter } from '@/types';

interface ChapterRowProps {
  chapter: Chapter;
  onEdit: (chapter: Chapter) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: 'not_started' | 'in_progress' | 'completed') => void;
}

const STATUS_CONFIG = {
  not_started: { label: 'Not Started', cls: 'status-not-started' },
  in_progress: { label: 'In Progress', cls: 'status-in-progress' },
  completed: { label: 'Completed', cls: 'status-completed' },
};

const DIFFICULTY_CONFIG = {
  easy: { label: 'Easy', cls: 'difficulty-easy' },
  medium: { label: 'Medium', cls: 'difficulty-medium' },
  hard: { label: 'Hard', cls: 'difficulty-hard' },
};

export function ChapterRow({ chapter, onEdit, onDelete, onStatusChange }: ChapterRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const statusInfo = STATUS_CONFIG[chapter.status] || STATUS_CONFIG.not_started;
  const diffInfo = DIFFICULTY_CONFIG[chapter.difficulty] || DIFFICULTY_CONFIG.medium;

  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition duration-200 overflow-hidden">
      {/* Summary Row */}
      <div
        className="flex flex-col md:flex-row md:items-center justify-between p-4 gap-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div
            className="mt-1 h-3 w-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: chapter.difficulty === 'easy' ? '#10b981' : chapter.difficulty === 'medium' ? '#f59e0b' : '#ef4444' }}
          />
          <div className="truncate flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-medium text-white truncate text-base">{chapter.name}</h3>
              <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-xs text-zinc-400">
                {chapter.subjectName}
              </span>
            </div>
            {/* Progress bar */}
            <div className="mt-2 flex items-center gap-3">
              <div className="h-1.5 w-24 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                  style={{ width: `${chapter.completionPercentage}%` }}
                />
              </div>
              <span className="text-xs text-zinc-400">{chapter.completionPercentage}%</span>
            </div>
          </div>
        </div>

        {/* Badges and Actions */}
        <div className="flex items-center justify-between md:justify-end gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-semibold', statusInfo.cls)}>
              {statusInfo.label}
            </span>
            <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold', diffInfo.cls)}>
              {diffInfo.label}
            </span>
            {chapter.revisionCount > 0 && (
              <span className="rounded-full bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 text-xs text-purple-400 font-medium">
                {chapter.revisionCount} Revs
              </span>
            )}
          </div>

          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            {/* Quick Status Buttons */}
            {chapter.status !== 'completed' ? (
              <button
                onClick={() => onStatusChange(chapter.id, 'completed')}
                title="Mark Completed"
                className="p-2 text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition"
              >
                <CheckCircle2 className="h-4.5 w-4.5" />
              </button>
            ) : (
              <button
                onClick={() => onStatusChange(chapter.id, 'in_progress')}
                title="Mark In Progress"
                className="p-2 text-emerald-400 hover:text-zinc-400 hover:bg-white/5 rounded-lg transition"
              >
                <CheckCircle2 className="h-4.5 w-4.5" />
              </button>
            )}

            <button
              onClick={() => onEdit(chapter)}
              title="Edit Chapter"
              className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition"
            >
              <Edit2 className="h-4.5 w-4.5" />
            </button>

            <button
              onClick={() => onDelete(chapter.id)}
              title="Delete Chapter"
              className="p-2 text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>

            <button className="p-2 text-zinc-400 hover:text-white rounded-lg transition">
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Notes Section */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="border-t border-white/5 bg-white/[0.005]"
          >
            <div className="p-4 space-y-4 text-sm text-zinc-400">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-white/5">
                <div>
                  <span className="block text-xs text-zinc-500">Estimated Hours</span>
                  <span className="font-semibold text-white">{chapter.estimatedHours || '—'} hrs</span>
                </div>
                <div>
                  <span className="block text-xs text-zinc-500">Actual Hours</span>
                  <span className="font-semibold text-white">{chapter.actualHours || '—'} hrs</span>
                </div>
                <div>
                  <span className="block text-xs text-zinc-500">Last Revised</span>
                  <span className="font-semibold text-white">
                    {chapter.lastRevised ? formatDate(chapter.lastRevised) : 'Never'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-zinc-500">Next Revision</span>
                  <span className="font-semibold text-white">
                    {chapter.nextRevision ? formatDate(chapter.nextRevision) : 'Not scheduled'}
                  </span>
                </div>
              </div>

              {/* Notes */}
              <div>
                <span className="flex items-center gap-1.5 text-xs text-zinc-500 mb-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  Chapter Notes & Key Topics
                </span>
                <div className="bg-black/20 p-3 rounded-xl border border-white/5 text-zinc-300 font-sans leading-relaxed whitespace-pre-wrap">
                  {chapter.notes ? chapter.notes : 'No notes added for this chapter. Edit the chapter to add summaries, formulas, or key topics.'}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
