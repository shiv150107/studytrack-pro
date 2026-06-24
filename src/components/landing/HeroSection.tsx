'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Play,
  Timer,
  TrendingUp,
  Trophy,
  Flame,
  BookOpen,
  Brain,
  Target,
  Star,
  Zap,
  CheckCircle2,
} from 'lucide-react';

/* ─── Stat data ─── */
const HERO_STATS = [
  { value: '50K+', label: 'Students', icon: '🎓' },
  { value: '2M+', label: 'Study Hours', icon: '⏱️' },
  { value: '98%', label: 'Success Rate', icon: '🏆' },
  { value: '4.9/5', label: 'Rating', icon: '⭐' },
];

/* ─── Floating mini-card data ─── */
const FLOAT_CARDS = [
  {
    id: 'timer',
    icon: Timer,
    color: 'from-indigo-500 to-violet-500',
    label: 'Today\'s Study',
    value: '3h 45m',
    sub: '+12% vs yesterday',
    pos: 'top-8 left-4 md:left-8',
  },
  {
    id: 'streak',
    icon: Flame,
    color: 'from-orange-500 to-red-500',
    label: '🔥 Streak',
    value: '21 Days',
    sub: 'Personal best!',
    pos: 'top-8 right-4 md:right-8',
  },
  {
    id: 'score',
    icon: TrendingUp,
    color: 'from-emerald-500 to-teal-500',
    label: 'Avg. Score',
    value: '87%',
    sub: '↑ 11% this month',
    pos: 'bottom-28 left-4 md:left-8',
  },
  {
    id: 'rank',
    icon: Trophy,
    color: 'from-amber-500 to-yellow-500',
    label: 'Class Rank',
    value: '#3',
    sub: 'Top 5% nationally',
    pos: 'bottom-28 right-4 md:right-8',
  },
];

/* ─── Particle component ─── */
function Particle({ x, y, delay, size }: { x: number; y: number; delay: number; size: number }) {
  return (
    <motion.div
      className="absolute rounded-full bg-brand-500/30"
      style={{ width: size, height: size, left: `${x}%`, top: `${y}%` }}
      animate={{
        y: [0, -30, 0],
        opacity: [0.2, 0.6, 0.2],
        scale: [1, 1.2, 1],
      }}
      transition={{
        duration: 4 + delay,
        repeat: Infinity,
        delay,
        ease: 'easeInOut',
      }}
    />
  );
}

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  x: Math.random() * 100,
  y: Math.random() * 100,
  delay: (i * 0.4) % 4,
  size: 4 + (i % 4) * 4,
}));

