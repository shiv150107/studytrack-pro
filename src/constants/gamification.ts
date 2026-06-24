import type { Achievement, Challenge } from '@/types';

// ============================================================
// Achievement Definitions
// ============================================================

export const ACHIEVEMENTS: Achievement[] = [
  // ─── Beginner ─────────────────────────────────────────────
  {
    key: 'first_session',
    title: 'First Steps',
    description: 'Complete your first study session',
    icon: '🎯',
    xpReward: 50,
    coinReward: 10,
    rarity: 'common',
  },
  {
    key: 'first_subject',
    title: 'Subject Pioneer',
    description: 'Add your first subject',
    icon: '📘',
    xpReward: 25,
    coinReward: 5,
    rarity: 'common',
  },
  {
    key: 'first_chapter',
    title: 'Chapter One',
    description: 'Complete your first chapter',
    icon: '✅',
    xpReward: 75,
    coinReward: 15,
    rarity: 'common',
  },
  // ─── Streak Achievements ─────────────────────────────────
  {
    key: 'streak_3',
    title: 'Consistent',
    description: 'Study for 3 consecutive days',
    icon: '🔥',
    xpReward: 100,
    coinReward: 20,
    rarity: 'common',
  },
  {
    key: 'streak_7',
    title: 'Week Warrior',
    description: 'Maintain a 7-day study streak',
    icon: '⚡',
    xpReward: 250,
    coinReward: 50,
    rarity: 'rare',
  },
  {
    key: 'streak_14',
    title: 'Fortnight Focus',
    description: 'Maintain a 14-day study streak',
    icon: '💪',
    xpReward: 500,
    coinReward: 100,
    rarity: 'rare',
  },
  {
    key: 'streak_30',
    title: 'Monthly Master',
    description: 'Maintain a 30-day study streak',
    icon: '🏆',
    xpReward: 1000,
    coinReward: 200,
    rarity: 'epic',
  },
  {
    key: 'streak_100',
    title: 'Century Streak',
    description: 'Maintain a 100-day study streak',
    icon: '💎',
    xpReward: 5000,
    coinReward: 1000,
    rarity: 'legendary',
  },
  // ─── Study Hours ─────────────────────────────────────────
  {
    key: 'hours_10',
    title: 'Getting Started',
    description: 'Log 10 total study hours',
    icon: '⏰',
    xpReward: 100,
    coinReward: 20,
    rarity: 'common',
  },
  {
    key: 'hours_50',
    title: 'Dedicated Learner',
    description: 'Log 50 total study hours',
    icon: '📚',
    xpReward: 300,
    coinReward: 60,
    rarity: 'rare',
  },
  {
    key: 'hours_100',
    title: 'Century Scholar',
    description: 'Log 100 total study hours',
    icon: '🎓',
    xpReward: 750,
    coinReward: 150,
    rarity: 'rare',
  },
  {
    key: 'hours_500',
    title: 'Study Machine',
    description: 'Log 500 total study hours',
    icon: '🚀',
    xpReward: 2500,
    coinReward: 500,
    rarity: 'epic',
  },
  {
    key: 'hours_1000',
    title: 'Topper Mentality',
    description: 'Log 1000 total study hours',
    icon: '👑',
    xpReward: 10000,
    coinReward: 2000,
    rarity: 'legendary',
  },
  // ─── Chapter Achievements ─────────────────────────────────
  {
    key: 'chapters_10',
    title: 'Chapter Chaser',
    description: 'Complete 10 chapters',
    icon: '📝',
    xpReward: 200,
    coinReward: 40,
    rarity: 'common',
  },
  {
    key: 'chapters_50',
    title: 'Subject Master',
    description: 'Complete 50 chapters',
    icon: '🏅',
    xpReward: 500,
    coinReward: 100,
    rarity: 'rare',
  },
  {
    key: 'chapters_100',
    title: 'Knowledge King',
    description: 'Complete 100 chapters',
    icon: '👸',
    xpReward: 1500,
    coinReward: 300,
    rarity: 'epic',
  },
  // ─── Revision Achievements ───────────────────────────────
  {
    key: 'revision_10',
    title: 'Revision Rookie',
    description: 'Complete 10 revisions',
    icon: '🔄',
    xpReward: 150,
    coinReward: 30,
    rarity: 'common',
  },
  {
    key: 'revision_king',
    title: 'Revision King',
    description: 'Complete 100 revisions',
    icon: '♻️',
    xpReward: 1000,
    coinReward: 200,
    rarity: 'epic',
  },
  // ─── Goal Achievements ───────────────────────────────────
  {
    key: 'goal_daily_7',
    title: 'Goal Getter',
    description: 'Meet your daily goal 7 days in a row',
    icon: '🎯',
    xpReward: 350,
    coinReward: 70,
    rarity: 'rare',
  },
  {
    key: 'goal_weekly_4',
    title: 'Weekly Winner',
    description: 'Meet your weekly goal 4 times',
    icon: '🏆',
    xpReward: 500,
    coinReward: 100,
    rarity: 'rare',
  },
  // ─── Social Achievements ─────────────────────────────────
  {
    key: 'first_friend',
    title: 'Study Buddy',
    description: 'Add your first friend',
    icon: '🤝',
    xpReward: 50,
    coinReward: 10,
    rarity: 'common',
  },
  {
    key: 'battle_winner',
    title: 'Battle Champion',
    description: 'Win your first study battle',
    icon: '⚔️',
    xpReward: 300,
    coinReward: 60,
    rarity: 'rare',
  },
  {
    key: 'group_leader',
    title: 'Study Leader',
    description: 'Create a study group with 5+ members',
    icon: '👥',
    xpReward: 250,
    coinReward: 50,
    rarity: 'rare',
  },
  // ─── Special ─────────────────────────────────────────────
  {
    key: 'night_owl',
    title: 'Night Owl',
    description: 'Study after 10 PM for 5 consecutive days',
    icon: '🦉',
    xpReward: 200,
    coinReward: 40,
    rarity: 'rare',
  },
  {
    key: 'early_bird',
    title: 'Early Bird',
    description: 'Study before 6 AM for 5 consecutive days',
    icon: '🐦',
    xpReward: 200,
    coinReward: 40,
    rarity: 'rare',
  },
  {
    key: 'pomodoro_master',
    title: 'Pomodoro Master',
    description: 'Complete 100 Pomodoro sessions',
    icon: '🍅',
    xpReward: 600,
    coinReward: 120,
    rarity: 'epic',
  },
  {
    key: 'exam_ready',
    title: 'Exam Ready',
    description: 'Complete 100% syllabus before exam date',
    icon: '📋',
    xpReward: 2000,
    coinReward: 400,
    rarity: 'legendary',
  },
];

