'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import * as Accordion from '@radix-ui/react-accordion';
import { Plus } from 'lucide-react';

/* ─── FAQ data ─── */
const FAQS = [
  {
    q: 'Is StudyTrack Pro free to use?',
    a: 'Yes! StudyTrack Pro has a generous free plan that includes the study timer, chapter tracker, goal tracker, achievement badges, basic analytics, and 10 AI requests per day — forever. You can track up to 3 subjects and 30 chapters without paying anything. Premium unlocks unlimited everything and advanced AI features.',
  },
  {
    q: 'What is CBSE Mode?',
    a: 'CBSE Mode pre-loads the complete CBSE 2026–27 syllabus for Classes 9–12 across all subjects — Mathematics, Physics, Chemistry, Biology, English, Economics, Accountancy, and more. With one click, you can import your entire curriculum so you never have to manually add subjects or chapters again.',
  },
  {
    q: 'How does the AI Study Planner work?',
    a: 'Our AI analyses your current chapter completion status, your exam dates, how much time you study daily, and your weak areas. It then generates a personalized day-by-day study schedule that prioritizes weak chapters, builds in spaced revision, and automatically adapts if you skip a day. It\'s like having a personal academic coach available 24/7.',
  },
  {
    q: 'Can I track multiple subjects simultaneously?',
    a: 'Absolutely. On the Free plan, you can track up to 3 subjects with 30 chapters total. On Premium, you get unlimited subjects and chapters. You can add custom subjects with your own chapters, or use our CBSE mode to import standard syllabi instantly.',
  },
  {
    q: 'Does StudyTrack Pro work offline?',
    a: 'Core features like the study timer and reading your existing data work offline. However, AI features (planner, doubt solver, productivity coach) require an internet connection since they call our AI servers. We are working on a Progressive Web App (PWA) version with deeper offline support.',
  },
  {
    q: 'Is my study data secure and private?',
    a: 'Absolutely. All your data is encrypted at rest and in transit. We use Supabase with Row Level Security — meaning your data is completely isolated from other users. We never sell your data to third parties. You can export or delete all your data at any time from Settings.',
  },
  {
    q: 'Can I export my study data and progress reports?',
    a: 'Yes. Free users can export their data as CSV. Premium users can generate beautiful PDF progress reports with charts, subject breakdowns, and achievement summaries — perfect for sharing with parents or teachers. Excel (XLSX) exports are also available on Premium.',
  },
  {
    q: 'How does the gamification system work?',
    a: 'StudyTrack Pro has a full XP and levelling system. You earn XP for every study session, completed chapter, maintained streak, and achieved goal. XP fills your level bar — higher levels unlock exclusive badge frames and profile titles. Daily study streaks give bonus multipliers. You can compete on the class leaderboard (Free) or global leaderboard (Premium), and challenge friends to Study Battles where the most consistent studier wins coins and XP.',
  },
];

export default function FAQSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="faq" className="py-24 sm:py-32 bg-muted/30 dark:bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-block px-3 py-1 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-500 dark:text-brand-400 text-sm font-medium mb-4">
            ❓ Common Questions
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Frequently Asked{' '}
            <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Everything you need to know. Can&apos;t find your answer? Chat with our support team.
          </p>
        </motion.div>

        {/* Accordion */}
        <Accordion.Root type="single" collapsible className="space-y-3">
          {FAQS.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.07 }}
            >
              <Accordion.Item
                value={`item-${i}`}
                className="group rounded-2xl border border-border bg-card overflow-hidden transition-all duration-200 hover:border-brand-500/30 data-[state=open]:border-brand-500/40 data-[state=open]:shadow-brand-sm"
              >
                <Accordion.Header>
                  <Accordion.Trigger className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-sm font-semibold text-foreground hover:text-brand-500 transition-colors duration-200 group-data-[state=open]:text-brand-500">
                    <span>{faq.q}</span>
                    <Plus className="w-5 h-5 flex-shrink-0 text-muted-foreground group-data-[state=open]:rotate-45 group-data-[state=open]:text-brand-500 transition-all duration-300" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
                  <div className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border/50 pt-4">
                    {faq.a}
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            </motion.div>
          ))}
        </Accordion.Root>

        {/* Contact CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-center p-8 rounded-2xl border border-border bg-card"
        >
          <p className="text-lg font-semibold text-foreground mb-2">Still have questions?</p>
          <p className="text-sm text-muted-foreground mb-4">
            Our team is happy to help. Reach us via chat or email.
          </p>
          <a
            href="mailto:support@studytrack.pro"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-gradient shadow-brand-sm hover:shadow-brand hover:scale-105 transition-all duration-200"
          >
            Contact Support →
          </a>
        </motion.div>
      </div>
    </section>
  );
}
