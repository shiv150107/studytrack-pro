'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Loader2,
  ArrowLeft,
  Mail,
  CheckCircle,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

// ─── Schema ──────────────────────────────────────────────────

const schema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type ForgotPasswordForm = z.infer<typeof schema>;

// ─── Animation Variants ──────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

const successVariants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

// ─── Component ───────────────────────────────────────────────

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [sentToEmail, setSentToEmail] = useState('');

  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: ForgotPasswordForm) => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
      });

      if (error) {
        // Don't reveal whether email exists — always show success for security
        if (!error.message.includes('rate limit')) {
          console.error('Reset error:', error);
        }
        if (error.message.toLowerCase().includes('rate limit')) {
          toast.error('Too many requests. Please wait a few minutes before trying again.');
          return;
        }
      }

      // Show success regardless of whether email exists (security best practice)
      setSentToEmail(data.email);
      setEmailSent(true);
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
      {/* Background decoration */}
      <div className="absolute inset-0 hero-bg pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <motion.div
          className="flex justify-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20 transition-all group-hover:bg-primary/15">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <span className="text-xl font-bold gradient-text">StudyTrack Pro</span>
          </Link>
        </motion.div>

        {/* Card */}
        <motion.div
          className="rounded-2xl border border-border bg-card shadow-xl shadow-black/5 overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <AnimatePresence mode="wait">
            {!emailSent ? (
              /* ── Request Form ── */
              <motion.div
                key="form"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                className="p-8"
              >
                {/* Icon */}
                <motion.div variants={itemVariants} className="flex justify-center mb-6">
                  <div className="relative">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-violet-500/20 ring-1 ring-primary/20">
                      <KeyRound className="h-7 w-7 text-primary" />
                    </div>
                    <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                      <Sparkles className="h-2.5 w-2.5 text-white" />
                    </div>
                  </div>
                </motion.div>

                {/* Heading */}
                <motion.div variants={itemVariants} className="text-center mb-8">
                  <h1 className="text-2xl font-bold text-foreground mb-2">Reset your password</h1>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Enter the email address associated with your account and we&apos;ll send you a secure link to reset your password.
                  </p>
                </motion.div>

                {/* Form */}
                <motion.form
                  variants={containerVariants}
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-5"
                  noValidate
                >
                  <motion.div variants={itemVariants} className="space-y-1.5">
                    <label htmlFor="email" className="text-sm font-medium text-foreground">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        {...register('email')}
                        className="flex h-11 w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-invalid:border-destructive"
                        aria-invalid={!!errors.email}
                      />
                    </div>
                    <AnimatePresence>
                      {errors.email && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="text-xs text-destructive"
                        >
                          {errors.email.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-all hover:shadow-lg hover:shadow-primary/35 hover:from-indigo-500 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending link...
                        </>
                      ) : (
                        <>
                          <Mail className="h-4 w-4" />
                          Send reset link
                        </>
                      )}
                    </button>
                  </motion.div>
                </motion.form>

                {/* Back to login */}
                <motion.div variants={itemVariants} className="mt-6 text-center">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                    Back to sign in
                  </Link>
                </motion.div>
              </motion.div>
            ) : (
              /* ── Success State ── */
              <motion.div
                key="success"
                variants={successVariants}
                initial="hidden"
                animate="visible"
                className="p-8 text-center"
              >
                {/* Animated checkmark */}
                <motion.div
                  className="flex justify-center mb-6"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
                >
                  <div className="relative">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-green-500/20 ring-1 ring-emerald-500/30">
                      <CheckCircle className="h-10 w-10 text-emerald-500" />
                    </div>
                    {/* Ripple effect */}
                    <motion.div
                      className="absolute inset-0 rounded-full bg-emerald-500/10"
                      animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mb-6"
                >
                  <h2 className="text-2xl font-bold text-foreground mb-3">Check your email</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    We&apos;ve sent a password reset link to
                  </p>
                  <p className="mt-1 font-semibold text-foreground text-sm">
                    {sentToEmail}
                  </p>
                </motion.div>

                {/* Steps */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  className="rounded-xl bg-muted/50 border border-border p-4 text-left mb-6"
                >
                  <p className="text-xs font-semibold text-foreground mb-3">Next steps:</p>
                  <ol className="space-y-2">
                    {[
                      'Open the email from StudyTrack Pro',
                      'Click the "Reset Password" button',
                      'Create your new strong password',
                    ].map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary text-[10px] font-bold mt-0.5">
                          {i + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </motion.div>

                {/* Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55 }}
                  className="space-y-3"
                >
                  <p className="text-xs text-muted-foreground">
                    Didn&apos;t receive the email? Check your spam folder, or{' '}
                    <button
                      onClick={() => setEmailSent(false)}
                      className="text-primary hover:underline font-medium"
                    >
                      try again
                    </button>
                    .
                  </p>

                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                    Back to sign in
                  </Link>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Footer note */}
        <motion.p
          className="text-center text-xs text-muted-foreground mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          Need help?{' '}
          <Link href="mailto:support@studytrackpro.app" className="text-primary hover:underline">
            Contact support
          </Link>
        </motion.p>
      </div>
    </div>
  );
}
