import { Link, useSearchParams } from 'react-router-dom';
import type { FranchiseBranchSummary, StatusTone } from '@/types';
import { DEMO_STORES, findStoreById } from '@/data/storeLayoutFixtures';
import {
  findFranchiseBranch,
  FRANCHISE_BRANCHES,
  getFranchiseBranchSummaries,
  getFranchiseBranchSummary,
} from '@/data/franchiseBranches';
import { StoreSelector } from '@/components/store/StoreSelector';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/ui/Icon';
import { getFloorSummary } from '@/utils/storeLayout';
import { floorExploreHref, storeOverviewHref } from '@/utils/storeRoutes';
import { formatNumber, formatPercent } from '@/utils/format';
import { healthMeta, toneSoftSurfaceClass } from '@/utils/inventory';
import { cn } from '@/utils/cn';

function MetricCard({
  label,
  value,
  context,
  icon,
  tone,
}: {
  label: string;
  value: string;
  context: string;
  icon: IconName;
  tone: StatusTone;
}) {
  return (
    <li className="min-w-0">
      <div className="h-full rounded-card border border-line bg-surface p-4 shadow-card">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-medium text-ink-muted">{label}</p>
          <span
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
              toneSoftSurfaceClass[tone],
            )}
          >
            <Icon name={icon} className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-2 break-words text-xl font-semibold tracking-tight text-ink tabular">
          {value}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">{context}</p>
      </div>
    </li>
  );
}

function BranchCard({
  summary,
  isSelected,
  onSelect,
}: {
  summary: FranchiseBranchSummary;
  isSelected: boolean;
  onSelect: (storeId: string) => void;
}) {
  const { branch } = summary;
  const health = healthMeta[summary.health];
  return (
    <li className="min-w-0">
      <article
        className={cn(
          'flex h-full flex-col rounded-card border bg-surface p-5 shadow-card transition-colors',
          isSelected ? 'border-primary-300 ring-1 ring-primary-200' : 'border-line',
        )}
        aria-label={`${branch.name} branch`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
              {branch.typeLabel}
            </p>
            <h3 className="mt-0.5 break-words text-lg font-semibold tracking-tight text-ink">
              {branch.name}
            </h3>
            <p className="mt-1 text-sm text-ink-muted">{branch.location}</p>
          </div>
          {isSelected ? <Badge tone="primary">Selected</Badge> : null}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink-muted">{branch.tagline}</p>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
              Total products
            </dt>
            <dd className="mt-0.5 font-semibold text-ink tabular">
              {formatNumber(summary.productCount)}
            </dd>
          </div>
          <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
              Total floors
            </dt>
            <dd className="mt-0.5 font-semibold text-ink tabular">{summary.floorCount}</dd>
          </div>
          <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
              Inventory health
            </dt>
            <dd className="mt-0.5 flex flex-wrap items-center gap-1.5 font-semibold text-ink tabular">
              {formatPercent(summary.healthPercent)}
              <Badge tone={health.tone} withDot>
                {health.label}
              </Badge>
            </dd>
          </div>
          <div className="rounded-lg border border-line bg-canvas/60 px-3 py-2">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
              Critical alerts
            </dt>
            <dd className="mt-0.5 font-semibold text-critical tabular">
              {summary.criticalAlertCount}
            </dd>
          </div>
          <div className="col-span-2 rounded-lg border border-line bg-canvas/60 px-3 py-2">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
              Near-expiry alerts
            </dt>
            <dd className="mt-0.5 flex flex-wrap items-center gap-2 font-semibold text-ink tabular">
              {summary.nearExpiryAlertCount}
              {branch.nearExpiryNote ? (
                <span className="text-xs font-normal text-ink-muted">{branch.nearExpiryNote}</span>
              ) : null}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => onSelect(branch.storeId)}
            aria-pressed={isSelected}
            className={buttonClasses({
              variant: isSelected ? 'primary' : 'secondary',
              size: 'sm',
              className: 'w-full sm:flex-1',
            })}
          >
            <Icon name="check" className="h-3.5 w-3.5" />
            {isSelected ? 'Showing summary' : 'Show summary'}
          </button>
          <Link
            to={storeOverviewHref(branch.storeId)}
            aria-label={`Open ${branch.name}`}
            className={buttonClasses({
              variant: 'secondary',
              size: 'sm',
              className: 'w-full sm:flex-1',
            })}
          >
            <Icon name="arrow-right" className="h-3.5 w-3.5" />
            Open branch
          </Link>
        </div>
      </article>
    </li>
  );
}

