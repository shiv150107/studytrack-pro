// ============================================================
// StudyTrack Pro — Shared Type Definitions
// Compatible with Web (Next.js) and Mobile (React Native)
// ============================================================

// ─── Auth & User ────────────────────────────────────────────

export type Plan = 'free' | 'premium';
export type UserRole = 'student' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  class: string;
  school: string;
  targetExam: string;
  dailyStudyGoal: number; // hours
  photoUrl: string | null;
  plan: Plan;
  role: UserRole;
  xp: number;
  level: number;
  coins: number;
  streak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  cbseModeEnabled: boolean;
  notificationsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Subjects ───────────────────────────────────────────────

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Subject {
  id: string;
  userId: string;
  name: string;
  totalChapters: number;
  completedChapters: number;
  difficulty: Difficulty;
  color: string;
  icon: string | null;
  createdAt: string;
  updatedAt: string;
}

export type SubjectInsert = Omit<Subject, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;

// ─── Chapters ───────────────────────────────────────────────

export type ChapterStatus = 'not_started' | 'in_progress' | 'completed';

export interface Chapter {
  id: string;
  subjectId: string;
  subjectName: string;
  userId: string;
  name: string;
  status: ChapterStatus;
  completionPercentage: number;
  notes: string;
  revisionCount: number;
  lastRevised: string | null;
  nextRevision: string | null;
  difficulty: Difficulty;
  estimatedHours: number;
  actualHours: number;
  createdAt: string;
  updatedAt: string;
}

export type ChapterInsert = Omit<Chapter, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;

// ─── Study Logs ─────────────────────────────────────────────

export type SessionType = 'pomodoro' | 'custom' | 'manual';

export interface StudyLog {
  id: string;
  userId: string;
  subjectId: string;
  subjectName: string;
  chapterId: string | null;
  chapterName: string | null;
  duration: number; // minutes
  date: string; // ISO date string
  notes: string;
  sessionType: SessionType;
  productivityRating: number | null; // 1-5
  createdAt: string;
}

export type StudyLogInsert = Omit<StudyLog, 'id' | 'userId' | 'createdAt'>;

// ─── Exams ──────────────────────────────────────────────────

export interface Exam {
  id: string;
  userId: string;
  name: string;
  date: string; // ISO date string
  subjects: string[];
  notes: string;
  reminderDays: number[];
  createdAt: string;
  updatedAt: string;
}

export type ExamInsert = Omit<Exam, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;

// ─── Goals ──────────────────────────────────────────────────

export type GoalType = 'daily' | 'weekly' | 'monthly';
export type GoalUnit = 'hours' | 'chapters' | 'sessions' | 'pages';

export interface Goal {
  id: string;
  userId: string;
  type: GoalType;
  title: string;
  target: number;
  current: number;
  unit: GoalUnit;
  startDate: string;
  endDate: string;
  completed: boolean;
  xpReward: number;
  createdAt: string;
}

export type GoalInsert = Omit<Goal, 'id' | 'userId' | 'createdAt'>;

// ─── Achievements ───────────────────────────────────────────

export interface Achievement {
  key: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  coinReward: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementKey: string;
  unlockedAt: string;
}

// ─── Revisions ──────────────────────────────────────────────

export type RevisionLevel = 1 | 2 | 3 | 4; // 1=R1, 2=R2, 3=R3, 4=Final

export interface Revision {
  id: string;
  chapterId: string;
  chapterName: string;
  subjectId: string;
  subjectName: string;
  userId: string;
  level: RevisionLevel;
  scheduledDate: string;
  completed: boolean;
  completedAt: string | null;
  notes: string;
  createdAt: string;
}

export type RevisionInsert = Omit<Revision, 'id' | 'userId' | 'createdAt'>;

// ─── Gamification ───────────────────────────────────────────

export type ChallengeType = 'daily' | 'weekly';

export interface Challenge {
  key: string;
  title: string;
  description: string;
  type: ChallengeType;
  targetValue: number;
  unit: string;
  xpReward: number;
  coinReward: number;
  icon: string;
}

