import { Link, useSearchParams } from 'react-router-dom';
import type { NavItem } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';

export interface PlaceholderPageProps {
  item: NavItem;
}

const actionNotes: Record<string, string> = {
  add: 'The "Add product" flow is planned for Sprint 2 with product management.',
  stock: 'Recording stock will arrive with batch and inventory tracking in Sprint 3.',
};

export function PlaceholderPage({ item }: PlaceholderPageProps) {
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search');
  const action = searchParams.get('action');
  const sprintLabel = item.sprint ? `Sprint ${item.sprint}` : 'a later sprint';

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
      >
        <Icon name="arrow-left" className="h-4 w-4" />
        Back to overview
      </Link>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <Icon name={item.icon} className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                {item.label}
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.description}</p>
            </div>
          </div>
          <Badge tone="info" withDot className="self-start">
            Planned · {sprintLabel}
          </Badge>
        </div>

        <div className="mt-6 rounded-lg border border-line bg-canvas px-4 py-3 text-sm leading-relaxed text-ink-muted">
          <p>
            This is a Sprint 1 placeholder page. The interface shell and route are in
            place, but this module has no business logic yet.
          </p>
          {search ? (
            <p className="mt-2">
              Search received:{' '}
              <span className="font-medium text-ink">&ldquo;{search}&rdquo;</span>. Product
              search results will be shown here when Inventory is built in Sprint 2.
            </p>
          ) : null}
          {action && actionNotes[action] ? (
            <p className="mt-2">{actionNotes[action]}</p>
          ) : null}
        </div>

        <div className="mt-6">
          <Link to="/" className={buttonClasses({ variant: 'primary', size: 'md' })}>
            <Icon name="grid" className="h-4 w-4" />
            Return to overview
          </Link>
        </div>
      </Card>
    </div>
  );
}
