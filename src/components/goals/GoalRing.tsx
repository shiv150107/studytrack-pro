'use client';

import { useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';

interface GoalRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  value?: string;
  shouldAnimate?: boolean;
  showLabel?: boolean;
}

function lightenColor(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function GoalRing({
  percentage,
  size = 120,
  strokeWidth = 10,
  color = '#6366f1',
  label,
  value,
  shouldAnimate = true,
  showLabel = true,
}: GoalRingProps) {
  const clampedPct = Math.min(100, Math.max(0, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Use a stable unique id based on size+color
  const idSuffix = `${size}-${color.replace('#', '')}`;
  const gradientId = `rg-${idSuffix}`;

  const motionPct = useMotionValue(0);
  const dashOffset = useTransform(
    motionPct,
    [0, 100],
    [circumference, circumference - (circumference * clampedPct) / 100]
  );

  useEffect(() => {
    if (shouldAnimate) {
      animate(motionPct, clampedPct, { duration: 1.4, ease: 'easeOut' });
    } else {
      motionPct.set(clampedPct);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clampedPct, shouldAnimate]);

  const lighterColor = lightenColor(color, 40);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0" overflow="visible">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={lighterColor} />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>

        {/* Background track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          stroke="hsl(var(--muted))"
          strokeLinecap="round"
        />

        {/* Animated progress arc */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={{ strokeDashoffset: dashOffset }}
          transform={`rotate(-90 ${center} ${center})`}
          filter={`drop-shadow(0 0 6px ${color}80)`}
        />
      </svg>

      {showLabel && (
        <div className="relative flex flex-col items-center justify-center gap-0.5 text-center z-10">
          <span
            className="font-bold tabular-nums leading-none"
            style={{ fontSize: size < 80 ? 14 : size < 100 ? 16 : 22, color }}
          >
            {Math.round(clampedPct)}%
          </span>
          {value && (
            <span
              className="text-muted-foreground font-medium"
              style={{ fontSize: size < 80 ? 9 : 11 }}
            >
              {value}
            </span>
          )}
          {label && (
            <span
              className="text-muted-foreground/70 leading-tight"
              style={{ fontSize: size < 80 ? 8 : 10, maxWidth: size * 0.6 }}
            >
              {label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default GoalRing;
