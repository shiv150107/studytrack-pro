'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import {
  Timer,
  Brain,
  BarChart3,
  Clock,
  BookOpen,
  RotateCcw,
  Target,
  Trophy,
  GraduationCap,
  Users,
  Swords,
  MessageSquareText,
  HeartPulse,
  Calculator,
  Layers,
  CalendarDays,
  Download,
  Zap,
} from 'lucide-react';

/* ─── Feature data ─── */
const FEATURES = [
  {
    icon: Timer,
    title: 'Smart Study Timer',
    description:
      'Pomodoro, custom intervals, and focus modes. Get distraction alerts and session summaries after every study block.',
    color: 'from-brand-500 to-violet-500',
    badge: 'Core',
  },
  {
    icon: Brain,
    title: 'AI Study Planner',
    description:
      'Your personal AI creates an adaptive daily study plan based on your syllabus, exam dates, and performance history.',
    color: 'from-violet-500 to-purple-500',
    badge: 'AI',
  },
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    description:
      'Heatmaps, weekly trends, subject-wise breakdowns, and performance prediction — all in beautiful charts.',
    color: 'from-cyan-500 to-blue-500',
    badge: 'Premium',
  },
  {
    icon: Clock,
    title: 'Exam Countdown',
    description:
      'Multi-exam countdown dashboard with days left, chapters pending, and priority alerts for upcoming tests.',
    color: 'from-rose-500 to-pink-500',
    badge: 'Core',
  },
  {
    icon: BookOpen,
    title: 'Chapter Tracker',
    description:
      'Track every chapter status — Not Started, In Progress, Completed, or Needs Revision — with difficulty ratings.',
    color: 'from-emerald-500 to-teal-500',
    badge: 'Core',
  },
  {
    icon: RotateCcw,
    title: 'Spaced Revision System',
    description:
      'SM-2 algorithm schedules revision at optimal intervals so content sticks in long-term memory effortlessly.',
    color: 'from-amber-500 to-orange-500',
    badge: 'AI',
  },
  {
    icon: Target,
    title: 'Goal Tracker',
    description:
      'Set daily, weekly, and monthly study goals. Visualize progress with elegant progress rings and celebrate milestones.',
    color: 'from-brand-400 to-cyan-400',
    badge: 'Core',
  },
  {
    icon: Trophy,
    title: 'Achievement Badges',
    description:
      '50+ unlockable achievement badges for streaks, subject mastery, consistency, and special exam performances.',
    color: 'from-yellow-500 to-amber-500',
    badge: 'Core',
  },
  {
    icon: GraduationCap,
    title: 'CBSE Mode',
    description:
      'Pre-loaded CBSE 2026–27 syllabus for all Class 9–12 subjects. One click to import your entire curriculum.',
    color: 'from-green-500 to-emerald-500',
    badge: 'CBSE',
  },
  {
    icon: Users,
    title: 'Study Groups',
    description:
      'Create or join study groups with classmates. Share notes, track group progress, and motivate each other.',
    color: 'from-blue-500 to-indigo-500',
    badge: 'Social',
  },
  {
    icon: Swords,
    title: 'Study Battles',
    description:
      'Challenge friends to weekly study battles. The one with the most tracked hours and chapters wins XP and coins.',
    color: 'from-red-500 to-rose-500',
    badge: 'Social',
  },
  {
    icon: MessageSquareText,
    title: 'AI Doubt Solver',
    description:
      'Stuck on a concept? Ask your AI assistant. Get step-by-step explanations and curated resources instantly.',
    color: 'from-violet-500 to-fuchsia-500',
    badge: 'AI',
  },
  {
    icon: HeartPulse,
    title: 'Burnout Detection',
    description:
      'AI monitors your study patterns and flags signs of burnout early — suggesting breaks, lighter days, and recovery plans.',
    color: 'from-pink-500 to-rose-500',
    badge: 'AI',
  },
  {
    icon: Calculator,
    title: 'Smart Calculator',
    description:
      'In-app scientific calculator with step-by-step solutions, formula library, and unit converter for quick study.',
    color: 'from-slate-400 to-slate-600',
    badge: 'Tool',
  },
  {
    icon: Layers,
    title: 'Subject Manager',
    description:
      'Organize subjects with custom colors, icons, and priorities. Attach notes, resources, and reference links.',
    color: 'from-teal-500 to-cyan-500',
    badge: 'Core',
  },
  {
    icon: CalendarDays,
    title: 'Study Calendar',
    description:
      'Month view study calendar with session history, exam events, revision reminders, and drag-to-reschedule.',
    color: 'from-purple-500 to-violet-500',
    badge: 'Core',
  },
  {
    icon: Download,
    title: 'Export & Reports',
    description:
      'Export your full progress report as PDF or Excel. Share with parents, tutors, or teachers in one click.',
    color: 'from-indigo-500 to-blue-500',
    badge: 'Premium',
  },
  {
    icon: Zap,
    title: 'Productivity Score',
    description:
      'Your daily AI-computed productivity score (0–100) based on focus time, chapters covered, and consistency.',
    color: 'from-yellow-400 to-amber-500',
    badge: 'AI',
  },
];

