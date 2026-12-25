import type { ReactNode } from 'react';
import type { StatusTone } from '@/types';
import { Badge } from '@/components/ui/Badge';

export function StatusBadge({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <Badge tone={tone} withDot>
      {children}
    </Badge>
  );
}
