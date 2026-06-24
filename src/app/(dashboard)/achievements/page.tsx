'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Lock, Zap, Coins, Filter, Sparkles, Crown } from 'lucide-react';
import { ACHIEVEMENTS, XP_LEVELS, getLevelFromXp, getXpProgress } from '@/constants/gamification';
import type { Achievement } from '@/types';
import { formatDate } from '@/lib/utils';

// ── Mock user data (replace with real Supabase data) ──────────
const MOCK_USER = {
  xp: 2850,
  coins: 340,
  unlockedAchievements: [
    { key: 'first_session', unlockedAt: '2026-06-01T09:00:00Z' },
    { key: 'first_subject', unlockedAt: '2026-06-01T09:05:00Z' },
    { key: 'first_chapter', unlockedAt: '2026-06-02T11:00:00Z' },
    { key: 'streak_3', unlockedAt: '2026-06-04T08:00:00Z' },
    { key: 'streak_7', unlockedAt: '2026-06-08T08:00:00Z' },
    { key: 'hours_10', unlockedAt: '2026-06-05T20:00:00Z' },
    { key: 'hours_50', unlockedAt: '2026-06-15T18:00:00Z' },
    { key: 'chapters_10', unlockedAt: '2026-06-10T14:00:00Z' },
    { key: 'revision_10', unlockedAt: '2026-06-12T16:00:00Z' },
    { key: 'first_friend', unlockedAt: '2026-06-03T12:00:00Z' },
    { key: 'night_owl', unlockedAt: '2026-06-18T22:30:00Z' },
    { key: 'goal_daily_7', unlockedAt: '2026-06-20T08:00:00Z' },
  ],
  recentlyUnlocked: ['goal_daily_7', 'night_owl'],
};

// ── Rarity config ─────────────────────────────────────────────
const RARITY_CONFIG = {
  common: {
    label: 'Common',
    color: 'text-slate-500',
    border: 'border-slate-300/40 dark:border-slate-600/40',
    bg: 'bg-slate-50 dark:bg-slate-900/30',
    glow: '',
    badge: 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300',
  },
  rare: {
    label: 'Rare',
    color: 'text-blue-500',
    border: 'border-blue-400/50',
    bg: 'bg-blue-50/50 dark:bg-blue-950/30',
    glow: 'shadow-[0_0_20px_rgba(59,130,246,0.3)]',
    badge: 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300',
  },
  epic: {
    label: 'Epic',
    color: 'text-violet-500',
    border: 'border-violet-400/60',
    bg: 'bg-violet-50/50 dark:bg-violet-950/30',
    glow: 'shadow-[0_0_25px_rgba(139,92,246,0.4)]',
    badge: 'bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300',
  },
  legendary: {
    label: 'Legendary',
    color: 'text-amber-500',
    border: 'border-amber-400/70',
    bg: 'bg-amber-50/50 dark:bg-amber-950/30',
    glow: 'shadow-[0_0_30px_rgba(245,158,11,0.5)]',
    badge: 'bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400',
  },
} as const;

type RarityFilter = 'all' | 'common' | 'rare' | 'epic' | 'legendary';

