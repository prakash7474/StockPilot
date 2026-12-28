import type { RiskAlert } from '@/types';
import { AlertItem } from '@/components/common/AlertItem';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';

export interface RiskAlertsProps {
  alerts: RiskAlert[];
}

export function RiskAlerts({ alerts }: RiskAlertsProps) {
  return (
    <section
      id="expiry-alerts"
      aria-labelledby="expiry-alerts-heading"
      tabIndex={-1}
      className="scroll-mt-24 outline-none"
    >
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-warning-soft text-warning">
              <Icon name="alert-triangle" className="h-4 w-4" />
            </span>
            <div>
              <h2 id="expiry-alerts-heading" className="text-sm font-semibold text-ink">
                Expiry and risk alerts
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Prioritised by risk. Grocery items use batch expiry; clothing items use
                inventory age and seasonal demand.
              </p>
            </div>
          </div>
          <Badge tone="warning">{alerts.length} open</Badge>
        </div>

        {alerts.length > 0 ? (
          <ul className="divide-y divide-line">
            {alerts.map((alert) => (
              <AlertItem key={alert.id} alert={alert} />
            ))}
          </ul>
        ) : (
          <div className="p-5">
            <EmptyState
              compact
              icon="check"
              title="No active alerts"
              description="No products need expiry or stock-risk action right now."
            />
          </div>
        )}
      </Card>
    </section>
  );
}
