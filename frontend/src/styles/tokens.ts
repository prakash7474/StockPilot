import type { StockHealth } from '@/types';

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

/** Isometric department box faces, shaded per stock health status. */
export const isoHealthColors: Record<StockHealth, { top: string; left: string; right: string }> = {
  healthy: { top: '#4aae80', left: '#1f8a5b', right: '#17704a' },
  'at-risk': { top: '#e9b44c', left: '#d99a2b', right: '#b37c1d' },
  low: { top: '#dd8f43', left: '#c26a1b', right: '#9c5313' },
  critical: { top: '#d76a63', left: '#c2453f', right: '#9c332e' },
};

/** Floor slab and label colours for the isometric store model. */
export const isoFloorColors = {
  top: '#fbfaf7',
  topHover: '#ffffff',
  topSelected: '#eaf4ef',
  left: '#e3ded1',
  right: '#eeeae1',
  leftSelected: '#d5e9df',
  rightSelected: '#e4f1ea',
  stroke: '#c9c3b4',
  strokeHover: '#2f7f61',
  strokeSelected: '#1a5440',
  guide: '#d8d3c6',
  shadow: '#1c2521',
  label: '#1c2521',
  labelSelected: '#14382c',
  labelMuted: '#5f6d67',
  labelAccent: '#1f6850',
} as const;

/** Neutral colours shared by the 2D floor plan and its selection states. */
export const planColors = {
  surface: '#fbfaf7',
  gridLine: 'rgba(28, 37, 33, 0.05)',
  selected: '#1a5440',
  label: '#14382c',
} as const;

/** Tint, border and text colours for stock status regions on the 2D floor plan. */
export const planHealthColors: Record<
  StockHealth,
  { surface: string; border: string; strong: string }
> = {
  healthy: { surface: '#e8f4ee', border: '#1f8a5b', strong: '#14653f' },
  'at-risk': { surface: '#fbf3e2', border: '#d99a2b', strong: '#8a5a0e' },
  low: { surface: '#fdf0e2', border: '#c26a1b', strong: '#8a4a10' },
  critical: { surface: '#fbecea', border: '#c2453f', strong: '#8f2f2a' },
};

export const layoutTokens = {
  sidebarWidth: '16rem',
  sidebarCollapsedWidth: '4.75rem',
  topbarHeight: '4rem',
} as const;
