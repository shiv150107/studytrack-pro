'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from 'cmdk';
import {
  LayoutDashboard,
  Timer,
  BookOpen,
  Layers,
  BookMarked,
  RefreshCw,
  Calendar,
  Brain,
  MessageSquare,
  Calculator,
  BarChart3,
  Target,
  Trophy,
  Award,
  Users,
  Users2,
  GraduationCap,
  CalendarDays,
  Download,
  User,
  Settings,
  Plus,
  Play,
  FileText,
  X,
  Search,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

type PaletteItem = {
  id: string;
  label: string;
  description?: string;
  icon: React.ElementType;
  action: () => void;
  shortcut?: string[];
  badge?: string;
};

type PaletteGroup = {
  heading: string;
  items: PaletteItem[];
};

// ─── CommandPalette ───────────────────────────────────────────

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  // Reset query on close
  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const navigate = useCallback(
    (href: string) => {
      router.push(href);
      onClose();
    },
    [router, onClose]
  );

  // ── Groups ────────────────────────────────────────────────

  const groups: PaletteGroup[] = [
    {
      heading: 'Quick Actions',
      items: [
        {
          id: 'start-timer',
          label: 'Start Study Timer',
          description: 'Begin a Pomodoro session',
          icon: Play,
          action: () => navigate('/timer'),
          shortcut: ['⌘', 'T'],
          badge: 'Action',
        },
        {
          id: 'log-study',
          label: 'Log Study Session',
          description: 'Manually record study time',
          icon: FileText,
          action: () => navigate('/study-log?action=new'),
          badge: 'Action',
        },
        {
          id: 'add-subject',
          label: 'Add Subject',
          description: 'Create a new subject',
          icon: Plus,
          action: () => navigate('/subjects?action=new'),
          shortcut: ['⌘', 'S'],
        },
        {
          id: 'add-chapter',
          label: 'Add Chapter',
          description: 'Create a new chapter',
          icon: Plus,
          action: () => navigate('/chapters?action=new'),
          shortcut: ['⌘', 'H'],
        },
        {
          id: 'ai-plan',
          label: 'Generate AI Study Plan',
          description: 'Let AI create your schedule',
          icon: Brain,
          action: () => navigate('/ai-planner'),
          badge: 'AI',
        },
      ],
    },
    {
      heading: 'Navigate',
      items: [
        { id: 'nav-dashboard', label: 'Dashboard', icon: LayoutDashboard, action: () => navigate('/dashboard') },
        { id: 'nav-timer', label: 'Study Timer', icon: Timer, action: () => navigate('/timer') },
        { id: 'nav-log', label: 'Study Log', icon: BookOpen, action: () => navigate('/study-log') },
        { id: 'nav-subjects', label: 'Subjects', icon: Layers, action: () => navigate('/subjects') },
        { id: 'nav-chapters', label: 'Chapters', icon: BookMarked, action: () => navigate('/chapters') },
        { id: 'nav-revision', label: 'Revision Tracker', icon: RefreshCw, action: () => navigate('/revision') },
        { id: 'nav-exams', label: 'Exam Planner', icon: Calendar, action: () => navigate('/exams') },
        { id: 'nav-ai-assistant', label: 'AI Assistant', icon: MessageSquare, action: () => navigate('/ai-assistant'), badge: 'AI' },
        { id: 'nav-calculator', label: 'Calculator', icon: Calculator, action: () => navigate('/calculator') },
        { id: 'nav-analytics', label: 'Analytics', icon: BarChart3, action: () => navigate('/analytics') },
        { id: 'nav-goals', label: 'Goals', icon: Target, action: () => navigate('/goals') },
        { id: 'nav-achievements', label: 'Achievements', icon: Trophy, action: () => navigate('/achievements') },
        { id: 'nav-leaderboard', label: 'Leaderboard', icon: Award, action: () => navigate('/leaderboard') },
        { id: 'nav-social', label: 'Social', icon: Users, action: () => navigate('/social') },
        { id: 'nav-groups', label: 'Study Groups', icon: Users2, action: () => navigate('/study-groups') },
        { id: 'nav-cbse', label: 'CBSE Mode', icon: GraduationCap, action: () => navigate('/cbse') },
        { id: 'nav-calendar', label: 'Calendar', icon: CalendarDays, action: () => navigate('/calendar') },
        { id: 'nav-exports', label: 'Exports', icon: Download, action: () => navigate('/exports') },
        { id: 'nav-profile', label: 'Profile', icon: User, action: () => navigate('/profile') },
        { id: 'nav-settings', label: 'Settings', icon: Settings, action: () => navigate('/settings') },
      ],
    },
  ];

  // Filter items
  const filteredGroups = query
    ? groups
        .map((g) => ({
          ...g,
          items: g.items.filter(
            (item) =>
              item.label.toLowerCase().includes(query.toLowerCase()) ||
              item.description?.toLowerCase().includes(query.toLowerCase())
          ),
        }))
        .filter((g) => g.items.length > 0)
    : groups;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Palette panel */}
          <motion.div
            key="palette"
            initial={{ opacity: 0, scale: 0.96, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -16 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="fixed left-1/2 top-[15%] z-50 w-full max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border/60 bg-background shadow-glass-dark"
          >
            <Command
              className="flex flex-col"
              shouldFilter={false}
              onKeyDown={(e) => {
                if (e.key === 'Escape') onClose();
              }}
            >
              {/* Search input */}
              <div className="flex items-center gap-3 border-b border-border/50 px-4 py-3.5">
                <Search className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <CommandInput
                  value={query}
                  onValueChange={setQuery}
                  placeholder="Search pages, actions, subjects..."
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <kbd className="rounded border border-border/80 bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                  ESC
                </kbd>
              </div>

              {/* Results list */}
              <CommandList className="max-h-96 overflow-y-auto py-2">
                <CommandEmpty>
                  <div className="flex flex-col items-center gap-2 py-8 text-center">
                    <Search className="h-8 w-8 text-muted-foreground/40" />
                    <p className="text-sm text-muted-foreground">No results for &quot;{query}&quot;</p>
                  </div>
                </CommandEmpty>

                {filteredGroups.map((group, gi) => (
                  <React.Fragment key={group.heading}>
                    {gi > 0 && <CommandSeparator className="my-1 border-border/40" />}
                    <CommandGroup
                      heading={
                        <span className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                          {group.heading}
                        </span>
                      }
                    >
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <CommandItem
                            key={item.id}
                            value={item.id}
                            onSelect={item.action}
                            className="group flex cursor-pointer items-center gap-3 rounded-lg mx-1 px-3 py-2.5 text-sm transition-colors hover:bg-accent aria-selected:bg-accent focus:outline-none"
                          >
                            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-muted/80 group-hover:bg-brand-500/10 group-aria-selected:bg-brand-500/10 transition-colors">
                              <Icon className="h-3.5 w-3.5 text-muted-foreground group-hover:text-brand-500 group-aria-selected:text-brand-500 transition-colors" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-medium truncate">{item.label}</span>
                                {item.badge && (
                                  <span className={cn(
                                    'rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white',
                                    item.badge === 'AI'
                                      ? 'bg-gradient-to-r from-violet-500 to-purple-500'
                                      : 'bg-gradient-to-r from-brand-500 to-violet-500'
                                  )}>
                                    {item.badge}
                                  </span>
                                )}
                              </div>
                              {item.description && (
                                <p className="text-xs text-muted-foreground truncate mt-0.5">
                                  {item.description}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              {item.shortcut ? (
                                item.shortcut.map((key, i) => (
                                  <kbd
                                    key={i}
                                    className="rounded border border-border/60 bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground"
                                  >
                                    {key}
                                  </kbd>
                                ))
                              ) : (
                                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 opacity-0 group-hover:opacity-100 group-aria-selected:opacity-100 transition-opacity" />
                              )}
                            </div>
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </React.Fragment>
                ))}
              </CommandList>

              {/* Footer hint */}
              <div className="flex items-center gap-3 border-t border-border/50 px-4 py-2.5 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-border/60 bg-muted px-1 py-0.5 text-[9px] font-mono">↑</kbd>
                  <kbd className="rounded border border-border/60 bg-muted px-1 py-0.5 text-[9px] font-mono">↓</kbd>
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-border/60 bg-muted px-1 py-0.5 text-[9px] font-mono">↵</kbd>
                  select
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-border/60 bg-muted px-1 py-0.5 text-[9px] font-mono">ESC</kbd>
                  close
                </span>
              </div>
            </Command>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