/* ─── Stagger variants ─── */
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#050510] pt-16"
    >
      {/* ── Background Gradient Mesh ── */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        {/* Radial glow orbs */}
        <div className="absolute top-[-20%] left-[30%] w-[600px] h-[600px] rounded-full bg-brand-500/20 blur-[120px]" />
        <div className="absolute top-[10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-violet-500/15 blur-[100px]" />
        <div className="absolute bottom-[0%] left-[-10%] w-[500px] h-[500px] rounded-full bg-purple-500/15 blur-[120px]" />
        {/* Animated particles */}
        {PARTICLES.map((p, i) => (
          <Particle key={i} {...p} />
        ))}
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(99,102,241,1) 1px, transparent 1px), linear-gradient(to right, rgba(99,102,241,1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* ── Main Content ── */}
      <motion.div
        style={{ y, opacity }}
        className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 text-center"
      >
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
          {/* Badge */}
          <motion.div variants={item} className="flex justify-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-sm font-medium backdrop-blur-sm">
              <Zap className="w-3.5 h-3.5 text-brand-400" />
              AI-Powered Study Intelligence
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping-slow" />
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={item}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08]"
          >
            Track Your Studies{' '}
            <br />
            <span className="gradient-text">Like a Topper</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={item}
            className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-400 leading-relaxed"
          >
            AI-powered study planner that helps students stay consistent,{' '}
            track progress, and ace exams — with streaks, smart analytics,
            and a personal AI coach.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={item} className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/signup"
              className="group flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-brand-gradient shadow-brand hover:shadow-brand-lg transition-all duration-300 hover:scale-105"
            >
              <Zap className="w-4 h-4" />
              Start Tracking Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="group flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white border border-white/20 hover:border-white/40 hover:bg-white/5 backdrop-blur-sm transition-all duration-300">
              <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-brand-500/30 transition-colors">
                <Play className="w-3 h-3 fill-white text-white ml-0.5" />
              </div>
              Watch Demo
            </button>
          </motion.div>

          {/* Trust badges */}
          <motion.div variants={item} className="flex flex-wrap items-center justify-center gap-4 pt-2">
            {['No credit card required', 'Free forever plan', 'Cancel anytime'].map((t) => (
              <span key={t} className="flex items-center gap-1.5 text-sm text-slate-500">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                {t}
              </span>
            ))}
          </motion.div>

          {/* ── Dashboard Mockup ── */}
          <motion.div
            variants={item}
            className="relative mt-12 mx-auto max-w-4xl"
          >
            {/* Glow behind card */}
            <div className="absolute inset-x-10 -bottom-4 top-1/4 bg-brand-500/20 blur-3xl rounded-full" />

            {/* Main dashboard card */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative rounded-2xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl"
            >
              {/* Window chrome */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-white/5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="flex items-center gap-2 bg-white/10 rounded-md px-3 py-1 text-xs text-slate-400">
                    <BookOpen className="w-3 h-3" />
                    studytrack.pro/dashboard
                  </div>
                </div>
              </div>

              {/* Dashboard body */}
              <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { icon: Timer, label: 'Today', value: '3h 45m', color: 'text-brand-400', bg: 'bg-brand-500/10' },
                  { icon: Flame, label: 'Streak', value: '21 days 🔥', color: 'text-orange-400', bg: 'bg-orange-500/10' },
                  { icon: Target, label: 'Goal', value: '87% done', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                  { icon: Brain, label: 'AI Score', value: '94/100', color: 'text-violet-400', bg: 'bg-violet-500/10' },
                ].map((card) => (
                  <div key={card.label} className={`${card.bg} rounded-xl p-4 border border-white/5`}>
                    <div className={`${card.color} mb-2`}>
                      <card.icon className="w-5 h-5" />
                    </div>
                    <div className="text-xs text-slate-400 mb-1">{card.label}</div>
                    <div className="text-sm font-bold text-white">{card.value}</div>
                  </div>
                ))}

                {/* Subject progress bars */}
                <div className="col-span-2 bg-white/5 rounded-xl p-4 border border-white/5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-slate-300">Subject Progress</span>
                    <span className="text-xs text-brand-400">This Week</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { subject: 'Mathematics', pct: 78, color: 'from-brand-500 to-violet-500' },
                      { subject: 'Physics', pct: 62, color: 'from-cyan-500 to-blue-500' },
                      { subject: 'Chemistry', pct: 54, color: 'from-emerald-500 to-teal-500' },
                    ].map((s) => (
                      <div key={s.subject}>
                        <div className="flex justify-between text-xs text-slate-400 mb-1">
                          <span>{s.subject}</span>
                          <span>{s.pct}%</span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full bg-gradient-to-r ${s.color}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${s.pct}%` }}
                            transition={{ duration: 1.5, delay: 0.8, ease: 'easeOut' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI suggestion card */}
                <div className="col-span-2 bg-gradient-to-br from-brand-500/20 to-violet-500/20 rounded-xl p-4 border border-brand-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-4 h-4 text-brand-400" />
                    <span className="text-xs font-medium text-slate-300">AI Suggestion</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    🎯 You&apos;re weakest in <span className="text-brand-300 font-medium">Organic Chemistry</span>. 
                    Spend 40 mins today before your exam on Thursday.
                  </p>
                  <div className="mt-2 flex items-center gap-1 text-brand-400 text-xs font-medium cursor-pointer hover:gap-2 transition-all">
                    Create study plan <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Floating side cards */}
            {FLOAT_CARDS.map((card, i) => (
              <motion.div
                key={card.id}
                className={`absolute ${card.pos} z-20 hidden sm:block`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1, y: [0, i % 2 === 0 ? -6 : 6, 0] }}
                transition={{
                  opacity: { delay: 1 + i * 0.2, duration: 0.4 },
                  scale: { delay: 1 + i * 0.2, duration: 0.4 },
                  y: { duration: 3 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 },
                }}
              >
                <div className="glass-dark rounded-xl px-4 py-3 border border-white/10 shadow-glass-dark min-w-[140px]">
                  <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center mb-2`}>
                    <card.icon className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="text-[10px] text-slate-400">{card.label}</div>
                  <div className="text-sm font-bold text-white">{card.value}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{card.sub}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* ── Statistics Row ── */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 1.2 }}
        className="relative z-10 w-full border-t border-white/5 bg-white/[0.02] backdrop-blur-sm"
      >
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-0">
            {HERO_STATS.map((stat, i) => (
              <div
                key={stat.label}
                className={`flex flex-col items-center text-center ${
                  i < 3 ? 'sm:border-r border-white/10' : ''
                }`}
              >
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">{stat.value}</div>
                <div className="text-sm text-slate-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-1.5">
          <div className="w-1 h-2 rounded-full bg-white/40 animate-bounce" />
        </div>
      </motion.div>
    </section>
  );
}
