'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import {
  Bell, BellOff, RefreshCw, Calendar, Trophy, Flame,
  AlertTriangle, CheckCheck, Trash2, Target, Users, Swords,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Notification, NotificationType } from '@/types';
import { cn } from '@/lib/utils';

// ─── Notification metadata ───────────────────────────────────

const notificationMeta: Record<
  NotificationType,
  { icon: React.ReactNode; color: string; bg: string; label: string }
> = {
  revision_due: {
    icon: <RefreshCw className="h-4 w-4" />,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-100 dark:bg-blue-900/30',
    label: 'Revision Due',
  },
  exam_countdown: {
    icon: <Calendar className="h-4 w-4" />,
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-100 dark:bg-red-900/30',
    label: 'Exam Countdown',
  },
  achievement_unlocked: {
    icon: <Trophy className="h-4 w-4" />,
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-100 dark:bg-amber-900/30',
    label: 'Achievement',
  },
  friend_request: {
    icon: <Users className="h-4 w-4" />,
    color: 'text-indigo-600 dark:text-indigo-400',
    bg: 'bg-indigo-100 dark:bg-indigo-900/30',
    label: 'Friend Request',
  },
  battle_challenge: {
    icon: <Swords className="h-4 w-4" />,
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-100 dark:bg-purple-900/30',
    label: 'Battle',
  },
  streak_reminder: {
    icon: <Flame className="h-4 w-4" />,
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-100 dark:bg-orange-900/30',
    label: 'Streak',
  },
  burnout_warning: {
    icon: <AlertTriangle className="h-4 w-4" />,
    color: 'text-yellow-600 dark:text-yellow-400',
    bg: 'bg-yellow-100 dark:bg-yellow-900/30',
    label: 'Burnout Warning',
  },
  goal_reminder: {
    icon: <Target className="h-4 w-4" />,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-100 dark:bg-emerald-900/30',
    label: 'Goal Reminder',
  },
};

// ─── Group notifications by date ─────────────────────────────

function groupByDate(notifications: Notification[]): Record<string, Notification[]> {
  return notifications.reduce<Record<string, Notification[]>>((acc, n) => {
    const date = parseISO(n.createdAt);
    let key: string;
    if (isToday(date)) key = 'Today';
    else if (isYesterday(date)) key = 'Yesterday';
    else key = format(date, 'MMMM d, yyyy');

    if (!acc[key]) acc[key] = [];
    acc[key].push(n);
    return acc;
  }, {});
}

// ─── Mock data for UI demonstration ──────────────────────────

