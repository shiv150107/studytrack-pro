'use client';

import React from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Plan } from '@/types';

interface PremiumGateProps {
  children: React.ReactNode;
  feature?: string;
  plan: Plan;
  className?: string;
  onUpgrade?: () => void;
}

export function PremiumGate({
  children,
  feature,
  plan,
  className,
  onUpgrade,
}: PremiumGateProps) {
  if (plan === 'premium') {
    return <>{children}</>;
  }

  return (
    <div className={cn('relative', className)}>
      {/* Blurred content */}
      <div className="select-none pointer-events-none" aria-hidden="true">
        <div className="blur-[3px] opacity-60 saturate-50">
          {children}
        </div>
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="glass rounded-2xl p-6 text-center shadow-xl border border-primary/20 max-w-xs mx-auto"
        >
          <div className="flex justify-center mb-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30">
              <Lock className="h-5 w-5 text-white" />
            </div>
          </div>
          <h3 className="text-sm font-semibold text-foreground mb-1">
            Premium Feature
          </h3>
          {feature && (
            <p className="text-xs text-muted-foreground mb-4">
              {feature} is only available on Premium.
            </p>
          )}
          {!feature && (
            <p className="text-xs text-muted-foreground mb-4">
              Upgrade to Premium to unlock this feature.
            </p>
          )}
          <button
            onClick={onUpgrade}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 hover:shadow-indigo-500/40 hover:scale-105"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Upgrade to Premium
          </button>
        </motion.div>
      </div>
    </div>
  );
}
