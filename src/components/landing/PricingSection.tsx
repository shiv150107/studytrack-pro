'use client';

import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Check, Zap, X } from 'lucide-react';
import Link from 'next/link';
import { PLANS } from '@/constants/plans';

/* ─── Feature comparison list ─── */
const COMPARISON_FEATURES = [
  { label: 'Study Timer & Pomodoro', free: true, premium: true },
  { label: 'Chapter Tracker', free: true, premium: true },
  { label: 'Goal Tracker', free: true, premium: true },
  { label: 'Achievement Badges', free: true, premium: true },
  { label: 'Class Leaderboard', free: true, premium: true },
  { label: 'Study Calendar', free: true, premium: true },
  { label: 'Subjects', free: 'Up to 3', premium: 'Unlimited' },
  { label: 'Chapters', free: 'Up to 30', premium: 'Unlimited' },
  { label: 'AI Requests / day', free: '10 / day', premium: 'Unlimited' },
  { label: 'Analytics', free: 'Basic', premium: 'Advanced + Heatmaps' },
  { label: 'Export', free: 'CSV only', premium: 'PDF, Excel, CSV' },
  { label: 'Study Groups', free: '1 group', premium: 'Unlimited' },
  { label: 'AI Study Planner', free: false, premium: true },
  { label: 'AI Doubt Solver', free: false, premium: true },
  { label: 'Burnout Detection', free: false, premium: true },
  { label: 'Performance Prediction', free: false, premium: true },
  { label: 'CBSE 2026–27 Mode', free: false, premium: true },
  { label: 'Study Battles', free: false, premium: true },
  { label: 'Priority Support', free: false, premium: true },
];

function FeatureRow({ label, value }: { label: string; value: boolean | string }) {
  return (
    <div className="flex items-center gap-2 py-1.5">
      {typeof value === 'boolean' ? (
        value ? (
          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
        ) : (
          <X className="w-4 h-4 text-muted-foreground/40 flex-shrink-0" />
        )
      ) : (
        <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
      )}
      <span
        className={`text-sm ${
          typeof value === 'boolean' && !value
            ? 'text-muted-foreground/50 line-through'
            : 'text-foreground'
        }`}
      >
        {label}
        {typeof value === 'string' && (
          <span className="ml-1 text-xs text-muted-foreground">({value})</span>
        )}
      </span>
    </div>
  );
}

export default function PricingSection() {
  const [yearly, setYearly] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const freePlan = PLANS.find((p) => p.id === 'free')!;
  const premiumPlan = PLANS.find((p) => p.id === 'premium')!;

  const premiumMonthly = premiumPlan.price;
  const premiumYearly = Math.round(premiumPlan.yearlyPrice / 12);
  const savingsPct = Math.round((1 - premiumYearly / premiumMonthly) * 100);

  return (
    <section id="pricing" className="py-24 sm:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-3 py-1 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-500 dark:text-brand-400 text-sm font-medium mb-4">
            💰 Simple Pricing
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Start Free,{' '}
            <span className="gradient-text">Upgrade When Ready</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Free forever. Premium unlocks AI superpowers and unlimited everything for serious students.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-3 mt-8">
            <span className={`text-sm font-medium ${!yearly ? 'text-foreground' : 'text-muted-foreground'}`}>
              Monthly
            </span>
            <button
              onClick={() => setYearly((y) => !y)}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                yearly ? 'bg-brand-500' : 'bg-border'
              }`}
              role="switch"
              aria-checked={yearly}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${
                  yearly ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
            <span className={`text-sm font-medium ${yearly ? 'text-foreground' : 'text-muted-foreground'}`}>
              Yearly
            </span>
            {savingsPct > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold">
                Save {savingsPct}%
              </span>
            )}
          </div>
        </motion.div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* ── Free Plan ── */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative rounded-2xl border border-border bg-card p-8 flex flex-col"
          >
            <div className="mb-6">
              <h3 className="text-xl font-bold mb-1">{freePlan.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{freePlan.description}</p>
              <div className="flex items-end gap-2">
                <span className="text-5xl font-extrabold">₹0</span>
                <span className="text-muted-foreground pb-1">/ month</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Free forever. No credit card required.</p>
            </div>

            <Link
              href="/signup"
              className="w-full py-3 rounded-xl border-2 border-border hover:border-brand-500/50 hover:bg-brand-500/5 text-center font-semibold text-sm transition-all duration-200 mb-6"
            >
              {freePlan.cta}
            </Link>

            <div className="space-y-0.5 flex-1">
              {COMPARISON_FEATURES.map((f) => (
                <FeatureRow key={f.label} label={f.label} value={f.free} />
              ))}
            </div>
          </motion.div>

          {/* ── Premium Plan ── */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative rounded-2xl overflow-hidden flex flex-col"
          >
            {/* Gradient border */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-brand-500 via-violet-500 to-purple-500 p-[1.5px]">
              <div className="h-full w-full rounded-2xl bg-card" />
            </div>

            <div className="relative z-10 p-8 flex flex-col h-full">
              {/* Most popular badge */}
              <div className="absolute -top-0 right-6">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-b-lg bg-brand-gradient text-white text-xs font-semibold shadow-brand-sm">
                  <Zap className="w-3 h-3" />
                  Most Popular
                </span>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-bold mb-1">{premiumPlan.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{premiumPlan.description}</p>
                <div className="flex items-end gap-2">
                  <motion.span
                    key={yearly ? 'yearly' : 'monthly'}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl font-extrabold gradient-text"
                  >
                    ₹{yearly ? premiumYearly : premiumMonthly}
                  </motion.span>
                  <span className="text-muted-foreground pb-1">/ month</span>
                </div>
                {yearly && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs text-emerald-500 mt-1 font-medium"
                  >
                    ₹{premiumPlan.yearlyPrice} billed annually — saves ₹{(premiumMonthly * 12) - premiumPlan.yearlyPrice}/yr
                  </motion.p>
                )}
                {!yearly && (
                  <p className="text-xs text-muted-foreground mt-1">Cancel anytime.</p>
                )}
              </div>

              <Link
                href="/signup?plan=premium"
                className="w-full py-3 rounded-xl bg-brand-gradient text-white text-center font-semibold text-sm shadow-brand hover:shadow-brand-lg hover:scale-[1.02] transition-all duration-200 mb-6"
              >
                {premiumPlan.cta}
              </Link>

              <div className="space-y-0.5 flex-1">
                {COMPARISON_FEATURES.map((f) => (
                  <FeatureRow key={f.label} label={f.label} value={f.premium} />
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom guarantee */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-12 text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-sm text-muted-foreground">
            <span className="text-lg">🔒</span>
            7-day money-back guarantee on Premium. No questions asked.
          </div>
        </motion.div>
      </div>
    </section>
  );
}
