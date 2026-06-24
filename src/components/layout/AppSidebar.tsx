'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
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
  Shield,
  ChevronLeft,
  ChevronRight,
  Flame,
  Coins,
  Star,
  Zap,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// ─── Nav structure ────────────────────────────────────────────

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  adminOnly?: boolean;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'MAIN',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Study Timer', href: '/timer', icon: Timer },
      { label: 'Study Log', href: '/study-log', icon: BookOpen },
    ],
  },
  {
    title: 'ACADEMICS',
    items: [
      { label: 'Subjects', href: '/subjects', icon: Layers },
      { label: 'Chapters', href: '/chapters', icon: BookMarked },
      { label: 'Revision', href: '/revision', icon: RefreshCw },
      { label: 'Exam Planner', href: '/exams', icon: Calendar },
    ],
  },
  {
    title: 'AI TOOLS',
    items: [
      { label: 'AI Planner', href: '/ai-planner', icon: Brain, badge: 'AI' },
      { label: 'AI Assistant', href: '/ai-assistant', icon: MessageSquare, badge: 'AI' },
      { label: 'Calculator', href: '/calculator', icon: Calculator },
    ],
  },
  {
    title: 'ANALYTICS',
    items: [
      { label: 'Analytics', href: '/analytics', icon: BarChart3 },
      { label: 'Goals', href: '/goals', icon: Target },
      { label: 'Achievements', href: '/achievements', icon: Trophy },
    ],
  },
  {
    title: 'SOCIAL',
    items: [
      { label: 'Leaderboard', href: '/leaderboard', icon: Award },
      { label: 'Social', href: '/social', icon: Users },
      { label: 'Study Groups', href: '/study-groups', icon: Users2 },
    ],
  },
  {
    title: 'SPECIAL',
    items: [
      { label: 'CBSE Mode', href: '/cbse', icon: GraduationCap },
      { label: 'Calendar', href: '/calendar', icon: CalendarDays },
      { label: 'Exports', href: '/exports', icon: Download },
    ],
  },
  {
    title: 'SETTINGS',
    items: [
      { label: 'Profile', href: '/profile', icon: User },
      { label: 'Settings', href: '/settings', icon: Settings },
      { label: 'Admin Panel', href: '/admin', icon: Shield, adminOnly: true },
    ],
  },
];

// XP needed per level (simple formula)
function xpForNextLevel(level: number): number {
  return level * 500;
}

// ─── Sidebar inner content ─────────────────────────────────────

interface SidebarContentProps {
  collapsed: boolean;
  onCollapse?: () => void;
  onNavigate?: () => void;
}