// ============================================================
// XP Level Thresholds
// ============================================================

export const XP_LEVELS = [
  { level: 1, title: 'Beginner', minXp: 0, maxXp: 100 },
  { level: 2, title: 'Student', minXp: 100, maxXp: 300 },
  { level: 3, title: 'Learner', minXp: 300, maxXp: 600 },
  { level: 4, title: 'Scholar', minXp: 600, maxXp: 1000 },
  { level: 5, title: 'Achiever', minXp: 1000, maxXp: 1500 },
  { level: 6, title: 'Performer', minXp: 1500, maxXp: 2200 },
  { level: 7, title: 'Champion', minXp: 2200, maxXp: 3200 },
  { level: 8, title: 'Expert', minXp: 3200, maxXp: 4500 },
  { level: 9, title: 'Master', minXp: 4500, maxXp: 6000 },
  { level: 10, title: 'Grandmaster', minXp: 6000, maxXp: 8000 },
  { level: 11, title: 'Legend', minXp: 8000, maxXp: 11000 },
  { level: 12, title: 'Topper', minXp: 11000, maxXp: 15000 },
  { level: 13, title: 'Prodigy', minXp: 15000, maxXp: 20000 },
  { level: 14, title: 'Genius', minXp: 20000, maxXp: 30000 },
  { level: 15, title: 'Enlightened', minXp: 30000, maxXp: Infinity },
];

