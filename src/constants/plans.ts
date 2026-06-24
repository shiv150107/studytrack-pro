import type { Plan } from '@/types';

// ============================================================
// Subscription Plans
// ============================================================

export interface PlanFeature {
  label: string;
  free: string | boolean;
  premium: string | boolean;
}

export interface PricingPlan {
  id: Plan;
  name: string;
  price: number; // INR per month
  yearlyPrice: number; // INR per year
  description: string;
  cta: string;
  highlighted: boolean;
  features: string[];
  limits: {
    subjects: number;
    chapters: number;
    aiRequestsPerDay: number;
    studyGroups: number;
    exportFormats: string[];
    analyticsLevel: 'basic' | 'advanced';
    leaderboardScope: 'class' | 'global';
  };
}

export const PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    yearlyPrice: 0,
    description: 'Perfect for getting started',
    cta: 'Start Free',
    highlighted: false,
    features: [
      'Up to 3 subjects',
      'Up to 30 chapters',
      '10 AI requests/day',
      'Basic analytics',
      'CSV export',
      'Study timer & Pomodoro',
      'Class leaderboard',
      '1 study group',
      'Achievement badges',
      'Goal tracker',
    ],
    limits: {
      subjects: 3,
      chapters: 30,
      aiRequestsPerDay: 10,
      studyGroups: 1,
      exportFormats: ['csv'],
      analyticsLevel: 'basic',
      leaderboardScope: 'class',
    },
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 199,
    yearlyPrice: 1799, // ~25% off
    description: 'For serious students who want to excel',
    cta: 'Start Premium',
    highlighted: true,
    features: [
      'Unlimited subjects',
      'Unlimited chapters',
      'Unlimited AI requests',
      'Advanced analytics + Heatmaps',
      'PDF + Excel + CSV export',
      'Study timer & Pomodoro',
      'Global leaderboard',
      'Unlimited study groups',
      'Achievement badges',
      'Goal tracker',
      'AI Study Planner',
      'AI Doubt Solver',
      'AI Productivity Coach',
      'Weak chapter detection',
      'Performance prediction',
      'Email reminders',
      'Push notifications',
      'Priority support',
      'CBSE 2026-27 mode',
      'Study battles',
    ],
    limits: {
      subjects: Infinity,
      chapters: Infinity,
      aiRequestsPerDay: Infinity,
      studyGroups: Infinity,
      exportFormats: ['pdf', 'xlsx', 'csv'],
      analyticsLevel: 'advanced',
      leaderboardScope: 'global',
    },
  },
];

export const STRIPE_PRICE_IDS = {
  premium_monthly: process.env.NEXT_PUBLIC_STRIPE_PREMIUM_MONTHLY_PRICE_ID ?? '',
  premium_yearly: process.env.NEXT_PUBLIC_STRIPE_PREMIUM_YEARLY_PRICE_ID ?? '',
};

// Feature gate check
export function canAccess(
  feature: keyof PricingPlan['limits'],
  plan: Plan,
  currentValue?: number
): boolean {
  const planConfig = PLANS.find((p) => p.id === plan);
  if (!planConfig) return false;

  const limit = planConfig.limits[feature];

  if (typeof limit === 'number') {
    if (currentValue === undefined) return true;
    return currentValue < limit;
  }

  return true;
}