// ── Achievement Card ───────────────────────────────────────────
function AchievementCard({
  achievement,
  unlocked,
  unlockedAt,
  isNew,
  index,
}: {
  achievement: Achievement;
  unlocked: boolean;
  unlockedAt?: string;
  isNew: boolean;
  index: number;
}) {
  const cfg = RARITY_CONFIG[achievement.rarity];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay: index * 0.04, ease: 'easeOut' }}
      whileHover={unlocked ? { scale: 1.03, y: -2 } : {}}
      className={`relative rounded-2xl border p-4 flex flex-col items-center gap-2 text-center transition-all duration-300 ${
        unlocked
          ? `${cfg.bg} ${cfg.border} ${cfg.glow} cursor-pointer`
          : 'bg-muted/20 border-border opacity-50 grayscale'
      }`}
    >
      {/* New badge */}
      {isNew && unlocked && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          className="absolute -top-2 -right-2 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg z-10"
        >
          NEW!
        </motion.div>
      )}

      {/* Legendary shimmer */}
      {unlocked && achievement.rarity === 'legendary' && (
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.1) 0%, rgba(251,191,36,0.15) 50%, rgba(245,158,11,0.1) 100%)',
          }}
        />
      )}

      {/* Icon */}
      <motion.div
        className="relative text-4xl"
        animate={unlocked && isNew ? { scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] } : {}}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        {achievement.icon}
        {!unlocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 rounded-full">
            <Lock className="w-4 h-4 text-muted-foreground" />
          </div>
        )}
      </motion.div>

      {/* Title */}
      <div>
        <p className={`text-sm font-bold ${unlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
          {achievement.title}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{achievement.description}</p>
      </div>

      {/* Rarity badge */}
      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}>
        {cfg.label}
      </span>

      {/* Rewards */}
      <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground">
        <span className="flex items-center gap-0.5">
          <Zap className="w-3 h-3 text-amber-400" />
          {achievement.xpReward} XP
        </span>
        <span className="flex items-center gap-0.5">
          <span className="text-yellow-500">🪙</span>
          {achievement.coinReward}
        </span>
      </div>

      {/* Unlock date */}
      {unlocked && unlockedAt && (
        <p className="text-[10px] text-muted-foreground/60">
          Unlocked {formatDate(unlockedAt, 'MMM d, yyyy')}
        </p>
      )}

      {/* Lock hint for locked */}
      {!unlocked && (
        <p className="text-[10px] text-muted-foreground/50 italic">
          Keep studying to unlock!
        </p>
      )}
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function AchievementsPage() {
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('all');
  const [showOnlyUnlocked, setShowOnlyUnlocked] = useState(false);

  const level = getLevelFromXp(MOCK_USER.xp);
  const xpProgress = getXpProgress(MOCK_USER.xp);
  const nextLevel = XP_LEVELS.find((l) => l.level === level.level + 1);

  const unlockedMap = useMemo(() => {
    const map = new Map<string, string>();
    MOCK_USER.unlockedAchievements.forEach((a) => map.set(a.key, a.unlockedAt));
    return map;
  }, []);

  const filtered = useMemo(() => {
    return ACHIEVEMENTS.filter((a) => {
      if (rarityFilter !== 'all' && a.rarity !== rarityFilter) return false;
      if (showOnlyUnlocked && !unlockedMap.has(a.key)) return false;
      return true;
    });
  }, [rarityFilter, showOnlyUnlocked, unlockedMap]);

  const recentlyUnlocked = ACHIEVEMENTS.filter((a) => MOCK_USER.recentlyUnlocked.includes(a.key));
  const unlockedCount = MOCK_USER.unlockedAchievements.length;
  const totalCount = ACHIEVEMENTS.length;

  return (
    <div className="min-h-screen bg-background">
      {/* ── Header Hero ── */}
      <div className="relative overflow-hidden border-b border-border bg-gradient-to-br from-indigo-500/10 via-violet-500/5 to-transparent pb-8 pt-8">
        <div className="absolute inset-0 bg-dots opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          {/* Title row */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
          >
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
                <Trophy className="w-8 h-8 text-amber-500" />
                <span className="gradient-text">Achievements</span>
              </h1>
              <p className="text-muted-foreground mt-1">
                {unlockedCount} of {totalCount} achievements unlocked
              </p>
            </div>

            {/* Stats row */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Level badge */}
              <div className="glass rounded-2xl px-4 py-2.5 flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Level</p>
                  <p className="text-lg font-extrabold gradient-text leading-none">
                    {level.level} · {level.title}
                  </p>
                </div>
              </div>

              {/* XP */}
              <div className="glass rounded-2xl px-4 py-2.5 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-400" />
                <div>
                  <p className="text-xs text-muted-foreground">Total XP</p>
                  <p className="text-lg font-extrabold text-yellow-500 leading-none">
                    {MOCK_USER.xp.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Coins */}
              <div className="glass rounded-2xl px-4 py-2.5 flex items-center gap-2">
                <span className="text-xl">🪙</span>
                <div>
                  <p className="text-xs text-muted-foreground">Coins</p>
                  <p className="text-lg font-extrabold text-amber-500 leading-none">
                    {MOCK_USER.coins.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* XP Progress bar */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass rounded-2xl p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-muted-foreground">
                Progress to Level {level.level + 1}
                {nextLevel ? ` · ${nextLevel.title}` : ' (Max Level!)'}
              </span>
              <span className="text-sm font-bold gradient-text">{xpProgress}%</span>
            </div>
            <div className="progress-bar">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 shadow-sm"
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress}%` }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
              />
            </div>
            <div className="flex justify-between mt-1.5 text-xs text-muted-foreground">
              <span>{level.minXp.toLocaleString()} XP</span>
              {nextLevel && <span>{nextLevel.minXp.toLocaleString()} XP</span>}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* ── Recently Unlocked ── */}
        {recentlyUnlocked.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-violet-500" />
              <h2 className="text-lg font-bold">Recently Unlocked</h2>
            </div>
            <div className="flex gap-4 flex-wrap">
              {recentlyUnlocked.map((a, i) => (
                <motion.div
                  key={a.key}
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20, delay: i * 0.15 }}
                  className={`relative flex items-center gap-4 rounded-2xl p-4 border ${RARITY_CONFIG[a.rarity].bg} ${RARITY_CONFIG[a.rarity].border} ${RARITY_CONFIG[a.rarity].glow} min-w-[260px]`}
                >
                  <motion.div
                    className="text-5xl"
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 0.8, delay: 0.3 + i * 0.15 }}
                  >
                    {a.icon}
                  </motion.div>
                  <div>
                    <p className={`font-bold text-sm ${RARITY_CONFIG[a.rarity].color}`}>
                      {a.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{a.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-semibold text-amber-500">+{a.xpReward} XP</span>
                      <span className="text-xs text-muted-foreground">🪙 {a.coinReward}</span>
                    </div>
                  </div>
                  <div className="absolute -top-2 -right-2">
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full"
                    >
                      ✨ NEW
                    </motion.div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* ── Filter Bar ── */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-muted/50 rounded-xl p-1">
            {(['all', 'common', 'rare', 'epic', 'legendary'] as RarityFilter[]).map((r) => (
              <button
                key={r}
                onClick={() => setRarityFilter(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all duration-200 ${
                  rarityFilter === r
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                }`}
              >
                {r === 'all' ? 'All' : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowOnlyUnlocked((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
              showOnlyUnlocked
                ? 'bg-primary/10 border-primary/40 text-primary'
                : 'border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            Unlocked Only
          </button>

          <span className="ml-auto text-sm text-muted-foreground">
            {filtered.length} achievements
          </span>
        </div>

        {/* ── Achievement Grid ── */}
        <AnimatePresence mode="popLayout">
          <motion.div
            layout
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            {filtered.map((achievement, i) => {
              const unlocked = unlockedMap.has(achievement.key);
              const unlockedAt = unlockedMap.get(achievement.key);
              const isNew = MOCK_USER.recentlyUnlocked.includes(achievement.key);
              return (
                <AchievementCard
                  key={achievement.key}
                  achievement={achievement}
                  unlocked={unlocked}
                  unlockedAt={unlockedAt}
                  isNew={isNew}
                  index={i}
                />
              );
            })}
          </motion.div>
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No achievements found</p>
            <p className="text-sm mt-1">Try a different filter</p>
          </div>
        )}

        {/* ── Overall Stats ── */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Object.entries(
            ACHIEVEMENTS.reduce((acc, a) => {
              acc[a.rarity] = (acc[a.rarity] || 0) + 1;
              return acc;
            }, {} as Record<string, number>)
          ).map(([rarity, total]) => {
            const unlockedForRarity = ACHIEVEMENTS.filter(
              (a) => a.rarity === rarity && unlockedMap.has(a.key)
            ).length;
            const cfg = RARITY_CONFIG[rarity as keyof typeof RARITY_CONFIG];
            return (
              <div
                key={rarity}
                className={`rounded-2xl border p-4 ${cfg.bg} ${cfg.border} text-center`}
              >
                <p className={`text-2xl font-extrabold ${cfg.color}`}>
                  {unlockedForRarity}/{total}
                </p>
                <p className="text-xs font-semibold text-muted-foreground capitalize mt-1">
                  {rarity}
                </p>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