/** Franchise overview for comparing branches and opening a branch store. */
export function FranchiseOverviewPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedBranch = findFranchiseBranch(searchParams.get('branch')) ?? FRANCHISE_BRANCHES[0];
  const selectedSummary = getFranchiseBranchSummary(selectedBranch);
  const selectedStore = findStoreById(selectedBranch.storeId);
  const summaries = getFranchiseBranchSummaries();
  const health = healthMeta[selectedSummary.health];

  const selectBranch = (storeId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('branch', storeId);
    setSearchParams(next);
  };

  const firstFloor = selectedStore?.floors[0] ?? null;

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
            Franchise
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
            Franchise overview
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-muted">
            Compare branches, review inventory health and alerts, then open a branch to explore
            its floors, departments and product locations.
          </p>
        </div>

        <div className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 shadow-card lg:flex-row lg:items-end lg:justify-between">
          <StoreSelector
            stores={DEMO_STORES}
            value={selectedBranch.storeId}
            onChange={selectBranch}
            label="Branch"
            hint="Switch branch to update the summary and open another store configuration."
          />
          <div className="flex flex-wrap gap-2">
            <Link
              to={storeOverviewHref(selectedBranch.storeId)}
              aria-label="Open selected branch"
              className={buttonClasses({ variant: 'primary', size: 'md' })}
            >
              <Icon name="store" className="h-4 w-4" />
              Open selected branch
            </Link>
            {firstFloor ? (
              <Link
                to={floorExploreHref(selectedBranch.storeId, firstFloor.id)}
                className={buttonClasses({ variant: 'secondary', size: 'md' })}
              >
                <Icon name="compass" className="h-4 w-4" />
                Explore {firstFloor.name}
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      <Card>
        <CardHeader
          headingId="selected-branch-heading"
          title={selectedBranch.name}
          description={`${selectedBranch.location} · ${selectedBranch.typeLabel}`}
          icon={<Icon name="store" className="h-4 w-4" />}
          action={
            <Badge tone={health.tone} withDot>
              {health.label}
            </Badge>
          }
        />
        <div className="space-y-5 p-5">
          <p className="text-sm leading-relaxed text-ink-muted">{selectedBranch.tagline}</p>

          <section aria-label={`Summary for ${selectedBranch.name}`}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              <MetricCard
                label="Total products"
                value={formatNumber(selectedSummary.productCount)}
                context={`${selectedSummary.departmentCount} departments across ${selectedSummary.floorCount} floors`}
                icon="package"
                tone="primary"
              />
              <MetricCard
                label="Total floors"
                value={String(selectedSummary.floorCount)}
                context={selectedStore?.floors.map((floor) => floor.name).join(' · ') ?? 'No floors'}
                icon="layers"
                tone="info"
              />
              <MetricCard
                label="Inventory health"
                value={formatPercent(selectedSummary.healthPercent)}
                context={`${health.label} · weighted by products`}
                icon="activity"
                tone={health.tone}
              />
              <MetricCard
                label="Critical alerts"
                value={String(selectedSummary.criticalAlertCount)}
                context="Need review today"
                icon="alert-triangle"
                tone={selectedSummary.criticalAlertCount > 0 ? 'critical' : 'success'}
              />
              <MetricCard
                label="Near-expiry alerts"
                value={String(selectedSummary.nearExpiryAlertCount)}
                context={
                  selectedBranch.nearExpiryNote ? 'Expiry not used for this format' : 'Expire within 7 days'
                }
                icon="clock"
                tone={selectedSummary.nearExpiryAlertCount > 0 ? 'warning' : 'neutral'}
              />
            </ul>
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section aria-label={`Floors in ${selectedBranch.name}`} className="min-w-0">
              <h3 className="text-sm font-semibold text-ink">Floors and departments</h3>
              {selectedStore && selectedStore.floors.length > 0 ? (
                <ul className="mt-2 space-y-2">
                  {selectedStore.floors.map((floor) => {
                    const summary = getFloorSummary(floor);
                    return (
                      <li key={floor.id} className="rounded-lg border border-line bg-canvas/50 px-3 py-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Link
                            to={floorExploreHref(selectedBranch.storeId, floor.id)}
                            className="text-sm font-medium text-primary-800 hover:underline"
                          >
                            {floor.number}. {floor.name}
                          </Link>
                          <Badge tone={healthMeta[summary.health].tone}>
                            {formatPercent(summary.healthPercent)}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-ink-muted">
                          {floor.departments.map((department) => department.name).join(' · ')}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-2 rounded-lg border border-dashed border-line px-3 py-2 text-xs text-ink-muted">
                  No floors configured for this branch.
                </p>
              )}
            </section>

            <div className="min-w-0 space-y-4">
              <section aria-label={`Critical alerts for ${selectedBranch.name}`}>
                <h3 className="text-sm font-semibold text-ink">Critical alerts</h3>
                {selectedBranch.criticalAlerts.length === 0 ? (
                  <p className="mt-2 rounded-lg border border-dashed border-line px-3 py-2 text-xs text-ink-muted">
                    No critical alerts for this branch.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {selectedBranch.criticalAlerts.map((alert) => (
                      <li
                        key={alert.id}
                        className="rounded-lg border border-critical/20 bg-critical-soft px-3 py-2.5"
                      >
                        <p className="text-sm font-medium text-critical">{alert.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                          {alert.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section aria-label={`Near-expiry alerts for ${selectedBranch.name}`}>
                <h3 className="text-sm font-semibold text-ink">Near-expiry alerts</h3>
                {selectedBranch.nearExpiryAlerts.length === 0 ? (
                  <p className="mt-2 rounded-lg border border-dashed border-line px-3 py-2 text-xs leading-relaxed text-ink-muted">
                    {selectedBranch.nearExpiryNote ?? 'No near-expiry alerts for this branch.'}
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {selectedBranch.nearExpiryAlerts.map((alert) => (
                      <li
                        key={alert.id}
                        className="rounded-lg border border-warning/20 bg-warning-soft px-3 py-2.5"
                      >
                        <p className="text-sm font-medium text-warning">{alert.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                          {alert.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </div>
      </Card>

      <section aria-label="All branches" className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-ink">All branches</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Three branches with different locations, floor counts, departments and layouts.
          </p>
        </div>
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {summaries.map((summary) => (
            <BranchCard
              key={summary.branch.id}
              summary={summary}
              isSelected={summary.branch.id === selectedBranch.id}
              onSelect={selectBranch}
            />
          ))}
        </ul>
      </section>

      <p role="status" className="sr-only">
        Showing franchise summary for {selectedBranch.name}, {selectedBranch.location}.
      </p>

      <p className="text-xs leading-relaxed text-ink-muted">
        Branch layouts, floor counts, inventory summaries and alerts are local demonstration data.
        No live franchise backend or server connection is used.
      </p>
    </div>
  );
}