import { Link } from 'react-router-dom';
import { Icon, type IconName } from '@/components/ui/Icon';

interface QuickActionBase {
  label: string;
  description: string;
  icon: IconName;
}

interface QuickActionLink extends QuickActionBase {
  to: string;
}

interface QuickActionButton extends QuickActionBase {
  onSelect: () => void;
}

type QuickAction = QuickActionLink | QuickActionButton;

export interface QuickActionsProps {
  onReviewAlerts: () => void;
}

const tileClass =
  'group flex w-full items-start gap-3 rounded-card border border-line bg-surface p-4 text-left shadow-card transition-colors hover:border-primary-300 hover:bg-primary-50/40';

function isLink(action: QuickAction): action is QuickActionLink {
  return 'to' in action;
}

export function QuickActions({ onReviewAlerts }: QuickActionsProps) {
  const actions: QuickAction[] = [
    {
      label: 'Add product',
      description: 'Create a new product record.',
      icon: 'plus',
      to: '/inventory?action=add',
    },
    {
      label: 'Record stock',
      description: 'Log incoming stock for a product.',
      icon: 'clipboard',
      to: '/inventory?action=stock',
    },
    {
      label: 'Open billing counter',
      description: 'Start a sale at the counter.',
      icon: 'receipt',
      to: '/billing',
    },
    {
      label: 'Review expiry alerts',
      description: 'Jump to prioritised risk alerts.',
      icon: 'clock',
      onSelect: onReviewAlerts,
    },
    {
      label: 'View reports',
      description: 'Open revenue and inventory reports.',
      icon: 'file-text',
      to: '/analytics',
    },
  ];

  return (
    <section aria-labelledby="quick-actions-heading">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="quick-actions-heading" className="text-sm font-semibold text-ink">
          Quick actions
        </h2>
        <p className="text-xs text-ink-muted">Pages marked as planned open a roadmap preview.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {actions.map((action) => {
          const content = (
            <>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700 transition-colors group-hover:bg-primary-100">
                <Icon name={action.icon} className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink">{action.label}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                  {action.description}
                </span>
              </span>
            </>
          );

          return isLink(action) ? (
            <Link key={action.label} to={action.to} className={tileClass}>
              {content}
            </Link>
          ) : (
            <button key={action.label} type="button" onClick={action.onSelect} className={tileClass}>
              {content}
            </button>
          );
        })}
      </div>
    </section>
  );
}
