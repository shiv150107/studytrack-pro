'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format, differenceInDays, parseISO } from 'date-fns';
import {
  Clock,
  CalendarDays,
  TrendingUp,
  BookCheck,
  BookOpen,
  Flame,
  Zap,
  CalendarClock,
  Play,
  FileText,
  Plus,
  AlertTriangle,
  ChevronRight,
  CheckCircle2,
  Circle,
  RefreshCw,
  Trophy,
  Star,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

// ─── Types (inline to avoid import issues) ───────────────────

interface DashboardStats {
  todayHours: number;
  weekHours: number;
  monthHours: number;
  completedChapters: number;
  remainingChapters: number;
  streak: number;
  productivityScore: number;
  upcomingExamsCount: number;
}

interface DashboardClientProps {
  profile: Record<string, unknown> | null;
  stats: DashboardStats;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  recentSessions: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  upcomingRevisions: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  upcomingExams: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  goals: any[];
  burnoutDetected: boolean;
  userName: string;
}

// ─── Greeting ─────────────────────────────────────────────────

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
}

// ─── Stat card config ─────────────────────────────────────────

interface StatCard {
  label: string;
  value: string | number;
  sub: string;
  icon: React.ElementType;
  gradient: string;
  iconColor: string;
  bgColor: string;
  trend?: string;
}

// ─── Animation variants ───────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring' as const, stiffness: 200, damping: 20 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

// ─── StatCard component ───────────────────────────────────────

function AnimatedStatCard({ card, index }: { card: StatCard; index: number }) {
  const Icon = card.icon;
  return (
    <motion.div
      variants={cardVariants}
      whileHover={{ scale: 1.02, y: -2 }}
      className={cn(
        'stat-card relative overflow-hidden border border-border/50',
        'bg-card hover:shadow-brand-sm'
      )}
    >
      {/* Background gradient accent */}
      <div
        className={cn(
          'absolute right-0 top-0 h-24 w-24 -translate-y-6 translate-x-6 rounded-full opacity-10',
          card.bgColor
        )}
      />

      <div className="relative flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {card.label}
          </p>
          <p className={cn('text-2xl font-bold', card.gradient)}>{card.value}</p>
          <p className="text-xs text-muted-foreground">{card.sub}</p>
        </div>
        <div
          className={cn(
            'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl',
            card.bgColor,
            'bg-opacity-15'
          )}
        >
          <Icon className={cn('h-5 w-5', card.iconColor)} />
        </div>
      </div>

      {card.trend && (
        <div className="mt-3 flex items-center gap-1">
          <TrendingUp className="h-3 w-3 text-emerald-500" />
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{card.trend}</span>
        </div>
      )}
    </motion.div>
  );
}

// ─── Level badge helper ───────────────────────────────────────

function RevisionLevelBadge({ level }: { level: number }) {
  const colors = ['', 'bg-blue-100 text-blue-700', 'bg-violet-100 text-violet-700', 'bg-amber-100 text-amber-700', 'bg-red-100 text-red-700'];
  const darkColors = ['', 'dark:bg-blue-900/30 dark:text-blue-400', 'dark:bg-violet-900/30 dark:text-violet-400', 'dark:bg-amber-900/30 dark:text-amber-400', 'dark:bg-red-900/30 dark:text-red-400'];
  return (
    <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', colors[level], darkColors[level])}>
      R{level}
    </span>
  );
}

// ─── DashboardClient ──────────────────────────────────────────