/* ─── Badge color map ─── */
const BADGE_COLORS: Record<string, string> = {
  Core: 'bg-brand-500/15 text-brand-400',
  AI: 'bg-violet-500/15 text-violet-400',
  Premium: 'bg-amber-500/15 text-amber-400',
  CBSE: 'bg-emerald-500/15 text-emerald-400',
  Social: 'bg-blue-500/15 text-blue-400',
  Tool: 'bg-slate-500/15 text-slate-400',
};

/* ─── Animation variants ─── */
const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07 },
  },
};

const cardVariant = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

function FeatureCard({ feature, index }: { feature: (typeof FEATURES)[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      variants={cardVariant}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
      custom={index}
      className="group relative rounded-2xl border border-border/60 bg-card p-6 transition-all duration-300 hover:border-brand-500/40 hover:shadow-brand cursor-default overflow-hidden"
    >
      {/* Hover gradient overlay */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-brand-500/5 via-transparent to-violet-500/5 pointer-events-none" />

      {/* Icon */}
      <div
        className={`relative w-11 h-11 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-brand-sm group-hover:scale-110 transition-transform duration-300`}
      >
        <feature.icon className="w-5 h-5 text-white" strokeWidth={2} />
      </div>

      {/* Badge */}
      <span className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold mb-2 ${BADGE_COLORS[feature.badge] ?? BADGE_COLORS.Core}`}>
        {feature.badge}
      </span>

      {/* Text */}
      <h3 className="font-semibold text-foreground mb-2 text-[15px] leading-snug">{feature.title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
    </motion.div>
  );
}

export default function FeaturesSection() {
  const titleRef = useRef<HTMLDivElement>(null);
  const titleInView = useInView(titleRef, { once: true, margin: '-80px' });

  return (
    <section id="features" className="py-24 sm:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Section Header ── */}
        <motion.div
          ref={titleRef}
          initial={{ opacity: 0, y: 30 }}
          animate={titleInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-16"
        >
          <span className="inline-block px-3 py-1 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-500 dark:text-brand-400 text-sm font-medium mb-4">
            🚀 Packed With Power
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4">
            Everything You Need to{' '}
            <span className="gradient-text">Excel</span>
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground">
            18 powerful features designed for the modern student — from AI planning to gamified streaks.
            One app to replace your planner, tracker, and study buddy.
          </p>
        </motion.div>

        {/* ── Feature grid ── */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {FEATURES.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </motion.div>

        {/* Bottom CTA bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-16 text-center"
        >
          <p className="text-muted-foreground mb-4">
            All features included in the free plan. Premium unlocks unlimited everything.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-brand-gradient shadow-brand hover:shadow-brand-lg hover:scale-105 transition-all duration-300"
          >
            <Zap className="w-4 h-4" />
            Start Free — No Credit Card
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
