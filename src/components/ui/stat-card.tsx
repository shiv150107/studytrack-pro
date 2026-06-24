'use client';

import React, { useEffect, useRef } from 'react';
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from './skeleton';

interface StatCardProps {
  title: string;
  value: number | string;
  change?: number;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon: React.ReactNode;
  color?: 'indigo' | 'violet' | 'purple' | 'emerald' | 'amber' | 'red' | 'blue' | 'pink';
  loading?: boolean;
  suffix?: string;
  prefix?: string;
  description?: string;
  className?: string;
}

const colorMap: Record<string, string> = {
  indigo: 'from-indigo-500 to-indigo-600',
  violet: 'from-violet-500 to-violet-600',
  purple: 'from-purple-500 to-purple-600',
  emerald: 'from-emerald-500 to-emerald-600',
  amber: 'from-amber-500 to-amber-600',
  red: 'from-red-500 to-red-600',
  blue: 'from-blue-500 to-blue-600',
  pink: 'from-pink-500 to-pink-600',
};

const glowMap: Record<string, string> = {
  indigo: 'shadow-indigo-500/20',
  violet: 'shadow-violet-500/20',
  purple: 'shadow-purple-500/20',
  emerald: 'shadow-emerald-500/20',
  amber: 'shadow-amber-500/20',
  red: 'shadow-red-500/20',
  blue: 'shadow-blue-500/20',
  pink: 'shadow-pink-500/20',
};

function AnimatedNumber({ value, suffix = '', prefix = '' }: { value: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { duration: 1200, bounce: 0.1 });
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (inView) {
      motionValue.set(value);
    }
  }, [inView, value, motionValue]);

  useEffect(() => {
    return spring.on('change', (v) => {
      if (ref.current) {
        ref.current.textContent = `${prefix}${Intl.NumberFormat('en-IN').format(Math.floor(v))}${suffix}`;
      }
    });
  }, [spring, prefix, suffix]);

  return (
    <span ref={ref}>
      {prefix}0{suffix}
    </span>
  );
}

export function StatCard({
  title,
  value,
  change,
  changeType = 'neutral',
  icon,
  color = 'indigo',
  loading = false,
  suffix = '',
  prefix = '',
  description,
  className,
}: StatCardProps) {
  const gradientClass = colorMap[color] ?? colorMap.indigo;
  const glowClass = glowMap[color] ?? glowMap.indigo;

  if (loading) {
    return (
      <div className={cn('stat-card glass rounded-2xl p-5', className)}>
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-12 w-12 rounded-xl" />
        </div>
      </div>
    );
  }

  const isNumeric = typeof value === 'number';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
      className={cn(
        'stat-card glass rounded-2xl p-5 cursor-default',
        `shadow-lg ${glowClass}`,
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-muted-foreground truncate">{title}</p>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-2xl font-bold tracking-tight text-foreground">
              {isNumeric ? (
                <AnimatedNumber value={value as number} prefix={prefix} suffix={suffix} />
              ) : (
                <span>{prefix}{value}{suffix}</span>
              )}
            </span>
          </div>
          {(change !== undefined || description) && (
            <div className="mt-1.5 flex items-center gap-1.5">
              {change !== undefined && (
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 text-xs font-medium',
                    changeType === 'increase' && 'text-emerald-600 dark:text-emerald-400',
                    changeType === 'decrease' && 'text-red-600 dark:text-red-400',
                    changeType === 'neutral' && 'text-muted-foreground'
                  )}
                >
                  {changeType === 'increase' && <TrendingUp className="h-3 w-3" />}
                  {changeType === 'decrease' && <TrendingDown className="h-3 w-3" />}
                  {changeType === 'neutral' && <Minus className="h-3 w-3" />}
                  {change > 0 ? '+' : ''}{change}%
                </span>
              )}
              {description && (
                <span className="text-xs text-muted-foreground truncate">{description}</span>
              )}
            </div>
          )}
        </div>

        <div
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg',
            gradientClass
          )}
        >
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
