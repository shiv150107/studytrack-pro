'use client';

import React, { useEffect, useRef } from 'react';
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ProgressRingProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  className?: string;
  children?: React.ReactNode;
  animate?: boolean;
  label?: string;
  showValue?: boolean;
  valueSuffix?: string;
}

export function ProgressRing({
  value,
  size = 120,
  strokeWidth = 8,
  color = 'url(#ringGradient)',
  trackColor,
  className,
  children,
  animate = true,
  label,
  showValue = false,
  valueSuffix = '%',
}: ProgressRingProps) {
  const clampedValue = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedValue / 100) * circumference;

  const ref = useRef<SVGCircleElement>(null);
  const motionValue = useMotionValue(circumference);
  const spring = useSpring(motionValue, { duration: 1200, bounce: 0 });
  const inView = useInView(ref as React.RefObject<Element>, { once: true });

  useEffect(() => {
    if (inView && animate) {
      motionValue.set(strokeDashoffset);
    }
  }, [inView, animate, strokeDashoffset, motionValue]);

  useEffect(() => {
    return spring.on('change', (v) => {
      if (ref.current) {
        ref.current.style.strokeDashoffset = String(v);
      }
    });
  }, [spring]);

  const uniqueId = `ringGradient-${Math.random().toString(36).substr(2, 9)}`;
  const gradientColor = color === 'url(#ringGradient)' ? `url(#${uniqueId})` : color;

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <defs>
          <linearGradient id={uniqueId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>

        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor ?? 'hsl(var(--muted))'}
          strokeWidth={strokeWidth}
        />

        {/* Progress */}
        <circle
          ref={ref}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={gradientColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animate ? circumference : strokeDashoffset}
          style={{ transition: animate ? undefined : 'none' }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children ?? (
          showValue && (
            <div className="flex flex-col items-center">
              <span className="text-lg font-bold text-foreground">
                {Math.round(clampedValue)}{valueSuffix}
              </span>
              {label && (
                <span className="text-xs text-muted-foreground mt-0.5">{label}</span>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}