export interface UserChallenge {
  id: string;
  userId: string;
  challengeKey: string;
  date: string;
  currentValue: number;
  completed: boolean;
  completedAt: string | null;
}

export interface LeaderboardEntry {
  id: string;
  userId: string;
  userName: string;
  userPhotoUrl: string | null;
  weekXp: number;
  monthXp: number;
  totalXp: number;
  level: number;
  rank: number;
  school: string;
}

// ─── Social ─────────────────────────────────────────────────

export type FriendshipStatus = 'pending' | 'accepted' | 'blocked';

export interface Friendship {
  id: string;
  userId: string;
  friendId: string;
  status: FriendshipStatus;
  createdAt: string;
}

export interface StudyGroup {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  memberIds: string[];
  inviteCode: string;
  isPublic: boolean;
  maxMembers: number;
  createdAt: string;
}

export interface StudyBattle {
  id: string;
  challengerId: string;
  challengedId: string;
  startDate: string;
  endDate: string;
  challengerXp: number;
  challengedXp: number;
  status: 'pending' | 'active' | 'completed';
  winnerId: string | null;
}

// ─── Notifications ──────────────────────────────────────────

export type NotificationType =
  | 'revision_due'
  | 'exam_countdown'
  | 'goal_reminder'
  | 'achievement_unlocked'
  | 'friend_request'
  | 'battle_challenge'
  | 'streak_reminder'
  | 'burnout_warning';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read: boolean;
  createdAt: string;
}

// ─── Analytics ──────────────────────────────────────────────

export interface StudyHeatmapEntry {
  date: string;
  minutes: number;
  intensity: number; // 0-4
}

export interface SubjectDistribution {
  subjectName: string;
  totalMinutes: number;
  percentage: number;
  color: string;
}

export interface DailyStudyTrend {
  date: string;
  minutes: number;
  goal: number;
}

export interface ProductivityScore {
  score: number; // 0-100
  consistency: number;
  goalCompletion: number;
  revisionFrequency: number;
  studyHours: number;
  breakdown: {
    label: string;
    value: number;
    weight: number;
  }[];
}

export interface BurnoutSignal {
  detected: boolean;
  severity: 'none' | 'low' | 'medium' | 'high';
  reasons: string[];
  suggestions: string[];
}

// ─── AI ─────────────────────────────────────────────────────

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface AIStudyPlan {
  dailySchedule: {
    date: string;
    sessions: {
      subjectName: string;
      chapterName: string;
      duration: number;
      priority: 'high' | 'medium' | 'low';
    }[];
  }[];
  weeklyOverview: {
    week: number;
    focus: string[];
    targetHours: number;
  }[];
  revisionTimetable: {
    chapterName: string;
    subjectName: string;
    suggestedDates: string[];
  }[];
}

// ─── CBSE ───────────────────────────────────────────────────

export interface CBSESubject {
  id: string;
  name: string;
  code: string;
  totalChapters: number;
  chapters: CBSEChapter[];
  color: string;
  icon: string;
}

export interface CBSEChapter {
  id: string;
  name: string;
  unit: string;
  weightage: number; // marks
  difficulty: Difficulty;
}

// ─── Admin ──────────────────────────────────────────────────

export interface FeatureFlag {
  id: string;
  key: string;
  enabled: boolean;
  planRequired: Plan | null;
  description: string;
  updatedAt: string;
}

export interface AbuseReport {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reason: string;
  details: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  createdAt: string;
}

// ─── API Response ────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ─── Stripe / Payments ──────────────────────────────────────

export interface SubscriptionStatus {
  plan: Plan;
  status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'inactive';
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

// ─── Timer ──────────────────────────────────────────────────

export type TimerMode = 'pomodoro' | 'custom';
export type TimerState = 'idle' | 'running' | 'paused' | 'break';

export interface TimerSession {
  mode: TimerMode;
  studyDuration: number; // minutes
  breakDuration: number;
  completedPomodoros: number;
  subjectId: string | null;
  chapterId: string | null;
}