export function getLevelFromXp(xp: number) {
  for (let i = XP_LEVELS.length - 1; i >= 0; i--) {
    if (xp >= XP_LEVELS[i].minXp) return XP_LEVELS[i];
  }
  return XP_LEVELS[0];
}

export function getXpProgress(xp: number) {
  const level = getLevelFromXp(xp);
  if (level.maxXp === Infinity) return 100;
  const range = level.maxXp - level.minXp;
  const progress = xp - level.minXp;
  return Math.round((progress / range) * 100);
}

// ============================================================
// Daily & Weekly Challenges
// ============================================================

export const DAILY_CHALLENGES: Challenge[] = [
  {
    key: 'study_2h',
    title: 'Study 2 Hours',
    description: 'Study for at least 2 hours today',
    type: 'daily',
    targetValue: 120,
    unit: 'minutes',
    xpReward: 50,
    coinReward: 10,
    icon: '⏱️',
  },
  {
    key: 'complete_chapter',
    title: 'Chapter Crusher',
    description: 'Complete a chapter today',
    type: 'daily',
    targetValue: 1,
    unit: 'chapters',
    xpReward: 75,
    coinReward: 15,
    icon: '📖',
  },
  {
    key: 'revision_session',
    title: 'Revise Today',
    description: 'Complete at least 1 revision session',
    type: 'daily',
    targetValue: 1,
    unit: 'revisions',
    xpReward: 60,
    coinReward: 12,
    icon: '🔄',
  },
  {
    key: 'pomodoro_3',
    title: 'Triple Pomodoro',
    description: 'Complete 3 Pomodoro sessions',
    type: 'daily',
    targetValue: 3,
    unit: 'pomodoros',
    xpReward: 80,
    coinReward: 16,
    icon: '🍅',
  },
  {
    key: 'log_session',
    title: 'Log It!',
    description: 'Log a study session with notes',
    type: 'daily',
    targetValue: 1,
    unit: 'logs',
    xpReward: 30,
    coinReward: 6,
    icon: '📝',
  },
];

export const WEEKLY_CHALLENGES: Challenge[] = [
  {
    key: 'weekly_10h',
    title: 'Weekly Grind',
    description: 'Study for 10 hours this week',
    type: 'weekly',
    targetValue: 600,
    unit: 'minutes',
    xpReward: 300,
    coinReward: 60,
    icon: '💪',
  },
  {
    key: 'weekly_5_chapters',
    title: 'Chapter Blitz',
    description: 'Complete 5 chapters this week',
    type: 'weekly',
    targetValue: 5,
    unit: 'chapters',
    xpReward: 400,
    coinReward: 80,
    icon: '📚',
  },
  {
    key: 'weekly_streak_7',
    title: 'Full Week',
    description: 'Study every day this week',
    type: 'weekly',
    targetValue: 7,
    unit: 'days',
    xpReward: 500,
    coinReward: 100,
    icon: '🗓️',
  },
  {
    key: 'weekly_5_revisions',
    title: 'Revision Rush',
    description: 'Complete 5 revision sessions',
    type: 'weekly',
    targetValue: 5,
    unit: 'revisions',
    xpReward: 350,
    coinReward: 70,
    icon: '🔄',
  },
];

// XP rewards for actions
export const XP_REWARDS = {
  study_session_per_min: 0.5,
  chapter_completed: 100,
  chapter_in_progress: 20,
  revision_completed: 50,
  goal_completed: 75,
  daily_challenge: 50,
  weekly_challenge: 300,
  streak_bonus: 10, // per day
  pomodoro_complete: 25,
};

export const COIN_REWARDS = {
  study_session_per_30min: 5,
  chapter_completed: 20,
  revision_completed: 10,
  goal_completed: 15,
};
