'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { UserProfile, Subject, Chapter, StudyLog, Exam, Goal, Revision } from '@/types';
import { getLevelFromXp, getXpProgress, XP_REWARDS } from '@/constants/gamification';
import { getTodayISO, getWeekRange, getMonthRange } from '@/lib/utils';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

// ─── Subjects ───────────────────────────────────────────────

export function useSubjects() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchSubjects = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setSubjects(data.map((s) => ({
        id: s.id,
        userId: s.user_id,
        name: s.name,
        totalChapters: s.total_chapters,
        completedChapters: s.completed_chapters,
        difficulty: s.difficulty,
        color: s.color,
        icon: s.icon,
        createdAt: s.created_at,
        updatedAt: s.updated_at,
      })));
    }
    setLoading(false);
  }, [user, supabase]);

  useEffect(() => {
    fetchSubjects();

    // Realtime subscription
    if (!user) return;
    const channel = supabase
      .channel('subjects-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'subjects',
        filter: `user_id=eq.${user.id}`,
      }, () => fetchSubjects())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, fetchSubjects, supabase]);

  const addSubject = async (data: Omit<Subject, 'id' | 'userId' | 'completedChapters' | 'createdAt' | 'updatedAt'>) => {
    if (!user) return;
    const { error } = await supabase.from('subjects').insert({
      user_id: user.id,
      name: data.name,
      total_chapters: data.totalChapters,
      difficulty: data.difficulty,
      color: data.color,
      icon: data.icon,
    });
    if (error) { toast.error('Failed to add subject'); return false; }
    toast.success('Subject added!');
    return true;
  };

  const updateSubject = async (id: string, data: Partial<Subject>) => {
    const { error } = await supabase.from('subjects').update({
      name: data.name,
      total_chapters: data.totalChapters,
      difficulty: data.difficulty,
      color: data.color,
      icon: data.icon,
    }).eq('id', id);
    if (error) { toast.error('Failed to update subject'); return false; }
    toast.success('Subject updated!');
    return true;
  };

  const deleteSubject = async (id: string) => {
    const { error } = await supabase.from('subjects').delete().eq('id', id);
    if (error) { toast.error('Failed to delete subject'); return false; }
    toast.success('Subject deleted');
    return true;
  };

  return { subjects, loading, addSubject, updateSubject, deleteSubject, refetch: fetchSubjects };
}

// ─── Chapters ───────────────────────────────────────────────

export function useChapters(subjectId?: string) {
  const { user } = useAuth();
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchChapters = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    let query = supabase
      .from('chapters')
      .select('*, subjects(name, color)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (subjectId) query = query.eq('subject_id', subjectId);

    const { data, error } = await query;
    if (!error && data) {
      setChapters(data.map((c) => ({
        id: c.id,
        subjectId: c.subject_id,
        subjectName: c.subjects?.name ?? '',
        userId: c.user_id,
        name: c.name,
        status: c.status,
        completionPercentage: c.completion_percentage,
        notes: c.notes,
        revisionCount: c.revision_count,
        lastRevised: c.last_revised,
        nextRevision: c.next_revision,
        difficulty: c.difficulty,
        estimatedHours: c.estimated_hours,
        actualHours: c.actual_hours,
        createdAt: c.created_at,
        updatedAt: c.updated_at,
      })));
    }
    setLoading(false);
  }, [user, supabase, subjectId]);

  useEffect(() => { fetchChapters(); }, [fetchChapters]);

  const addChapter = async (data: Omit<Chapter, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    if (!user) return false;
    const { error } = await supabase.from('chapters').insert({
      subject_id: data.subjectId,
      user_id: user.id,
      name: data.name,
      status: data.status,
      completion_percentage: data.completionPercentage,
      notes: data.notes,
      difficulty: data.difficulty,
      estimated_hours: data.estimatedHours,
    });
    if (error) { toast.error('Failed to add chapter'); return false; }
    toast.success('Chapter added!');
    return true;
  };

  const updateChapter = async (id: string, data: Partial<Chapter>) => {
    const updates: Record<string, unknown> = {};
    if (data.name !== undefined) updates.name = data.name;
    if (data.status !== undefined) updates.status = data.status;
    if (data.completionPercentage !== undefined) updates.completion_percentage = data.completionPercentage;
    if (data.notes !== undefined) updates.notes = data.notes;
    if (data.difficulty !== undefined) updates.difficulty = data.difficulty;
    if (data.estimatedHours !== undefined) updates.estimated_hours = data.estimatedHours;
    if (data.revisionCount !== undefined) updates.revision_count = data.revisionCount;
    if (data.lastRevised !== undefined) updates.last_revised = data.lastRevised;
    if (data.nextRevision !== undefined) updates.next_revision = data.nextRevision;

    const { error } = await supabase.from('chapters').update(updates).eq('id', id);
    if (error) { toast.error('Failed to update chapter'); return false; }
    return true;
  };

  const deleteChapter = async (id: string) => {
    const { error } = await supabase.from('chapters').delete().eq('id', id);
    if (error) { toast.error('Failed to delete chapter'); return false; }
    toast.success('Chapter deleted');
    return true;
  };

  return { chapters, loading, addChapter, updateChapter, deleteChapter, refetch: fetchChapters };
}

