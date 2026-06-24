'use client';

import { motion } from 'framer-motion';
import { BookOpen, MoreVertical, Pencil, Trash2, TrendingUp, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { cn } from '@/lib/utils';
import type { Subject } from '@/types';

// ============================================================
// SubjectCard — Animated card with circular progress ring
// ============================================================

interface SubjectCardProps {
  subject: Subject;
  onEdit: (subject: Subject) => void;
  onDelete: (id: string) => void;
}

const DIFFICULTY_CONFIG = {
  easy:   { label: 'Easy',   cls: 'difficulty-easy' },
  medium: { label: 'Medium', cls: 'difficulty-medium' },
  hard:   { label: 'Hard',   cls: 'difficulty-hard' },
};

// SVG circular progress ring
function CircularProgress({ percent, color, size = 80 }: { percent: number; color: string; size?: number }) {
  const r = (size - 8) / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference - (percent / 100) * circumference;

  return (
    <svg width={size} height={size} className="timer-ring">
      {/* Background track */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        strokeWidth={6}
        stroke="currentColor"
        fill="none"
        className="text-muted/30"
      />
      {/* Progress arc */}
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        strokeWidth={6}
        stroke={color}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: dashOffset }}
        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
      />
    </svg>
  );
}

export function SubjectCard({ subject, onEdit, onDelete }: SubjectCardProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const completionPercent = subject.totalChapters > 0
    ? Math.round((subject.completedChapters / subject.totalChapters) * 100)
    : 0;

  const diffConfig = DIFFICULTY_CONFIG[subject.difficulty];

  // Generate a subtle gradient background based on subject color
  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="group relative rounded-2xl border border-border bg-card p-5 shadow-sm hover-glow overflow-hidden"
    >
      {/* Subtle top color strip */}
      <div
        className="absolute inset-x-0 top-0 h-1 rounded-t-2xl"
        style={{ background: `linear-gradient(90deg, ${subject.color}, ${hexToRgba(subject.color, 0.3)})` }}
      />

      {/* Faint background blob */}
      <div
        className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-[0.06] blur-2xl pointer-events-none"
        style={{ background: subject.color }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mt-1">
        {/* Icon + name */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl shadow-sm"
            style={{ background: hexToRgba(subject.color, 0.15) }}
          >
            <span className="text-xl">{subject.icon || '📚'}</span>
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-foreground truncate text-[15px]">{subject.name}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className="inline-block h-2 w-2 rounded-full flex-shrink-0"
                style={{ background: subject.color }}
              />
              <span className={cn('text-xs', diffConfig.cls)}>
                {diffConfig.label}
              </span>
            </div>
          </div>
        </div>

        {/* Dropdown */}
        <DropdownMenu.Root open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenu.Trigger asChild>
            <button className="flex h-8 w-8 items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:bg-muted hover:text-foreground">
              <MoreVertical className="h-4 w-4" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="z-50 min-w-[140px] rounded-xl border border-border bg-popover p-1 shadow-xl"
              sideOffset={4}
              align="end"
            >
              <DropdownMenu.Item
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted outline-none"
                onSelect={() => onEdit(subject)}
              >
                <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                Edit Subject
              </DropdownMenu.Item>
              <DropdownMenu.Separator className="my-1 h-px bg-border" />
              <DropdownMenu.Item
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 outline-none"
                onSelect={() => onDelete(subject.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>

      {/* Circular progress + stats */}
      <div className="mt-4 flex items-center gap-5">
        {/* Circular progress ring */}
        <div className="relative flex-shrink-0">
          <CircularProgress percent={completionPercent} color={subject.color} size={76} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold text-foreground leading-none">{completionPercent}%</span>
            <span className="text-[9px] text-muted-foreground mt-0.5">done</span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
            <span className="text-muted-foreground text-xs">Chapters</span>
            <span className="font-semibold text-foreground ml-auto">
              {subject.completedChapters}
              <span className="text-muted-foreground font-normal">/{subject.totalChapters}</span>
            </span>
          </div>

          {/* Linear progress bar */}
          <div className="progress-bar">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${completionPercent}%` }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.4 }}
              style={{ background: `linear-gradient(90deg, ${subject.color}, ${hexToRgba(subject.color, 0.6)})` }}
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>{subject.totalChapters - subject.completedChapters} remaining</span>
          </div>
        </div>
      </div>

      {/* Footer: quick chapter count */}
      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <BookOpen className="h-3.5 w-3.5" />
          <span>{subject.totalChapters} total chapters</span>
        </div>
        {completionPercent === 100 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1"
          >
            ✓ Complete
          </motion.span>
        )}
      </div>
    </motion.div>
  );
}
