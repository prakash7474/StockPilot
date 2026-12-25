import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DateRange, SalesPoint } from '@/types';
import { ChartCard } from '@/components/common/ChartCard';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { chartTokens } from '@/styles/tokens';
import { formatCompactCurrency, formatCurrency } from '@/utils/format';
import { formatShortDate } from '@/utils/date';
import { sliceSalesSeries } from '@/data/dashboard';

export interface SalesChartProps {
  series: SalesPoint[];
  range: DateRange;
}

export function SalesChart({ series, range }: SalesChartProps) {
  const data = useMemo(() => sliceSalesSeries(series, range), [series, range]);

  const summary = useMemo(() => {
    const total = data.reduce((sum, point) => sum + point.revenue, 0);
    const best = data.reduce<SalesPoint | null>(
      (top, point) => (top === null || point.revenue > top.revenue ? point : top),
      null,
    );
    return {
      total,
      average: data.length > 0 ? total / data.length : 0,
      best,
    };
  }, [data]);

  return (
    <ChartCard
      headingId="sales-performance-heading"
      title="Sales performance"
      description={`Daily revenue in INR, last ${range} days · demo data`}
      icon={<Icon name="chart" className="h-4 w-4" />}
      action={<Badge tone="neutral">{range}-day view</Badge>}
      footer={
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-ink-muted">Total revenue</dt>
            <dd className="mt-0.5 text-sm font-semibold text-ink tabular">
              {formatCurrency(summary.total)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Average per day</dt>
            <dd className="mt-0.5 text-sm font-semibold text-ink tabular">
              {formatCurrency(Math.round(summary.average))}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Best day</dt>
            <dd className="mt-0.5 text-sm font-semibold text-ink tabular">
              {summary.best
                ? `${formatCurrency(summary.best.revenue)} · ${formatShortDate(summary.best.date)}`
                : '—'}
            </dd>
          </div>
        </dl>
      }
    >
      <div
        className="h-64 w-full sm:h-72"
        role="img"
        aria-label={`Area chart of daily revenue for the last ${range} days. Total ${formatCurrency(
          summary.total,
        )}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="salesRevenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartTokens.primary} stopOpacity={0.16} />
                <stop offset="100%" stopColor={chartTokens.primary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={chartTokens.grid}
            />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) => formatShortDate(value)}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
              tickMargin={8}
              tick={{ fontSize: 12, fill: chartTokens.axisText }}
            />
            <YAxis
              tickFormatter={(value: number) => formatCompactCurrency(Number(value))}
              tickLine={false}
              axisLine={false}
              width={56}
              tickMargin={4}
              tick={{ fontSize: 12, fill: chartTokens.axisText }}
            />
            <Tooltip
              cursor={{ stroke: chartTokens.grid, strokeWidth: 1 }}
              formatter={(value) => [formatCurrency(Number(value)), 'Revenue']}
              labelFormatter={(label) => formatShortDate(String(label))}
              contentStyle={{
                borderRadius: '0.75rem',
                border: `1px solid ${chartTokens.tooltipBorder}`,
                backgroundColor: chartTokens.tooltipSurface,
                fontSize: '0.75rem',
                boxShadow: '0 8px 24px -12px rgba(28, 37, 33, 0.25)',
              }}
              labelStyle={{ color: '#1c2521', fontWeight: 600, marginBottom: 4 }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke={chartTokens.primary}
              strokeWidth={2}
              fill="url(#salesRevenueFill)"
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: chartTokens.tooltipSurface }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
