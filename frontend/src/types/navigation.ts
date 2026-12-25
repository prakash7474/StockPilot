import type { IconName } from '@/components/ui/Icon';

export interface NavItem {
  label: string;
  to: string;
  icon: IconName;
  description: string;
  /** Sprint in which the real page will be delivered. Omitted for Overview. */
  sprint?: number;
  /** True for the dashboard index route so it is only active on exact match. */
  end?: boolean;
}

export type StatusTone = 'neutral' | 'primary' | 'success' | 'warning' | 'critical' | 'info';

export type DateRange = 7 | 14 | 30;
