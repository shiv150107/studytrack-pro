'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  GraduationCap,
  Rocket,
  Medal,
  BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

// ─── Schema ──────────────────────────────────────────────────

const signupSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(60, 'Name too long'),
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
    class: z.string().min(1, 'Please select your class'),
    school: z.string().min(2, 'School name must be at least 2 characters').max(100, 'Name too long'),
    targetExam: z.string().min(1, 'Please select a target exam'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SignupForm = z.infer<typeof signupSchema>;

// ─── Options ─────────────────────────────────────────────────

const CLASS_OPTIONS = ['6', '7', '8', '9', '10', '11', '12'];

const TARGET_EXAM_OPTIONS = [
  'CBSE Board',
  'JEE Main',
  'JEE Advanced',
  'NEET',
  'UPSC',
  'CAT',
  'Other',
];

// ─── Animation Variants ──────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const step1ContainerVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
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

const heroItemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.12 + 0.3, duration: 0.5, ease: 'easeOut' as const },
  }),
};

// ─── Progress Steps ──────────────────────────────────────────

const steps = [
  { label: 'Account', fields: ['name', 'email', 'password', 'confirmPassword'] },
  { label: 'Profile', fields: ['class', 'school', 'targetExam'] },
];

// ─── Google SVG Icon ─────────────────────────────────────────

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

// ─── Hero Stats ──────────────────────────────────────────────

const heroStats = [
  { icon: GraduationCap, value: '50K+', label: 'Active Students', color: 'text-indigo-300' },
  { icon: Rocket, value: '94%', label: 'Goal Achievement Rate', color: 'text-violet-300' },
  { icon: Medal, value: '12K+', label: 'Exam Toppers', color: 'text-purple-300' },
  { icon: BarChart3, value: '3.2M+', label: 'Study Hours Tracked', color: 'text-pink-300' },
];

