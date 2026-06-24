import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, differenceInDays, parseISO } from 'date-fns';

// ============================================================
// Utility Functions
// ============================================================

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Date Helpers ───────────────────────────────────────────

export function formatDate(date: string | Date, pattern = 'MMM d, yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, pattern);
}

export function formatRelative(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function daysUntil(date: string | Date): number {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return Math.max(0, differenceInDays(d, new Date()));
}

export function isToday(date: string | Date): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const today = new Date();
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
}

export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function getWeekRange(): { start: string; end: string } {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    start: monday.toISOString().split('T')[0],
    end: sunday.toISOString().split('T')[0],
  };
}

export function getMonthRange(): { start: string; end: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  };
}

// ─── Duration Helpers ───────────────────────────────────────

export function minutesToHoursLabel(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function secondsToDisplay(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// ─── Productivity Score ─────────────────────────────────────

export function calculateProductivityScore({
  dailyGoalMinutes,
  actualMinutesToday,
  streak,
  revisionsThisWeek,
  goalsCompletedThisWeek,
  totalGoalsThisWeek,
}: {
  dailyGoalMinutes: number;
  actualMinutesToday: number;
  streak: number;
  revisionsThisWeek: number;
  goalsCompletedThisWeek: number;
  totalGoalsThisWeek: number;
}): number {
  const consistency = Math.min(100, (streak / 7) * 100) * 0.3;
  const goalCompletion =
    totalGoalsThisWeek > 0
      ? Math.min(100, (goalsCompletedThisWeek / totalGoalsThisWeek) * 100)
      : 0;
  const goalScore = goalCompletion * 0.3;
  const revisionScore = Math.min(100, revisionsThisWeek * 20) * 0.2;
  const studyScore =
    dailyGoalMinutes > 0
      ? Math.min(100, (actualMinutesToday / dailyGoalMinutes) * 100) * 0.2
      : 0;

  return Math.round(consistency + goalScore + revisionScore + studyScore);
}

// ─── Burnout Detection ──────────────────────────────────────

export function detectBurnout({
  avgDailyMinutesLastWeek,
  longestSessionMinutes,
  daysWithoutBreak,
}: {
  avgDailyMinutesLastWeek: number;
  longestSessionMinutes: number;
  daysWithoutBreak: number;
}) {
  const reasons: string[] = [];
  let severity: 'none' | 'low' | 'medium' | 'high' = 'none';

  if (avgDailyMinutesLastWeek > 480) {
    // 8+ hours
    reasons.push('Studying more than 8 hours daily on average');
    severity = 'high';
  } else if (avgDailyMinutesLastWeek > 360) {
    reasons.push('High daily study hours (6+)');
    severity = severity === 'none' ? 'medium' : severity;
  }

  if (longestSessionMinutes > 180) {
    reasons.push('Long continuous study sessions (3+ hours)');
    severity = severity === 'none' ? 'low' : severity;
  }

  if (daysWithoutBreak > 14) {
    reasons.push('No rest day in the past 2 weeks');
    severity = 'high';
  } else if (daysWithoutBreak > 7) {
    reasons.push('No rest day in the past week');
    severity = severity === 'none' || severity === 'low' ? 'medium' : severity;
  }

  const suggestions =
    severity === 'none'
      ? []
      : severity === 'low'
      ? [
          'Take a 10-minute break every 50 minutes',
          'Include a short walk or stretch between sessions',
        ]
      : severity === 'medium'
      ? [
          'Schedule a half-day rest tomorrow',
          'Limit sessions to 90 minutes with 20-minute breaks',
          'Engage in a non-study activity for 1 hour daily',
        ]
      : [
          '🚨 Take a full rest day today',
          'Reduce study hours to 4 hours max for the next 3 days',
          'Practice deep breathing or meditation',
          'Get 8+ hours of sleep tonight',
          'Talk to a friend or family member',
        ];

  return {
    detected: severity !== 'none',
    severity,
    reasons,
    suggestions,
  };
}

// ─── Spaced Repetition ──────────────────────────────────────

export function getNextRevisionDate(
  completedDate: Date,
  revisionLevel: 1 | 2 | 3 | 4
): Date {
  const intervals = {
    1: 1,  // Revision 1: next day
    2: 3,  // Revision 2: 3 days later
    3: 7,  // Revision 3: 1 week later
    4: 14, // Final: 2 weeks later
  };
  const next = new Date(completedDate);
  next.setDate(next.getDate() + intervals[revisionLevel]);
  return next;
}

// ─── Smart Study Calculator ──────────────────────────────────

export function calculateStudyPlan({
  totalChapters,
  completedChapters,
  examDate,
  dailyStudyHours,
}: {
  totalChapters: number;
  completedChapters: number;
  examDate: Date;
  dailyStudyHours: number;
}) {
  const remainingChapters = totalChapters - completedChapters;
  const daysLeft = Math.max(1, differenceInDays(examDate, new Date()));
  const revisionDays = Math.max(1, Math.floor(daysLeft * 0.25));
  const studyDays = daysLeft - revisionDays;

  const chaptersPerDay = studyDays > 0 ? remainingChapters / studyDays : remainingChapters;
  const hoursPerChapter =
    chaptersPerDay > 0 ? dailyStudyHours / chaptersPerDay : dailyStudyHours;

  const completionDate = new Date();
  completionDate.setDate(completionDate.getDate() + studyDays);

  return {
    daysLeft,
    remainingChapters,
    studyDays,
    revisionDays,
    chaptersPerDay: Math.round(chaptersPerDay * 10) / 10,
    hoursPerChapter: Math.round(hoursPerChapter * 10) / 10,
    completionDate,
    isOnTrack: chaptersPerDay <= 5, // arbitrary threshold
  };
}

// ─── AI Study Planner Algorithm ─────────────────────────────

export function generateStudySchedule({
  subjects,
  examDate,
  dailyHours,
}: {
  subjects: Array<{
    name: string;
    chapters: Array<{ name: string; status: string; difficulty: string }>;
  }>;
  examDate: Date;
  dailyHours: number;
}) {
  const daysLeft = Math.max(1, differenceInDays(examDate, new Date()));
  const pendingChapters = subjects.flatMap((s) =>
    s.chapters
      .filter((c) => c.status !== 'completed')
      .map((c) => ({ ...c, subjectName: s.name }))
  );

  // Sort by difficulty (hard first) then subject
  const sorted = pendingChapters.sort((a, b) => {
    const diffOrder = { hard: 0, medium: 1, easy: 2 };
    return (
      (diffOrder[a.difficulty as keyof typeof diffOrder] ?? 1) -
      (diffOrder[b.difficulty as keyof typeof diffOrder] ?? 1)
    );
  });

  const schedule: Array<{ day: number; date: string; chapters: typeof sorted }> = [];
  const chunkSize = Math.ceil(sorted.length / daysLeft);

  for (let day = 0; day < Math.min(daysLeft, 30); day++) {
    const date = new Date();
    date.setDate(date.getDate() + day);
    schedule.push({
      day: day + 1,
      date: date.toISOString().split('T')[0],
      chapters: sorted.slice(day * chunkSize, (day + 1) * chunkSize),
    });
  }

  return { schedule, dailyHours, daysLeft, totalChapters: sorted.length };
}

// ─── Color Helpers ──────────────────────────────────────────

export const SUBJECT_COLORS = [
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#a855f7', // purple
  '#ec4899', // pink
  '#f43f5e', // rose
  '#ef4444', // red
  '#f97316', // orange
  '#f59e0b', // amber
  '#10b981', // emerald
  '#14b8a6', // teal
  '#3b82f6', // blue
  '#06b6d4', // cyan
];

export function getRandomSubjectColor(): string {
  return SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)];
}

// ─── Number Helpers ─────────────────────────────────────────

export function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value));
}

// ─── Invite Code Generator ──────────────────────────────────

export function generateInviteCode(length = 6): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join('');
}
