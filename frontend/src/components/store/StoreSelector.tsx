import { useId } from 'react';
import type { StoreLayout } from '@/types';
import { storeTypeLabels } from '@/data/storeLayoutMeta';
import { Icon } from '@/components/ui/Icon';

export interface StoreSelectorProps {
  stores: StoreLayout[];
  value: string;
  onChange: (storeId: string) => void;
  label?: string;
  hint?: string;
  className?: string;
}

/**
 * Native select for switching between demonstration stores.
 * Each store has its own retail format and floor configuration.
 */
export function StoreSelector({
  stores,
  value,
  onChange,
  label = 'Store',
  hint = 'Demonstration stores. Switch to see another retail configuration.',
  className = 'w-full sm:w-96',
}: StoreSelectorProps) {
  const id = useId();

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-medium text-ink-muted">
        {label}
      </label>
      <div className="relative mt-1.5">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle">
          <Icon name="store" className="h-4 w-4" />
        </span>
        <select
          id={id}
          value={value}
          aria-describedby={`${id}-hint`}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-line bg-surface pl-9 pr-9 text-sm font-medium text-ink shadow-sm transition-colors hover:border-ink-subtle/60 focus:border-primary-500"
        >
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name} — {storeTypeLabels[store.type]}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle">
          <Icon name="chevron-down" className="h-4 w-4" />
        </span>
      </div>
      <p id={`${id}-hint`} className="mt-1.5 text-xs leading-relaxed text-ink-muted">
        {hint}
      </p>
    </div>
  );
}
