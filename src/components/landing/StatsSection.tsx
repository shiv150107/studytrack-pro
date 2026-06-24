'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { GraduationCap, BookOpen, TrendingUp, Globe2 } from 'lucide-react';

/* ─── Stats data ─── */
const STATS = [
  {
    icon: GraduationCap,
    value: 50000,
    suffix: '+',
    label: 'Students Tracking',
    description: 'Active students across India',
    color: 'from-brand-500 to-violet-500',
  },
  {
    icon: BookOpen,
    value: 2000000,
    suffix: '+',
    label: 'Study Sessions',
    description: 'Logged on the platform',
    color: 'from-cyan-500 to-blue-500',
  },
  {
    icon: TrendingUp,
    value: 34,
    suffix: '%',
    label: 'Avg. Score Boost',
    description: 'Improvement after 30 days',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    icon: Globe2,
    value: 28,
    suffix: '+',
    label: 'Countries',
    description: 'Students worldwide',
    color: 'from-amber-500 to-orange-500',
  },
];

/* ─── Count-up hook ─── */
function useCountUp(target: number, duration: number = 2000, started: boolean = false) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!started) return;
    let startTime: number | null = null;
    const startValue = 0;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(startValue + eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }, [target, duration, started]);

  return count;
}

/* ─── Format number for display ─── */
function formatCount(n: number, suffix: string): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M${suffix}`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n % 1_000 === 0 ? 0 : 1)}K${suffix}`;
  return `${n}${suffix}`;
}

function StatCard({
  stat,
  index,
  started,
}: {
  stat: (typeof STATS)[0];
  index: number;
  started: boolean;
}) {
  const count = useCountUp(stat.value, 2200, started);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={started ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="relative group flex flex-col items-center text-center p-8"
    >
      {/* Icon */}
      <div
        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-5 shadow-brand group-hover:scale-110 transition-transform duration-300`}
      >
        <stat.icon className="w-6 h-6 text-white" strokeWidth={2} />
      </div>

      {/* Count */}
      <div className="text-5xl sm:text-6xl font-extrabold text-white mb-2 tabular-nums">
        {formatCount(count, stat.suffix)}
      </div>

      {/* Label */}
      <div className="text-lg font-semibold text-white/90 mb-1">{stat.label}</div>
      <div className="text-sm text-white/50">{stat.description}</div>
    </motion.div>
  );
}

export default function StatsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className="relative py-24 overflow-hidden bg-[#050510]">
      {/* Background decor */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-500/15 rounded-full blur-[100px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(99,102,241,1) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-3 py-1 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-sm font-medium mb-4">
            📈 Real Numbers
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            Trusted by Students{' '}
            <span className="gradient-text">Nationwide</span>
          </h2>
          <p className="mt-4 text-lg text-white/50 max-w-xl mx-auto">
            Join thousands of students who have already transformed their study habits.
          </p>
        </motion.div>

        {/* Stats grid */}
        <div
          ref={ref}
          className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-white/10 border border-white/10 rounded-2xl overflow-hidden bg-white/[0.02] backdrop-blur-sm"
        >
          {STATS.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} index={i} started={inView} />
          ))}
        </div>

        {/* Bottom testimonial snippet */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <p className="text-white/40 text-sm">
            &quot;StudyTrack Pro helped me go from 67% to 94% in CBSE Boards in just 4 months.&quot;
          </p>
          <p className="text-white/30 text-xs mt-1">— Priya Sharma, Class 12, Delhi</p>
        </motion.div>
      </div>
    </section>
  );
}