export function DashboardClient({
  profile,
  stats,
  recentSessions,
  upcomingRevisions,
  upcomingExams,
  goals,
  burnoutDetected,
  userName,
}: DashboardClientProps) {
  const greeting = getGreeting();

  const statCards: StatCard[] = useMemo(
    () => [
      {
        label: "Today's Study",
        value: `${stats.todayHours}h`,
        sub: 'Hours studied today',
        icon: Clock,
        gradient: 'text-blue-600 dark:text-blue-400',
        iconColor: 'text-blue-500',
        bgColor: 'bg-blue-500',
        trend: stats.todayHours > 2 ? `${stats.todayHours}h logged so far` : undefined,
      },
      {
        label: 'Weekly Hours',
        value: `${stats.weekHours}h`,
        sub: 'This week total',
        icon: CalendarDays,
        gradient: 'text-violet-600 dark:text-violet-400',
        iconColor: 'text-violet-500',
        bgColor: 'bg-violet-500',
      },
      {
        label: 'Monthly Hours',
        value: `${stats.monthHours}h`,
        sub: 'This month total',
        icon: TrendingUp,
        gradient: 'text-indigo-600 dark:text-indigo-400',
        iconColor: 'text-indigo-500',
        bgColor: 'bg-indigo-500',
      },
      {
        label: 'Chapters Done',
        value: stats.completedChapters,
        sub: 'Chapters completed',
        icon: BookCheck,
        gradient: 'text-emerald-600 dark:text-emerald-400',
        iconColor: 'text-emerald-500',
        bgColor: 'bg-emerald-500',
        trend: stats.completedChapters > 0 ? `${stats.completedChapters} chapters completed` : undefined,
      },
      {
        label: 'Remaining',
        value: stats.remainingChapters,
        sub: 'Chapters left to study',
        icon: BookOpen,
        gradient: 'text-amber-600 dark:text-amber-400',
        iconColor: 'text-amber-500',
        bgColor: 'bg-amber-500',
      },
      {
        label: 'Study Streak',
        value: `${stats.streak}🔥`,
        sub: 'Consecutive days',
        icon: Flame,
        gradient: 'text-orange-600 dark:text-orange-400',
        iconColor: 'text-orange-500',
        bgColor: 'bg-orange-500',
        trend: stats.streak >= 7 ? 'Amazing streak!' : undefined,
      },
      {
        label: 'Productivity',
        value: `${stats.productivityScore}%`,
        sub: 'Overall score',
        icon: Zap,
        gradient: 'text-purple-600 dark:text-purple-400',
        iconColor: 'text-purple-500',
        bgColor: 'bg-purple-500',
        trend: stats.productivityScore >= 70 ? 'Great performance!' : undefined,
      },
      {
        label: 'Upcoming Exams',
        value: stats.upcomingExamsCount,
        sub: 'Exams scheduled',
        icon: CalendarClock,
        gradient: stats.upcomingExamsCount > 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground',
        iconColor: stats.upcomingExamsCount > 0 ? 'text-red-500' : 'text-muted-foreground',
        bgColor: 'bg-red-500',
      },
    ],
    [stats]
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ── Greeting ──────────────────────────────────────────── */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {greeting},{' '}
            <span className="gradient-text">{userName.split(' ')[0]}</span>! 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {format(new Date(), "EEEE, MMMM do, yyyy")} &middot; Here&apos;s your study overview
          </p>
        </div>

        {/* Quick actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <Button asChild size="sm" className="bg-gradient-to-r from-brand-500 to-violet-500 text-white hover:opacity-90 shadow-brand-sm">
            <Link href="/timer">
              <Play className="h-3.5 w-3.5 mr-1.5" />
              Start Timer
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="border-border/60">
            <Link href="/study-log?action=new">
              <FileText className="h-3.5 w-3.5 mr-1.5" />
              Log Study
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="border-border/60">
            <Link href="/chapters?action=new">
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Add Chapter
            </Link>
          </Button>
        </div>
      </motion.div>

      {/* ── Burnout warning ──────────────────────────────────── */}
      {burnoutDetected && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 dark:border-amber-900/50 dark:bg-amber-950/30"
        >
          <AlertTriangle className="h-4.5 w-4.5 flex-shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Burnout Warning Detected
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
              You&apos;ve been studying very intensely. Consider taking a proper break or a lighter day today. Sustainable studying beats marathons!
            </p>
          </div>
          <Button variant="ghost" size="sm" className="ml-auto flex-shrink-0 h-7 text-amber-700 hover:text-amber-900 dark:text-amber-400">
            <Link href="/ai-planner">Get advice</Link>
          </Button>
        </motion.div>
      )}

      {/* ── 8 Stat Cards ─────────────────────────────────────── */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4"
      >
        {statCards.map((card, i) => (
          <AnimatedStatCard key={card.label} card={card} index={i} />
        ))}
      </motion.div>

      {/* ── Bottom grid: sessions + revisions + goals ─────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

        {/* ── Recent Study Sessions ──────────────────────────── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="lg:col-span-2 rounded-2xl border border-border/50 bg-card overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-border/50 px-5 py-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10">
                <Clock className="h-3.5 w-3.5 text-blue-500" />
              </div>
              <h2 className="text-sm font-semibold">Recent Study Sessions</h2>
            </div>
            <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
              <Link href="/study-log" className="flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </div>

          {recentSessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center px-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
                <BookOpen className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">No sessions yet</p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Start a timer or log a session to see your progress here
                </p>
              </div>
              <Button size="sm" asChild className="bg-gradient-to-r from-brand-500 to-violet-500 text-white">
                <Link href="/timer">Start Your First Session</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {recentSessions.map((session, i) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 + 0.2 }}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-accent/30 transition-colors"
                >
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-500/10">
                    <BookOpen className="h-4 w-4 text-brand-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{session.subject_name}</p>
                    {session.chapter_name && (
                      <p className="text-xs text-muted-foreground truncate">{session.chapter_name}</p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-foreground">
                      {session.duration >= 60
                        ? `${(session.duration / 60).toFixed(1)}h`
                        : `${session.duration}m`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {session.date ? format(parseISO(session.date), 'MMM d') : '—'}
                    </p>
                  </div>
                  {session.productivity_rating && (
                    <div className="flex items-center gap-0.5 flex-shrink-0">
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star
                          key={s}
                          className={cn(
                            'h-3 w-3',
                            s < session.productivity_rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-muted-foreground/30'
                          )}
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* ── Right column: Revisions + Goals ───────────────── */}
        <div className="space-y-4">
          {/* Upcoming Revisions */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="rounded-2xl border border-border/50 bg-card overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-border/50 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-500/10">
                  <RefreshCw className="h-3 w-3 text-violet-500" />
                </div>
                <h2 className="text-sm font-semibold">Upcoming Revisions</h2>
              </div>
              <Button variant="ghost" size="sm" className="h-6 text-xs" asChild>
                <Link href="/revision">View all</Link>
              </Button>
            </div>

            {upcomingRevisions.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-8 text-center px-4">
                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                <p className="text-sm text-muted-foreground">All caught up on revisions!</p>
              </div>
            ) : (
              <div className="divide-y divide-border/40">
                {upcomingRevisions.map((rev, i) => {
                  const daysUntil = differenceInDays(parseISO(rev.scheduled_date), new Date());
                  const isOverdue = daysUntil < 0;
                  const isToday = daysUntil === 0;
                  return (
                    <motion.div
                      key={rev.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.06 + 0.3 }}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent/30 transition-colors"
                    >
                      <RevisionLevelBadge level={rev.level} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{rev.chapter_name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{rev.subject_name}</p>
                      </div>
                      <span
                        className={cn(
                          'text-[10px] font-semibold flex-shrink-0',
                          isOverdue
                            ? 'text-red-500'
                            : isToday
                            ? 'text-amber-500'
                            : 'text-muted-foreground'
                        )}
                      >
                        {isOverdue ? `${Math.abs(daysUntil)}d late` : isToday ? 'Today' : `in ${daysUntil}d`}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Today's Goals */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="rounded-2xl border border-border/50 bg-card overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-border/50 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/10">
                  <Trophy className="h-3 w-3 text-emerald-500" />
                </div>
                <h2 className="text-sm font-semibold">Today&apos;s Goals</h2>
              </div>
              <Button variant="ghost" size="sm" className="h-6 text-xs" asChild>
                <Link href="/goals">Manage</Link>
              </Button>
            </div>

            {goals.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-8 text-center px-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-muted">
                  <Trophy className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">No goals set for today</p>
                <Button size="sm" variant="outline" className="h-7 text-xs" asChild>
                  <Link href="/goals?action=new">
                    <Plus className="h-3 w-3 mr-1" />
                    Add Goal
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border/40">
                {goals.map((goal, i) => {
                  const progress = Math.min((goal.current / goal.target) * 100, 100);
                  const isComplete = goal.completed || progress >= 100;
                  return (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.07 + 0.3 }}
                      className="px-4 py-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {isComplete ? (
                            <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0 text-emerald-500" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                          )}
                          <span
                            className={cn(
                              'text-xs font-medium truncate',
                              isComplete && 'line-through text-muted-foreground'
                            )}
                          >
                            {goal.title}
                          </span>
                        </div>
                        <span className="text-[10px] text-muted-foreground flex-shrink-0">
                          {goal.current}/{goal.target} {goal.unit}
                        </span>
                      </div>
                      <Progress value={progress} className="h-1.5" />
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* ── Upcoming Exams ────────────────────────────────────── */}
      {upcomingExams.length > 0 && (
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="rounded-2xl border border-border/50 bg-card overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-border/50 px-5 py-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-500/10">
                <CalendarClock className="h-3.5 w-3.5 text-red-500" />
              </div>
              <h2 className="text-sm font-semibold">Upcoming Exams</h2>
            </div>
            <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
              <Link href="/exams" className="flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-border/40">
            {upcomingExams.map((exam, i) => {
              const daysUntil = differenceInDays(parseISO(exam.date), new Date());
              const isUrgent = daysUntil <= 7;
              return (
                <motion.div
                  key={exam.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 + 0.2 }}
                  className="flex flex-col gap-1.5 p-4 hover:bg-accent/30 transition-colors"
                >
                  <p className="text-sm font-semibold truncate">{exam.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(parseISO(exam.date), 'MMM d, yyyy')}
                  </p>
                  <div
                    className={cn(
                      'mt-1 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[10px] font-bold',
                      isUrgent
                        ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {daysUntil === 0 ? '🚨 Today!' : daysUntil === 1 ? '⚡ Tomorrow' : `${daysUntil} days left`}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
