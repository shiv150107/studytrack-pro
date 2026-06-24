import React from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { format, differenceInDays, parseISO, startOfDay, startOfWeek, startOfMonth } from 'date-fns';
import type { StudyLog, Revision, Goal, Exam } from '@/types';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

// ─── Server-side data fetching ────────────────────────────────

async function getDashboardData() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const now = new Date();
  const todayStart = startOfDay(now).toISOString();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 }).toISOString();
  const monthStart = startOfMonth(now).toISOString();

  // Parallel fetches
  const [
    profileResult,
    todayLogsResult,
    weekLogsResult,
    monthLogsResult,
    recentSessionsResult,
    upcomingRevisionsResult,
    upcomingExamsResult,
    goalsResult,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    // Today's study logs
    supabase
      .from('study_logs')
      .select('duration')
      .eq('user_id', user.id)
      .gte('created_at', todayStart),
    // Week logs
    supabase
      .from('study_logs')
      .select('duration')
      .eq('user_id', user.id)
      .gte('created_at', weekStart),
    // Month logs
    supabase
      .from('study_logs')
      .select('duration')
      .eq('user_id', user.id)
      .gte('created_at', monthStart),
    // Recent 5 sessions
    supabase
      .from('study_logs')
      .select('id, subject_name, chapter_name, duration, date, session_type, productivity_rating')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5),
    // Upcoming revisions (next 5 due)
    supabase
      .from('revisions')
      .select('id, chapter_name, subject_name, level, scheduled_date')
      .eq('user_id', user.id)
      .eq('completed', false)
      .gte('scheduled_date', format(now, 'yyyy-MM-dd'))
      .order('scheduled_date', { ascending: true })
      .limit(5),
    // Upcoming exams (next 30 days)
    supabase
      .from('exams')
      .select('id, name, date, subjects')
      .eq('user_id', user.id)
      .gte('date', format(now, 'yyyy-MM-dd'))
      .order('date', { ascending: true })
      .limit(5),
    // Today's goals
    supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .eq('type', 'daily')
      .eq('completed', false)
      .limit(4),
  ]);

  // ── Chapters stats ──────────────────────────────────────────
  const { count: completedChapters } = await supabase
    .from('chapters')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('status', 'completed');

  const { count: totalChapters } = await supabase
    .from('chapters')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id);

  const remainingChapters = (totalChapters ?? 0) - (completedChapters ?? 0);

  // ── Compute hours ───────────────────────────────────────────
  const sumMinutes = (rows: { duration: number }[] | null) =>
    (rows ?? []).reduce((acc, r) => acc + (r.duration ?? 0), 0);

  const todayMinutes = sumMinutes(todayLogsResult.data);
  const weekMinutes = sumMinutes(weekLogsResult.data);
  const monthMinutes = sumMinutes(monthLogsResult.data);

  // ── Productivity score (simple heuristic) ──────────────────
  const profile = profileResult.data;
  const dailyGoalMinutes = (profile?.daily_study_goal ?? 4) * 60;
  const todayCompletion = Math.min(todayMinutes / dailyGoalMinutes, 1);
  const productivityScore = Math.round(
    todayCompletion * 40 +
      Math.min(weekMinutes / (dailyGoalMinutes * 7), 1) * 30 +
      Math.min((completedChapters ?? 0) / Math.max(totalChapters ?? 1, 1), 1) * 30
  );

  // ── Burnout detection (simple heuristic) ───────────────────
  const avgDailyMinutesThisWeek = weekMinutes / 7;
  const burnoutDetected =
    avgDailyMinutesThisWeek > 360 || // > 6h/day avg
    (profile?.streak ?? 0) > 30; // extreme streak

  return {
    profile,
    stats: {
      todayHours: +(todayMinutes / 60).toFixed(1),
      weekHours: +(weekMinutes / 60).toFixed(1),
      monthHours: +(monthMinutes / 60).toFixed(1),
      completedChapters: completedChapters ?? 0,
      remainingChapters,
      streak: profile?.streak ?? 0,
      productivityScore,
      upcomingExamsCount: upcomingExamsResult.data?.length ?? 0,
    },
    recentSessions: recentSessionsResult.data ?? [],
    upcomingRevisions: upcomingRevisionsResult.data ?? [],
    upcomingExams: upcomingExamsResult.data ?? [],
    goals: goalsResult.data ?? [],
    burnoutDetected,
    userName: profile?.name ?? user.email?.split('@')[0] ?? 'Student',
  };
}

// ─── Page ─────────────────────────────────────────────────────

export default async function DashboardPage() {
  const data = await getDashboardData();

  return <DashboardClient {...data} />;
}
