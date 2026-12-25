import type { ReactNode } from 'react';
import { Card, CardHeader } from '@/components/ui/Card';

export interface ChartCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  headingId?: string;
  children: ReactNode;
  className?: string;
  footer?: ReactNode;
}

export function ChartCard({
  title,
  description,
  action,
  icon,
  headingId,
  children,
  className,
  footer,
}: ChartCardProps) {
  return (
    <Card className={className}>
      <CardHeader
        title={title}
        description={description}
        action={action}
        icon={icon}
        headingId={headingId}
      />
      <div className="px-5 py-4">{children}</div>
      {footer ? <div className="border-t border-line px-5 py-3">{footer}</div> : null}
    </Card>
  );
}
