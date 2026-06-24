'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { useTheme } from 'next-themes';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Crown,
  CheckCircle2,
  AlertCircle,
  Trophy,
  Flame,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import type { Notification } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

// ─── Route label map ──────────────────────────────────────────

const ROUTE_LABELS: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/timer': 'Study Timer',
  '/study-log': 'Study Log',
  '/subjects': 'Subjects',
  '/chapters': 'Chapters',
  '/revision': 'Revision Tracker',
  '/exams': 'Exam Planner',
  '/ai-planner': 'AI Study Planner',
  '/ai-assistant': 'AI Assistant',
  '/calculator': 'Calculator',
  '/analytics': 'Analytics',
  '/goals': 'Goals',
  '/achievements': 'Achievements',
  '/leaderboard': 'Leaderboard',
  '/social': 'Social',
  '/study-groups': 'Study Groups',
  '/cbse': 'CBSE Mode',
  '/calendar': 'Calendar',
  '/exports': 'Exports',
  '/profile': 'My Profile',
  '/settings': 'Settings',
  '/admin': 'Admin Panel',
};

function getPageTitle(pathname: string): string {
  // Exact match
  if (ROUTE_LABELS[pathname]) return ROUTE_LABELS[pathname];
  // Prefix match
  const prefix = Object.keys(ROUTE_LABELS).find((k) => pathname.startsWith(k) && k !== '/');
  return prefix ? ROUTE_LABELS[prefix] : 'StudyTrack Pro';
}

// ─── Notification Icon ────────────────────────────────────────

function NotifIcon({ type }: { type: Notification['type'] }) {
  const map: Record<string, { Icon: React.ElementType; color: string }> = {
    revision_due: { Icon: Clock, color: 'text-blue-500' },
    exam_countdown: { Icon: AlertCircle, color: 'text-red-500' },
    goal_reminder: { Icon: CheckCircle2, color: 'text-emerald-500' },
    achievement_unlocked: { Icon: Trophy, color: 'text-amber-500' },
    friend_request: { Icon: User, color: 'text-violet-500' },
    battle_challenge: { Icon: Flame, color: 'text-orange-500' },
    streak_reminder: { Icon: Flame, color: 'text-orange-500' },
    burnout_warning: { Icon: AlertCircle, color: 'text-yellow-500' },
  };
  const { Icon, color } = map[type] ?? { Icon: Bell, color: 'text-muted-foreground' };
  return <Icon className={cn('h-4 w-4 flex-shrink-0', color)} />;
}

// ─── TopBar ───────────────────────────────────────────────────

interface TopBarProps {
  onMenuClick: () => void;
  onCommandPaletteOpen: () => void;
}

