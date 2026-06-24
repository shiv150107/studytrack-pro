import Link from 'next/link';
import { BookOpen, Mail } from 'lucide-react';
import LandingNav from '@/components/landing/LandingNav';
import HeroSection from '@/components/landing/HeroSection';
import StatsSection from '@/components/landing/StatsSection';
import FeaturesSection from '@/components/landing/FeaturesSection';
import TestimonialsSection from '@/components/landing/TestimonialsSection';
import PricingSection from '@/components/landing/PricingSection';
import FAQSection from '@/components/landing/FAQSection';

function GithubIcon() {
  return (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-[#050510] text-slate-100 selection:bg-indigo-500/30">
      {/* Navigation Header */}
      <LandingNav />

      {/* Main Content Sections */}
      <main className="flex-grow pt-16">
        <HeroSection />
        <StatsSection />
        <FeaturesSection />
        <TestimonialsSection />
        <PricingSection />
        <FAQSection />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#03030b] text-slate-400 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-12 md:gap-8">
            {/* Branding Column */}
            <div className="md:col-span-2 space-y-6">
              <Link href="/" className="flex items-center gap-2.5 group">
                <div className="relative w-8 h-8">
                  <div className="absolute inset-0 rounded-lg bg-brand-gradient opacity-90 group-hover:opacity-100 transition-opacity animate-glow" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-white" strokeWidth={2.5} />
                  </div>
                </div>
                <span className="font-bold text-lg tracking-tight text-white">
                  Study<span className="gradient-text">Track</span> Pro
                </span>
              </Link>
              <p className="max-w-sm text-sm text-slate-400 leading-relaxed">
                StudyTrack Pro is an AI-powered study planner designed to help Indian students track study hours, manage chapters, plan revisions, and ace board and entrance exams.
              </p>
              <div className="flex items-center gap-4">
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center hover:border-brand-500/50 hover:bg-brand-500/10 hover:text-white transition-all duration-300"
                >
                  <TwitterIcon />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center hover:border-brand-500/50 hover:bg-brand-500/10 hover:text-white transition-all duration-300"
                >
                  <LinkedinIcon />
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center hover:border-brand-500/50 hover:bg-brand-500/10 hover:text-white transition-all duration-300"
                >
                  <GithubIcon />
                </a>
                <a
                  href="mailto:support@studytrack.pro"
                  className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center hover:border-brand-500/50 hover:bg-brand-500/10 hover:text-white transition-all duration-300"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Product Links */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Product</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="#features" className="hover:text-white transition-colors">Features</a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition-colors">FAQs</a>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
                </li>
                <li>
                  <Link href="/signup" className="hover:text-white transition-colors">Sign Up</Link>
                </li>
              </ul>
            </div>

            {/* Resources Links */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Resources</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/blog" className="hover:text-white transition-colors">Study Blog</Link>
                </li>
                <li>
                  <Link href="/cbse-mode" className="hover:text-white transition-colors">CBSE Syllabus</Link>
                </li>
                <li>
                  <Link href="/topper-tips" className="hover:text-white transition-colors">Topper Guides</Link>
                </li>
                <li>
                  <Link href="/help" className="hover:text-white transition-colors">Help Center</Link>
                </li>
              </ul>
            </div>

            {/* Legal Links */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Legal</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                </li>
                <li>
                  <Link href="/refunds" className="hover:text-white transition-colors">Refund Policy</Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 mt-16 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <p>
              &copy; {new Date().getFullYear()} StudyTrack Pro. All rights reserved.
            </p>
            <p className="flex items-center gap-1">
              Made with <span className="text-red-500">&hearts;</span> for students across India.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
