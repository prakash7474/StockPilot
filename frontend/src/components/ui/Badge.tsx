import type { ReactNode } from 'react';
import type { StatusTone } from '@/types';
import { cn } from '@/utils/cn';

const toneClasses: Record<StatusTone, string> = {
  neutral: 'bg-canvas text-ink-muted border-line',
  primary: 'bg-primary-50 text-primary-700 border-primary-100',
  success: 'bg-success-soft text-success border-success/20',
  warning: 'bg-warning-soft text-warning border-warning/20',
  critical: 'bg-critical-soft text-critical border-critical/20',
  info: 'bg-info-soft text-info border-info/20',
};

export interface BadgeProps {
  tone?: StatusTone;
  children: ReactNode;
  className?: string;
  withDot?: boolean;
}

export function Badge({ tone = 'neutral', children, className, withDot = false }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium',
        toneClasses[tone],
        className,
      )}
    >
      {withDot ? <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