// ─── Study Logs ─────────────────────────────────────────────

export function useStudyLogs(dateRange?: { start: string; end: string }) {
  const { user } = useAuth();
  const [logs, setLogs] = useState<StudyLog[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const range = dateRange ?? getWeekRange();

  const fetchLogs = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('study_logs')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', range.start)
      .lte('date', range.end)
      .order('date', { ascending: false });

    if (!error && data) {
      setLogs(data.map((l) => ({
        id: l.id,
        userId: l.user_id,
        subjectId: l.subject_id,
        subjectName: l.subject_name,
        chapterId: l.chapter_id,
        chapterName: l.chapter_name,
        duration: l.duration,
        date: l.date,
        notes: l.notes,
        sessionType: l.session_type,
        productivityRating: l.productivity_rating,
        createdAt: l.created_at,
      })));
    }
    setLoading(false);
  }, [user, supabase, range.start, range.end]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const addLog = async (data: Omit<StudyLog, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return false;
    const { error } = await supabase.from('study_logs').insert({
      user_id: user.id,
      subject_id: data.subjectId,
      chapter_id: data.chapterId,
      subject_name: data.subjectName,
      chapter_name: data.chapterName,
      duration: data.duration,
      date: data.date,
      notes: data.notes,
      session_type: data.sessionType,
      productivity_rating: data.productivityRating,
    });
    if (error) { toast.error('Failed to log session'); return false; }
    toast.success(`Logged ${data.duration} minutes of study!`);
    return true;
  };

  const totalMinutes = logs.reduce((sum, l) => sum + l.duration, 0);

  return { logs, loading, addLog, totalMinutes, refetch: fetchLogs };
}

// ─── Dashboard Stats ─────────────────────────────────────────

export function useDashboardStats() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayMinutes: 0,
    weekMinutes: 0,
    monthMinutes: 0,
    chaptersCompleted: 0,
    chaptersRemaining: 0,
    streak: profile?.streak ?? 0,
    productivityScore: 0,
    upcomingExams: 0,
  });
  const supabase = createClient();

  useEffect(() => {
    if (!user) return;

    async function fetchStats() {
      setLoading(true);
      const today = getTodayISO();
      const week = getWeekRange();
      const month = getMonthRange();

      const [todayLogs, weekLogs, monthLogs, chapters, exams] = await Promise.all([
        supabase.from('study_logs').select('duration').eq('user_id', user!.id).eq('date', today),
        supabase.from('study_logs').select('duration').eq('user_id', user!.id).gte('date', week.start).lte('date', week.end),
        supabase.from('study_logs').select('duration').eq('user_id', user!.id).gte('date', month.start).lte('date', month.end),
        supabase.from('chapters').select('status').eq('user_id', user!.id),
        supabase.from('exams').select('id').eq('user_id', user!.id).gte('date', today),
      ]);

      const todayMin = todayLogs.data?.reduce((s, l) => s + l.duration, 0) ?? 0;
      const weekMin = weekLogs.data?.reduce((s, l) => s + l.duration, 0) ?? 0;
      const monthMin = monthLogs.data?.reduce((s, l) => s + l.duration, 0) ?? 0;
      const completed = chapters.data?.filter(c => c.status === 'completed').length ?? 0;
      const remaining = chapters.data?.filter(c => c.status !== 'completed').length ?? 0;

      const goalMinutes = (profile?.dailyStudyGoal ?? 4) * 60;
      const productivityScore = Math.min(100, Math.round(
        (todayMin / Math.max(1, goalMinutes)) * 40 +
        (profile?.streak ?? 0) / 7 * 30 +
        (completed / Math.max(1, completed + remaining)) * 30
      ));

      setStats({
        todayMinutes: todayMin,
        weekMinutes: weekMin,
        monthMinutes: monthMin,
        chaptersCompleted: completed,
        chaptersRemaining: remaining,
        streak: profile?.streak ?? 0,
        productivityScore,
        upcomingExams: exams.data?.length ?? 0,
      });
      setLoading(false);
    }

    fetchStats();
  }, [user, profile, supabase]);

  return { stats, loading };
}

