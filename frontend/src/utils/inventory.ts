import type { RiskLevel, StatusTone, StockHealth, StockStatusMeta } from '@/types';

export const healthMeta: Record<StockHealth, StockStatusMeta> = {
  healthy: { label: 'Healthy', tone: 'success' },
  'at-risk': { label: 'At risk', tone: 'warning' },
  low: { label: 'Low stock', tone: 'warning' },
  critical: { label: 'Critical', tone: 'critical' },
};

export const riskMeta: Record<RiskLevel, StockStatusMeta> = {
  critical: { label: 'Critical risk', tone: 'critical' },
  high: { label: 'High risk', tone: 'critical' },
  medium: { label: 'Medium risk', tone: 'warning' },
  low: { label: 'Low risk', tone: 'neutral' },
};

export const toneTextClass: Record<StatusTone, string> = {
  neutral: 'text-ink-muted',
  primary: 'text-primary-700',
  success: 'text-success',
  warning: 'text-warning',
  critical: 'text-critical',
  info: 'text-info',
};

export const toneSoftSurfaceClass: Record<StatusTone, string> = {
  neutral: 'bg-canvas text-ink-muted',
  primary: 'bg-primary-50 text-primary-700',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  critical: 'bg-critical-soft text-critical',
  info: 'bg-info-soft text-info',
};
