'use client';

import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

/* ─── Testimonial data ─── */
const TESTIMONIALS = [
  {
    id: 1,
    name: 'Aditya Mehta',
    class: 'Class 12 — Science',
    school: 'DPS R.K. Puram, New Delhi',
    avatar: { initials: 'AM', color: 'from-brand-500 to-violet-500' },
    rating: 5,
    quote:
      'StudyTrack Pro is the reason I scored 96% in CBSE Boards. The AI planner built my entire revision schedule in 10 seconds and the streak system kept me going even on bad days. I went from studying 2 hours a day to 5+ hours consistently.',
    subject: 'Scored 96% in CBSE 2026',
    improvement: '+29%',
  },
  {
    id: 2,
    name: 'Sneha Patel',
    class: 'Class 11 — Commerce',
    school: 'Ahmedabad International School',
    avatar: { initials: 'SP', color: 'from-pink-500 to-rose-500' },
    rating: 5,
    quote:
      "The chapter tracker changed everything for me. I used to forget what I'd studied and what was left. Now I can see exactly where I stand in every subject. The AI doubt solver saved me hours of YouTube searching every week.",
    subject: 'Accountancy & Economics Topper',
    improvement: '+22%',
  },
  {
    id: 3,
    name: 'Rohan Gupta',
    class: 'JEE Aspirant',
    school: 'FIITJEE, Kolkata',
    avatar: { initials: 'RG', color: 'from-emerald-500 to-teal-500' },
    rating: 5,
    quote:
      "Preparing for JEE with 3 subjects and 30+ chapters each felt impossible to organize. StudyTrack Pro's CBSE mode + AI planner mapped my entire JEE prep in one evening. The burnout detector is genius — it told me to rest before I even felt it.",
    subject: 'JEE Main 2026 — 99.2 percentile',
    improvement: '+41%',
  },
  {
    id: 4,
    name: 'Priya Krishnan',
    class: 'Class 10 — CBSE',
    school: 'Kendriya Vidyalaya, Bengaluru',
    avatar: { initials: 'PK', color: 'from-amber-500 to-yellow-500' },
    rating: 5,
    quote:
      "My parents could actually see my progress because I shared the PDF report! The gamification is super fun — I got addicted to maintaining my streak. Went from 68% to 89% in Pre-Board exams and I wasn't even trying that hard.",
    subject: 'Pre-Board: 68% → 89%',
    improvement: '+21%',
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

function GradientAvatar({ initials, color }: { initials: string; color: string }) {
  return (
    <div
      className={`w-12 h-12 rounded-full bg-gradient-to-br ${color} flex items-center justify-center text-white font-bold text-sm shadow-brand`}
    >
      {initials}
    </div>
  );
}

export default function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const prev = () => setCurrent((c) => (c - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const next = () => setCurrent((c) => (c + 1) % TESTIMONIALS.length);

  const testimonial = TESTIMONIALS[current];

  return (
    <section className="py-24 sm:py-32 bg-muted/30 dark:bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-3 py-1 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-500 dark:text-brand-400 text-sm font-medium mb-4">
            ❤️ Student Stories
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Toppers <span className="gradient-text">Love It</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Real stories from real students who transformed their grades with StudyTrack Pro.
          </p>
        </motion.div>

        {/* ── Featured large testimonial ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative mb-12"
        >
          <div className="relative rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-500/5 via-background to-violet-500/5 p-8 sm:p-12 overflow-hidden">
            {/* Quote icon */}
            <div className="absolute top-6 right-8 text-brand-500/10">
              <Quote className="w-24 h-24" />
            </div>

            <div className="relative z-10">
              <div className="flex items-start gap-4 sm:gap-6">
                <div className="hidden sm:block">
                  <GradientAvatar {...testimonial.avatar} />
                </div>
                <div className="flex-1 min-w-0">
                  {/* Rating */}
                  <StarRating count={testimonial.rating} />

                  {/* Quote */}
                  <motion.blockquote
                    key={current}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="mt-4 text-lg sm:text-xl text-foreground leading-relaxed font-medium"
                  >
                    &quot;{testimonial.quote}&quot;
                  </motion.blockquote>

                  {/* Author */}
                  <motion.div
                    key={`author-${current}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="mt-6 flex flex-wrap items-center gap-4"
                  >
                    <div className="sm:hidden">
                      <GradientAvatar {...testimonial.avatar} />
                    </div>
                    <div>
                      <div className="font-semibold text-foreground">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.class}</div>
                      <div className="text-xs text-muted-foreground">{testimonial.school}</div>
                    </div>
                    <div className="ml-auto flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground">{testimonial.subject}</div>
                        <div className="text-lg font-bold text-emerald-500">{testimonial.improvement}</div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={prev}
              className="w-10 h-10 rounded-full border border-border hover:border-brand-500/50 hover:bg-brand-500/10 flex items-center justify-center text-muted-foreground hover:text-brand-500 transition-all duration-200"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Dots */}
            <div className="flex gap-2">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === current ? 'bg-brand-500 w-6' : 'bg-border w-2 hover:bg-brand-500/50'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={next}
              className="w-10 h-10 rounded-full border border-border hover:border-brand-500/50 hover:bg-brand-500/10 flex items-center justify-center text-muted-foreground hover:text-brand-500 transition-all duration-200"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>

        {/* ── Grid of remaining cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
          {TESTIMONIALS.map((t, i) => (
            <motion.button
              key={t.id}
              onClick={() => setCurrent(i)}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
              className={`text-left p-5 rounded-2xl border transition-all duration-300 ${
                i === current
                  ? 'border-brand-500/40 bg-brand-500/5 shadow-brand-sm'
                  : 'border-border/60 bg-card hover:border-brand-500/30 hover:bg-accent/50'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <GradientAvatar {...t.avatar} />
                <div>
                  <div className="text-sm font-semibold text-foreground">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.class}</div>
                </div>
              </div>
              <StarRating count={t.rating} />
              <p className="mt-2 text-xs text-muted-foreground line-clamp-3">&quot;{t.quote}&quot;</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{t.subject}</span>
                <span className="text-sm font-bold text-emerald-500">{t.improvement}</span>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Trust bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground"
        >
          {[
            '⭐ 4.9/5 on App Store',
            '🏆 #1 Study App in India',
            '📱 50K+ Downloads',
            '✅ Verified Student Reviews',
          ].map((badge) => (
            <span
              key={badge}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-border bg-card text-xs font-medium"
            >
              {badge}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