// ─── Gamification / XP ──────────────────────────────────────

export function useGamification() {
  const { user, profile, refreshProfile } = useAuth();
  const supabase = createClient();

  const awardXp = useCallback(async (xpAmount: number, reason?: string) => {
    if (!user || !profile) return;

    const newXp = profile.xp + xpAmount;
    const newLevel = getLevelFromXp(newXp).level;

    await supabase.from('profiles').update({
      xp: newXp,
      level: newLevel,
    }).eq('id', user.id);

    if (reason) toast.success(`+${xpAmount} XP — ${reason}`, { icon: '⚡' });
    await refreshProfile();

    if (newLevel > profile.level) {
      toast.success(`🎉 Level Up! You're now Level ${newLevel}!`, { duration: 5000 });
    }
  }, [user, profile, supabase, refreshProfile]);

  const awardCoins = useCallback(async (coins: number) => {
    if (!user || !profile) return;
    await supabase.from('profiles').update({
      coins: profile.coins + coins,
    }).eq('id', user.id);
    await refreshProfile();
  }, [user, profile, supabase, refreshProfile]);

  const unlockAchievement = useCallback(async (achievementKey: string, xpReward: number, coinReward: number) => {
    if (!user) return;

    // Check if already unlocked
    const { data: existing } = await supabase
      .from('user_achievements')
      .select('id')
      .eq('user_id', user.id)
      .eq('achievement_key', achievementKey)
      .single();

    if (existing) return;

    await supabase.from('user_achievements').insert({
      user_id: user.id,
      achievement_key: achievementKey,
    });

    await awardXp(xpReward, `Achievement: ${achievementKey}`);
    await awardCoins(coinReward);

    toast.success(`🏆 Achievement Unlocked!`, { duration: 5000 });
  }, [user, supabase, awardXp, awardCoins]);

  const levelInfo = profile ? getLevelFromXp(profile.xp) : null;
  const xpProgress = profile ? getXpProgress(profile.xp) : 0;

  return {
    awardXp,
    awardCoins,
    unlockAchievement,
    levelInfo,
    xpProgress,
    xp: profile?.xp ?? 0,
    level: profile?.level ?? 1,
    coins: profile?.coins ?? 0,
    streak: profile?.streak ?? 0,
  };
}

// ─── Realtime Notifications ──────────────────────────────────

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Array<{
    id: string; type: string; title: string; body: string; read: boolean; createdAt: string;
  }>>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const supabase = createClient();

  useEffect(() => {
    if (!user) return;

    // Initial fetch
    supabase.from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (data) {
          setNotifications(data);
          setUnreadCount(data.filter((n) => !n.read).length);
        }
      });

    // Realtime subscription
    const channel = supabase
      .channel('notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${user.id}`,
      }, (payload) => {
        const n = payload.new as Record<string, unknown>;
        setNotifications((prev) => [{ id: n.id as string, type: n.type as string, title: n.title as string, body: n.body as string, read: n.read as boolean, createdAt: n.created_at as string }, ...prev]);
        setUnreadCount((c) => c + 1);
        toast(n.title as string, { description: n.body as string });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, supabase]);

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    if (!user) return;
    await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return { notifications, unreadCount, markRead, markAllRead };
}
