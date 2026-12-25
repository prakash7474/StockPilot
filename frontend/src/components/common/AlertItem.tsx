import type { RiskAlert } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from './StatusBadge';
import { riskMeta } from '@/utils/inventory';
import { formatMediumDate } from '@/utils/date';
import { formatNumber } from '@/utils/format';

function expiryLabel(daysToExpiry: number): string {
  if (daysToExpiry < 0) return 'Expired';
  if (daysToExpiry === 0) return 'Expires today';
  if (daysToExpiry === 1) return 'Expires tomorrow';
  return `Expires in ${daysToExpiry} days`;
}

export interface AlertItemProps {
  alert: RiskAlert;
}

export function AlertItem({ alert }: AlertItemProps) {
  const risk = riskMeta[alert.riskLevel];

  return (
    <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-ink">{alert.name}</h3>
          <Badge tone="neutral">{alert.category}</Badge>
        </div>

        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
          <span>
            Qty{' '}
            <span className="font-medium text-ink tabular">{formatNumber(alert.quantity)}</span>
          </span>

          {alert.kind === 'grocery' ? (
            <>
              {alert.batchCode ? <span>Batch {alert.batchCode}</span> : null}
              <span>
                {expiryLabel(alert.daysToExpiry)} · {formatMediumDate(alert.expiryDate)}
              </span>
            </>
          ) : (
            <>
              <span>{alert.daysInInventory} days in inventory</span>
              <span>{alert.seasonNote}</span>
            </>
          )}
        </div>

        <p className="mt-2 text-sm leading-relaxed text-ink">
          <span className="font-medium text-ink-muted">Next step: </span>
          {alert.suggestedAction}
        </p>
      </div>

      <div className="shrink-0 sm:pt-0.5">
        <StatusBadge tone={risk.tone}>{risk.label}</StatusBadge>
      </div>
    </li>
  );
}