// ─── Component ───────────────────────────────────────────────

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const supabase = createClient();

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
  });

  const password = watch('password', '');

  // Password strength helpers
  const passwordChecks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
  };

  const handleNext = async () => {
    const stepFields = steps[step].fields as (keyof SignupForm)[];
    const valid = await trigger(stepFields);
    if (valid) setStep(1);
  };

  const onSubmit = async (data: SignupForm) => {
    setIsLoading(true);
    try {
      // 1. Create auth user
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            name: data.name,
            class: data.class,
            school: data.school,
            target_exam: data.targetExam,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signUpError) {
        if (signUpError.message.includes('already registered')) {
          toast.error('An account with this email already exists. Please log in.');
        } else {
          toast.error(signUpError.message);
        }
        return;
      }

      if (!authData.user) {
        toast.error('Failed to create account. Please try again.');
        return;
      }

      // 2. Insert profile into profiles table
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: authData.user.id,
        email: data.email,
        name: data.name,
        class: data.class,
        school: data.school,
        target_exam: data.targetExam,
        daily_study_goal: 5,
        plan: 'free',
        role: 'student',
        xp: 0,
        level: 1,
        coins: 100,
        streak: 0,
        longest_streak: 0,
        cbse_mode_enabled: data.targetExam === 'CBSE Board',
        notifications_enabled: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        // Don't block signup — profile may be created via trigger
      }

      // 3. Check if email confirmation is required
      if (authData.session) {
        toast.success('Account created! Welcome to StudyTrack Pro 🎉');
        router.push('/dashboard');
        router.refresh();
      } else {
        toast.success(
          'Account created! Please check your email to confirm your address.',
          { duration: 8000 }
        );
        router.push('/login');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setIsGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });
      if (error) {
        toast.error('Failed to connect with Google. Please try again.');
        setIsGoogleLoading(false);
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* ── Left Hero Panel ── */}
      <div className="relative hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-700 via-purple-700 to-fuchsia-700 p-12">
        {/* Texture & blobs */}
        <div className="absolute inset-0 bg-dots opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30" />
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute top-1/3 right-0 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

        <motion.div
          className="relative z-10"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-14">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">StudyTrack Pro</span>
          </div>

          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Start your journey
            <br />
            <span className="text-white/75">to the top.</span>
          </h1>
          <p className="text-white/70 text-base mb-10 leading-relaxed">
            Create your free account and get a personalized AI study plan in minutes.
          </p>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4">
            {heroStats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={i}
                  custom={i}
                  variants={heroItemVariants}
                  initial="hidden"
                  animate="visible"
                  className="rounded-xl bg-white/10 backdrop-blur-sm ring-1 ring-white/20 p-4"
                >
                  <Icon className={`h-5 w-5 ${stat.color} mb-2`} />
                  <div className="text-xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-white/60">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Bottom blurb */}
        <motion.div
          className="relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        >
          <div className="rounded-2xl bg-white/10 backdrop-blur-sm ring-1 ring-white/20 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 text-white text-sm font-bold">
                P
              </div>
              <div>
                <p className="text-white/85 text-sm leading-relaxed">
                  &quot;I went from 450 to 620 in NEET in 6 months using StudyTrack Pro&apos;s spaced repetition system.&quot;
                </p>
                <p className="text-white/50 text-xs mt-1.5">— Priya K., NEET 2024 Qualifier</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="flex w-full lg:w-7/12 xl:w-1/2 flex-col items-center justify-center px-6 py-10 sm:px-12 overflow-y-auto">
        <motion.div
          className="w-full max-w-md"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Mobile logo */}
          <motion.div variants={itemVariants} className="flex items-center gap-2 mb-6 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
              <BookOpen className="h-4 w-4 text-primary" />
            </div>
            <span className="text-lg font-bold gradient-text">StudyTrack Pro</span>
          </motion.div>

          {/* Header */}
          <motion.div variants={itemVariants} className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Free forever · No credit card</span>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-1.5">Create your account</h2>
            <p className="text-muted-foreground text-sm">
              Already have one?{' '}
              <Link href="/login" className="text-primary font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </motion.div>

          {/* Step indicator */}
          <motion.div variants={itemVariants} className="flex gap-2 mb-6">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2 flex-1">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${
                    i <= step
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {i < step ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
                </div>
                <span className={`text-xs font-medium ${i <= step ? 'text-primary' : 'text-muted-foreground'}`}>
                  {s.label}
                </span>
                {i < steps.length - 1 && (
                  <div className={`h-0.5 flex-1 rounded transition-all ${i < step ? 'bg-primary' : 'bg-border'}`} />
                )}
              </div>
            ))}
          </motion.div>

          {/* Google OAuth */}
          <motion.div variants={itemVariants}>
            <button
              type="button"
              onClick={handleGoogleSignup}
              disabled={isGoogleLoading || isLoading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-muted hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGoogleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
              Continue with Google
            </button>
          </motion.div>

          {/* Divider */}
          <motion.div variants={itemVariants} className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-3 text-muted-foreground tracking-wider">or fill in your details</span>
            </div>
          </motion.div>

          {/* Multi-step Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.div
                  key="step-0"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                  className="space-y-4"
                >
                  {/* Full Name */}
                  <motion.div variants={itemVariants} className="space-y-1.5">
                    <label htmlFor="name" className="text-sm font-medium text-foreground">Full Name</label>
                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Rahul Sharma"
                      {...register('name')}
                      className="flex h-11 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-invalid:border-destructive"
                      aria-invalid={!!errors.name}
                    />
                    <AnimatePresence>
                      {errors.name && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs text-destructive">
                          {errors.name.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Email */}
                  <motion.div variants={itemVariants} className="space-y-1.5">
                    <label htmlFor="email" className="text-sm font-medium text-foreground">Email Address</label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      {...register('email')}
                      className="flex h-11 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-invalid:border-destructive"
                      aria-invalid={!!errors.email}
                    />
                    <AnimatePresence>
                      {errors.email && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs text-destructive">
                          {errors.email.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Password */}
                  <motion.div variants={itemVariants} className="space-y-1.5">
                    <label htmlFor="password" className="text-sm font-medium text-foreground">Password</label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Min. 8 characters"
                        {...register('password')}
                        className="flex h-11 w-full rounded-xl border border-border bg-background px-4 py-2.5 pr-11 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-invalid:border-destructive"
                        aria-invalid={!!errors.password}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={showPassword ? 'Hide' : 'Show'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    {/* Password strength */}
                    {password.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-1.5 pt-1"
                      >
                        <div className="flex gap-1">
                          {[...Array(3)].map((_, i) => (
                            <div
                              key={i}
                              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                                Object.values(passwordChecks).filter(Boolean).length > i
                                  ? Object.values(passwordChecks).filter(Boolean).length === 1
                                    ? 'bg-red-500'
                                    : Object.values(passwordChecks).filter(Boolean).length === 2
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-500'
                                  : 'bg-muted'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          {[
                            { check: passwordChecks.length, label: '8+ characters' },
                            { check: passwordChecks.uppercase, label: 'One uppercase letter' },
                            { check: passwordChecks.number, label: 'One number' },
                          ].map(({ check, label }) => (
                            <div key={label} className={`flex items-center gap-1.5 text-xs transition-colors ${check ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                              <CheckCircle2 className={`h-3 w-3 ${check ? 'opacity-100' : 'opacity-30'}`} />
                              {label}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    <AnimatePresence>
                      {errors.password && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs text-destructive">
                          {errors.password.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Confirm Password */}
                  <motion.div variants={itemVariants} className="space-y-1.5">
                    <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">Confirm Password</label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={showConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Repeat your password"
                        {...register('confirmPassword')}
                        className="flex h-11 w-full rounded-xl border border-border bg-background px-4 py-2.5 pr-11 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-invalid:border-destructive"
                        aria-invalid={!!errors.confirmPassword}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={showConfirm ? 'Hide' : 'Show'}
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <AnimatePresence>
                      {errors.confirmPassword && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs text-destructive">
                          {errors.confirmPassword.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Next button */}
                  <motion.div variants={itemVariants} className="pt-1">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-all hover:shadow-lg hover:shadow-primary/35 hover:from-indigo-500 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </motion.div>
                </motion.div>
              )}

              {step === 1 && (
                <motion.div
                  key="step-1"
                  variants={step1ContainerVariants}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
                  className="space-y-4"
                >
                  {/* Class */}
                  <motion.div variants={itemVariants} className="space-y-1.5">
                    <label htmlFor="class" className="text-sm font-medium text-foreground">Class</label>
                    <select
                      id="class"
                      {...register('class')}
                      className="flex h-11 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-invalid:border-destructive"
                      aria-invalid={!!errors.class}
                    >
                      <option value="">Select your class</option>
                      {CLASS_OPTIONS.map((c) => (
                        <option key={c} value={c}>Class {c}</option>
                      ))}
                    </select>
                    <AnimatePresence>
                      {errors.class && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs text-destructive">
                          {errors.class.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* School */}
                  <motion.div variants={itemVariants} className="space-y-1.5">
                    <label htmlFor="school" className="text-sm font-medium text-foreground">School / College / Institute</label>
                    <input
                      id="school"
                      type="text"
                      autoComplete="organization"
                      placeholder="Delhi Public School, RK Puram"
                      {...register('school')}
                      className="flex h-11 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-invalid:border-destructive"
                      aria-invalid={!!errors.school}
                    />
                    <AnimatePresence>
                      {errors.school && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs text-destructive">
                          {errors.school.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Target Exam */}
                  <motion.div variants={itemVariants} className="space-y-1.5">
                    <label htmlFor="targetExam" className="text-sm font-medium text-foreground">Target Exam</label>
                    <select
                      id="targetExam"
                      {...register('targetExam')}
                      className="flex h-11 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-invalid:border-destructive"
                      aria-invalid={!!errors.targetExam}
                    >
                      <option value="">Select your target exam</option>
                      {TARGET_EXAM_OPTIONS.map((exam) => (
                        <option key={exam} value={exam}>{exam}</option>
                      ))}
                    </select>
                    <AnimatePresence>
                      {errors.targetExam && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs text-destructive">
                          {errors.targetExam.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Terms notice */}
                  <motion.p variants={itemVariants} className="text-xs text-muted-foreground">
                    By creating an account, you agree to our{' '}
                    <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
                  </motion.p>

                  {/* Buttons */}
                  <motion.div variants={itemVariants} className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition-all hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="flex h-11 flex-[2] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-all hover:shadow-lg hover:from-indigo-500 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          Create Account
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* Trust */}
          <motion.div
            variants={itemVariants}
            className="mt-6 flex items-center justify-center gap-4 text-xs text-muted-foreground"
          >
            {['SSL Secured', 'Free Forever', 'No Spam'].map((b) => (
              <div key={b} className="flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                {b}
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
