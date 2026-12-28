import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { cn } from '@/utils/cn';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
  titleAs?: 'p' | 'h1' | 'h2' | 'h3';
}

export function EmptyState({
  icon = 'inbox',
  title,
  description,
  action,
  compact = false,
  className,
  titleAs = 'p',
}: EmptyStateProps) {
  const TitleTag = titleAs;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'gap-2 px-4 py-6' : 'gap-3 rounded-card border border-dashed border-line bg-surface px-6 py-12',
        className,
      )}
    >
      <span
        className={cn(
          'flex items-center justify-center rounded-full bg-canvas text-ink-subtle',
          compact ? 'h-9 w-9' : 'h-12 w-12',
        )}
      >
        <Icon name={icon} className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
      </span>
      <div>
        <TitleTag
          className={cn('font-semibold text-ink', compact ? 'text-sm' : 'text-base')}
        >
          {title}
        </TitleTag>
        {description ? (
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