function SidebarContent({ collapsed, onCollapse, onNavigate }: SidebarContentProps) {
  const pathname = usePathname();
  const { profile } = useAuth();

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  const xpProgress = profile
    ? Math.min((profile.xp % xpForNextLevel(profile.level)) / xpForNextLevel(profile.level), 1)
    : 0;

  return (
    <div className="flex h-full flex-col">
      {/* ── Logo ─────────────────────────────────────────────── */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-5 border-b border-border/50',
        collapsed ? 'justify-center px-2' : ''
      )}>
        <div className="relative flex-shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 shadow-brand-sm">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 opacity-20 blur-sm" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="min-w-0"
            >
              <p className="text-base font-bold gradient-text leading-none">StudyTrack</p>
              <p className="text-[10px] text-muted-foreground font-medium tracking-widest uppercase mt-0.5">Pro</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Navigation ───────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto py-3 no-scrollbar">
        <TooltipProvider delayDuration={0}>
          {NAV_SECTIONS.map((section) => {
            const visibleItems = section.items.filter(
              (item) => !item.adminOnly || profile?.role === 'admin'
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.title} className="mb-1">
                {/* Section header */}
                <AnimatePresence>
                  {!collapsed && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="px-4 py-1.5 text-[10px] font-semibold tracking-widest text-muted-foreground/60 uppercase"
                    >
                      {section.title}
                    </motion.p>
                  )}
                </AnimatePresence>
                {collapsed && <div className="mx-auto my-1 h-px w-6 bg-border/60" />}

                {/* Items */}
                <div className={cn('space-y-0.5', collapsed ? 'px-2' : 'px-2')}>
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    const itemContent = (
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        className={cn(
                          'sidebar-item group relative w-full',
                          collapsed ? 'justify-center px-0 py-2.5' : '',
                          active && 'active'
                        )}
                      >
                        {/* Active gradient background */}
                        {active && (
                          <motion.div
                            layoutId="sidebar-active-bg"
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-500/15 to-violet-500/10"
                            transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                          />
                        )}

                        {/* Active left bar */}
                        {active && !collapsed && (
                          <motion.div
                            layoutId="sidebar-active-bar"
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-gradient-to-b from-brand-500 to-violet-500"
                          />
                        )}

                        <Icon
                          className={cn(
                            'h-4 w-4 flex-shrink-0 transition-colors',
                            active
                              ? 'text-brand-500'
                              : 'text-muted-foreground group-hover:text-foreground'
                          )}
                        />

                        <AnimatePresence>
                          {!collapsed && (
                            <motion.span
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className={cn(
                                'flex-1 truncate text-sm font-medium transition-colors',
                                active ? 'text-brand-500' : ''
                              )}
                            >
                              {item.label}
                            </motion.span>
                          )}
                        </AnimatePresence>

                        {!collapsed && item.badge && (
                          <span className="rounded-md bg-gradient-to-r from-brand-500 to-violet-500 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );

                    if (collapsed) {
                      return (
                        <Tooltip key={item.href}>
                          <TooltipTrigger asChild>{itemContent}</TooltipTrigger>
                          <TooltipContent side="right" className="font-medium">
                            {item.label}
                          </TooltipContent>
                        </Tooltip>
                      );
                    }

                    return <div key={item.href}>{itemContent}</div>;
                  })}
                </div>
              </div>
            );
          })}
        </TooltipProvider>
      </div>

      {/* ── User Stats Footer ─────────────────────────────────── */}
      <div className="border-t border-border/50 p-3">
        {profile ? (
          collapsed ? (
            // Collapsed: just flame + level badge stacked
            <div className="flex flex-col items-center gap-2">
              <TooltipProvider delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="streak-badge cursor-default">
                      <Flame className="h-3 w-3" />
                      <span>{profile.streak}</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right">{profile.streak} day streak</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="level-badge cursor-default">
                      <Star className="h-3 w-3" />
                      <span>{profile.level}</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right">Level {profile.level}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              {/* Streak + Coins row */}
              <div className="flex items-center justify-between">
                <div className="streak-badge">
                  <Flame className="h-3 w-3" />
                  <span>{profile.streak} day streak</span>
                </div>
                <div className="coin-display">
                  <Coins className="h-3 w-3" />
                  <span>{profile.coins.toLocaleString()}</span>
                </div>
              </div>

              {/* XP Progress bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="level-badge">
                      <Star className="h-3 w-3" />
                      <span>Lv {profile.level}</span>
                    </div>
                    <span className="text-xs text-muted-foreground font-medium">
                      {(profile.xp % xpForNextLevel(profile.level)).toLocaleString()} /{' '}
                      {xpForNextLevel(profile.level).toLocaleString()} XP
                    </span>
                  </div>
                </div>
                <div className="progress-bar">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${xpProgress * 100}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                  />
                </div>
              </div>
            </motion.div>
          )
        ) : (
          // Skeleton when no profile
          <div className={cn('space-y-2', collapsed ? 'flex flex-col items-center' : '')}>
            <div className="h-5 w-24 rounded-full bg-muted animate-pulse" />
            <div className="h-2 w-full rounded-full bg-muted animate-pulse" />
          </div>
        )}

        {/* Collapse toggle (desktop only) */}
        {onCollapse && (
          <button
            onClick={onCollapse}
            className={cn(
              'mt-3 flex h-7 w-full items-center justify-center rounded-lg border border-border/60 bg-muted/30 text-muted-foreground transition-all hover:bg-accent hover:text-foreground',
              collapsed ? '' : 'gap-1.5 text-xs font-medium'
            )}
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <>
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Collapse</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── AppSidebar (desktop + mobile sheet) ──────────────────────

interface AppSidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function AppSidebar({ mobileOpen, onMobileClose }: AppSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  // Persist collapse state
  useEffect(() => {
    const stored = localStorage.getItem('sidebar-collapsed');
    if (stored === 'true') setCollapsed(true);
  }, []);

  const handleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebar-collapsed', String(next));
      return next;
    });
  };

  return (
    <>
      {/* ── Desktop sidebar ────────────────────────────────── */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 64 : 240 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="relative hidden lg:flex flex-col flex-shrink-0 h-screen border-r border-border/50 bg-background/95 backdrop-blur-sm overflow-hidden"
      >
        <SidebarContent
          collapsed={collapsed}
          onCollapse={handleCollapse}
        />
      </motion.aside>

      {/* ── Mobile Sheet ────────────────────────────────────── */}
      <Sheet open={mobileOpen} onOpenChange={onMobileClose}>
        <SheetContent
          side="left"
          className="w-60 p-0 border-r border-border/50 bg-background [&>button]:hidden"
        >
          {/* Close btn */}
          <button
            onClick={onMobileClose}
            className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <SidebarContent
            collapsed={false}
            onNavigate={onMobileClose}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