export function TopBar({ onMenuClick, onCommandPaletteOpen }: TopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => setMounted(true), []);

  // ── Keyboard shortcut: Cmd/Ctrl+K ─────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onCommandPaletteOpen();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onCommandPaletteOpen]);

  // ── Fetch notifications ───────────────────────────────────
  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20);
    if (data) {
      setNotifications(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data.map((n: any) => ({
          id: n.id,
          userId: n.user_id,
          type: n.type,
          title: n.title,
          body: n.body,
          data: n.data ?? {},
          read: n.read,
          createdAt: n.created_at,
        }))
      );
    }
  }, [user, supabase]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = async () => {
    if (!user || unreadCount === 0) return;
    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', user.id)
      .eq('read', false);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const pageTitle = getPageTitle(pathname);
  const initials = profile?.name
    ? profile.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.[0]?.toUpperCase() ?? 'U';

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/50 bg-background/90 px-4 backdrop-blur-sm">
      {/* Mobile hamburger */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden h-8 w-8 flex-shrink-0"
        onClick={onMenuClick}
      >
        <Menu className="h-4.5 w-4.5" />
        <span className="sr-only">Open menu</span>
      </Button>

      {/* Page title */}
      <div className="flex-1 min-w-0">
        <motion.h1
          key={pageTitle}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-base font-semibold text-foreground truncate"
        >
          {pageTitle}
        </motion.h1>
        <p className="hidden sm:block text-xs text-muted-foreground">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* Actions row */}
      <div className="flex items-center gap-1.5">
        {/* Search / Command palette */}
        <Button
          variant="outline"
          className="hidden sm:flex items-center gap-2 h-8 px-3 text-sm text-muted-foreground bg-muted/30 border-border/60 hover:bg-accent"
          onClick={onCommandPaletteOpen}
        >
          <Search className="h-3.5 w-3.5" />
          <span className="text-xs">Search...</span>
          <kbd className="ml-1 rounded border border-border/80 bg-background px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
            ⌘K
          </kbd>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="sm:hidden h-8 w-8"
          onClick={onCommandPaletteOpen}
        >
          <Search className="h-4 w-4" />
        </Button>

        {/* Dark mode toggle */}
        {mounted && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <AnimatePresence mode="wait">
              {theme === 'dark' ? (
                <motion.span
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Sun className="h-4 w-4" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Moon className="h-4 w-4" />
                </motion.span>
              )}
            </AnimatePresence>
            <span className="sr-only">Toggle theme</span>
          </Button>
        )}

        {/* Notifications */}
        <Popover open={notifOpen} onOpenChange={setNotifOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 relative">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="notification-dot"
                />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-80 p-0 shadow-glass border-border/60"
          >
            <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-brand-500" />
                <span className="text-sm font-semibold">Notifications</span>
                {unreadCount > 0 && (
                  <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                    {unreadCount}
                  </Badge>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs text-brand-500 hover:text-brand-600 font-medium transition-colors"
                >
                  Mark all read
                </button>
              )}
            </div>
            <ScrollArea className="max-h-80">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
                  <Bell className="h-8 w-8 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">All caught up!</p>
                </div>
              ) : (
                <div className="divide-y divide-border/40">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={cn(
                        'flex gap-3 px-4 py-3 transition-colors hover:bg-accent/50',
                        !notif.read && 'bg-brand-500/5'
                      )}
                    >
                      <div className="mt-0.5">
                        <NotifIcon type={notif.type} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-sm font-medium truncate', !notif.read && 'text-foreground')}>
                          {notif.title}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                          {notif.body}
                        </p>
                        <p className="text-[10px] text-muted-foreground/60 mt-1">
                          {format(new Date(notif.createdAt), 'MMM d, h:mm a')}
                        </p>
                      </div>
                      {!notif.read && (
                        <div className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-brand-500" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </PopoverContent>
        </Popover>

        {/* User avatar dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar className="h-7 w-7 border border-border/60">
                <AvatarImage src={profile?.photoUrl ?? undefined} alt={profile?.name ?? 'User'} />
                <AvatarFallback className="text-xs font-semibold bg-gradient-to-br from-brand-500 to-violet-500 text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold leading-none">{profile?.name ?? 'Student'}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {profile?.plan === 'premium' ? '✨ Premium' : 'Free Plan'}
                </p>
              </div>
              <ChevronDown className="hidden sm:block h-3 w-3 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 shadow-glass border-border/60">
            {/* Profile header */}
            <div className="px-3 py-2 border-b border-border/50">
              <p className="text-sm font-semibold truncate">{profile?.name ?? user?.email}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
            <DropdownMenuItem asChild>
              <Link href="/profile" className="flex items-center gap-2 cursor-pointer">
                <User className="h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings" className="flex items-center gap-2 cursor-pointer">
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            {profile?.plan === 'free' && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link
                    href="/upgrade"
                    className="flex items-center gap-2 cursor-pointer text-amber-600 dark:text-amber-400 font-medium"
                  >
                    <Crown className="h-4 w-4" />
                    Upgrade to Premium
                  </Link>
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={signOut}
              className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
