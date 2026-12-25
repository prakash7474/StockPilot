/**
 * Shared design tokens that are needed in JavaScript (charts, inline styles).
 * Tailwind theme tokens live in tailwind.config.ts and cover most styling.
 */

export const chartTokens = {
  primary: '#1f6850',
  grid: '#e6e3da',
  axisText: '#5f6d67',
  tooltipBorder: '#e6e3da',
  tooltipSurface: '#ffffff',
} as const;

export const healthColors: Record<'healthy' | 'at-risk' | 'low' | 'critical', string> = {
  healthy: '#1f8a5b',
  'at-risk': '#d99a2b',
  low: '#c26a1b',
  critical: '#c2453f',
};

export const layoutTokens = {
  sidebarWidth: '16rem',
  sidebarCollapsedWidth: '4.75rem',
  topbarHeight: '4rem',
} as const;
