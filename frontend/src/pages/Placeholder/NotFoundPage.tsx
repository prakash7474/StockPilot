import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { buttonClasses } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-10">
      <EmptyState
        icon="search"
        titleAs="h1"
        title="Page not found"
        description="The page you opened does not exist in StockPilot."
        action={
          <Link to="/" className={buttonClasses({ variant: 'primary', size: 'md' })}>
            <Icon name="grid" className="h-4 w-4" />
            Go to overview
          </Link>
        }
      />
    </div>
  );
}