function generateMockNotifications(): Notification[] {
  const now = new Date();
  return [
    {
      id: '1',
      userId: 'user1',
      type: 'revision_due',
      title: 'Revision Due: Thermodynamics',
      body: 'Your R2 revision for Thermodynamics (Physics) is due today. Keep your streak alive!',
      data: {},
      read: false,
      createdAt: new Date(now.getTime() - 30 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      userId: 'user1',
      type: 'achievement_unlocked',
      title: 'Achievement Unlocked: Study Warrior! 🏆',
      body: 'You studied for 7 consecutive days. You earned 500 XP and 100 coins!',
      data: {},
      read: false,
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '3',
      userId: 'user1',
      type: 'exam_countdown',
      title: 'Chemistry Board Exam in 5 Days',
      body: 'Only 5 days left for your Chemistry board exam. Make sure to complete your revisions!',
      data: {},
      read: false,
      createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '4',
      userId: 'user1',
      type: 'streak_reminder',
      title: 'Don\'t break your streak! 🔥',
      body: 'You have a 12-day study streak. Study for at least 30 minutes today to keep it going.',
      data: {},
      read: true,
      createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '5',
      userId: 'user1',
      type: 'burnout_warning',
      title: 'Burnout Warning Detected ⚠️',
      body: 'You\'ve been studying 8+ hours daily for 5 days. Consider taking a short break today.',
      data: {},
      read: true,
      createdAt: new Date(now.getTime() - 26 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '6',
      userId: 'user1',
      type: 'goal_reminder',
      title: 'Daily Goal: 2 hours remaining',
      body: 'You\'ve studied 1 hour today. 2 more hours to meet your daily goal.',
      data: {},
      read: true,
      createdAt: new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

// ─── NotificationItem ─────────────────────────────────────────

function NotificationItem({
  notification,
  onMarkRead,
  onDelete,
}: {
  notification: Notification;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const meta = notificationMeta[notification.type];
  const date = parseISO(notification.createdAt);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        'group relative flex gap-4 rounded-xl p-4 transition-all duration-200 hover:shadow-sm',
        notification.read
          ? 'glass opacity-70'
          : 'glass border-l-4 border-l-primary shadow-sm'
      )}
    >
      {/* Unread dot */}
      {!notification.read && (
        <span className="absolute top-4 right-4 h-2 w-2 rounded-full bg-primary" />
      )}

      {/* Icon */}
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
          meta.bg,
          meta.color
        )}
      >
        {meta.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className={cn('text-sm font-semibold truncate', !notification.read && 'text-foreground')}>
              {notification.title}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
              {notification.body}
            </p>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <span className={cn('text-xs font-medium rounded-full px-2 py-0.5', meta.bg, meta.color)}>
            {meta.label}
          </span>
          <span className="text-xs text-muted-foreground">
            {format(date, 'h:mm a')}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {!notification.read && (
          <button
            onClick={() => onMarkRead(notification.id)}
            title="Mark as read"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
          >
            <CheckCheck className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          onClick={() => onDelete(notification.id)}
          title="Delete"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30 transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const supabase = createClient();

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (data && data.length > 0) {
        setNotifications(
          data.map((n) => ({
            id: n.id,
            userId: n.user_id,
            type: n.type as NotificationType,
            title: n.title,
            body: n.body,
            data: n.data ?? {},
            read: n.read,
            createdAt: n.created_at,
          }))
        );
      } else {
        // Use mock data for demo
        setNotifications(generateMockNotifications());
      }
    } catch {
      setNotifications(generateMockNotifications());
    } finally {
      setLoading(false);
    }
  }, [user, supabase]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id);
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (user) {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', user.id)
        .eq('read', false);
    }
  };

  const handleDelete = async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    await supabase.from('notifications').delete().eq('id', id);
  };

  const filtered = filter === 'unread'
    ? notifications.filter((n) => !n.read)
    : notifications;

  const grouped = groupByDate(filtered);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
                <Bell className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">Notifications</h1>
                {unreadCount > 0 && (
                  <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>
          </div>

          {/* Filter tabs */}
          <div className="mt-3 flex gap-1">
            {(['all', 'unread'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors capitalize',
                  filter === f
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                {f}
                {f === 'unread' && unreadCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-primary/20 px-1.5 py-0.5 text-[10px] font-semibold">
                    {unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-6 sm:px-6">
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="glass rounded-xl p-4 flex gap-4 animate-pulse">
                <div className="h-10 w-10 rounded-xl bg-muted shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 rounded bg-muted" />
                  <div className="h-3 w-full rounded bg-muted" />
                  <div className="h-3 w-24 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
              <BellOff className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              {filter === 'unread' ? 'All caught up!' : 'No notifications yet'}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter === 'unread'
                ? 'You have no unread notifications.'
                : 'Notifications about revisions, exams, and achievements will appear here.'}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([dateLabel, items]) => (
              <div key={dateLabel}>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {dateLabel}
                </h2>
                <div className="space-y-2">
                  <AnimatePresence mode="popLayout">
                    {items.map((notification) => (
                      <NotificationItem
                        key={notification.id}
                        notification={notification}
                        onMarkRead={handleMarkRead}
                        onDelete={handleDelete}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
